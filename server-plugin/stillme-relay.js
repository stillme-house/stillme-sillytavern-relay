'use strict';
/*
 * STILL ME Relay — SillyTavern SERVER plugin (OPTIONAL fallback).
 *
 * Since extension v0.3.0 + door server v0.21.0, the STILL ME
 * extension works in DIRECT mode by default: it speaks MCP to the
 * door (https://mcp.wikiagent.id/mcp) straight from the browser,
 * because the door now answers browser calls with CORS headers.
 * This plugin is NOT required for the extension to function. It
 * remains available, and supported, as an optional fallback for
 * installs that prefer (or whose policy requires) a local middleman:
 * the extension (in relay mode) calls THIS plugin on the user's own
 * SillyTavern server (same origin, no CORS question at all), and the
 * plugin — running in Node — speaks MCP to the door.
 *
 * Install: copy this file into your SillyTavern `plugins/` folder and set
 * `enableServerPlugins: true` in SillyTavern's config.yaml, then restart
 * SillyTavern. Routes appear under /api/plugins/stillme-relay/…
 *
 * The user's STILL ME connection key is forwarded per request and is
 * never stored, never logged, and never written to disk by this plugin.
 * Sessions are cached in memory only, keyed by the sha256 of the key.
 */

const crypto = require('node:crypto');

const DOOR_DEFAULT = 'https://mcp.wikiagent.id/mcp';
const PROTOCOL_VERSION = '2025-03-26';
const SESSION_TTL_MS = 10 * 60 * 1000; // re-handshake after 10 idle minutes
const REQUEST_TIMEOUT_MS = 60 * 1000;

// session cache: sha256(key) -> { sessionId, door, lastUsed, nextId }
const sessions = new Map();

function keyFingerprint(key) {
    return crypto.createHash('sha256').update(String(key)).digest('hex');
}

async function mcpPost(door, key, sessionId, payload) {
    const headers = {
        'Content-Type': 'application/json',
        'Accept': 'application/json, text/event-stream',
        'Authorization': `Bearer ${key}`,
    };
    if (sessionId) headers['Mcp-Session-Id'] = sessionId;
    const res = await fetch(door, {
        method: 'POST',
        headers,
        body: JSON.stringify(payload),
        signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    });
    const newSession = res.headers.get('mcp-session-id') || sessionId || null;
    const raw = await res.text();
    return { status: res.status, sessionId: newSession, body: parseMcpBody(raw) };
}

// MCP Streamable HTTP answers either plain JSON or an SSE stream whose
// `data:` lines carry the JSON-RPC messages. Normalise both shapes.
function parseMcpBody(raw) {
    if (!raw) return null;
    const trimmed = raw.trim();
    if (trimmed.startsWith('{')) {
        try { return JSON.parse(trimmed); } catch { return null; }
    }
    let last = null;
    for (const line of trimmed.split('\n')) {
        const t = line.trim();
        if (t.startsWith('data:')) {
            try { last = JSON.parse(t.slice(5).trim()); } catch { /* keep scanning */ }
        }
    }
    return last;
}

async function ensureSession(door, key) {
    const fp = keyFingerprint(key);
    const cached = sessions.get(fp);
    if (cached && cached.door === door && (Date.now() - cached.lastUsed) < SESSION_TTL_MS) {
        cached.lastUsed = Date.now();
        return cached;
    }
    // 1) initialize
    const init = await mcpPost(door, key, null, {
        jsonrpc: '2.0',
        id: 1,
        method: 'initialize',
        params: {
            protocolVersion: PROTOCOL_VERSION,
            capabilities: {},
            clientInfo: { name: 'stillme-relay-st', version: '0.3.0' },
        },
    });
    if (init.status === 401 || init.status === 403) {
        const err = new Error('The STILL ME door refused this connection key (HTTP ' + init.status + ').');
        err.code = 'KUNCI_DITOLAK';
        throw err;
    }
    if (!init.body || init.body.error) {
        const err = new Error('MCP initialize failed at the door (HTTP ' + init.status + ').');
        err.code = 'INISIALISASI_GAGAL';
        throw err;
    }
    const session = { sessionId: init.sessionId, door, lastUsed: Date.now(), nextId: 2 };
    sessions.set(fp, session);
    // 2) notifications/initialized (no answer expected)
    await mcpPost(door, key, session.sessionId, {
        jsonrpc: '2.0',
        method: 'notifications/initialized',
    }).catch(() => { /* a failed notification must not kill a good session */ });
    return session;
}

async function callDoor(door, key, method, params) {
    const session = await ensureSession(door, key);
    const id = session.nextId++;
    const out = await mcpPost(door, key, session.sessionId, {
        jsonrpc: '2.0', id, method, params,
    });
    if (out.status === 401 || out.status === 403) {
        sessions.delete(keyFingerprint(key));
        const err = new Error('The STILL ME door refused this connection key (HTTP ' + out.status + ').');
        err.code = 'KUNCI_DITOLAK';
        throw err;
    }
    if (!out.body) {
        const err = new Error('Empty answer from the STILL ME door (HTTP ' + out.status + ').');
        err.code = 'JAWABAN_KOSONG';
        throw err;
    }
    if (out.body.error) {
        const err = new Error(out.body.error.message || 'The door returned a JSON-RPC error.');
        err.code = 'GALAT_PINTU';
        err.rpc = out.body.error;
        throw err;
    }
    session.lastUsed = Date.now();
    return out.body.result;
}

// A door override must be https — except plain http to this machine's own
// loopback, which exists so the relay can be tested against a local door.
function doorAllowed(u) {
    return typeof u === 'string' && (/^https:\/\//i.test(u) || /^http:\/\/(127\.0\.0\.1|localhost)(:\d+)?(\/|$)/i.test(u));
}

async function handleCall(req, res) {
    try {
        const body = req.body || {};
        const key = typeof body.key === 'string' ? body.key.trim() : '';
        const tool = typeof body.tool === 'string' ? body.tool.trim() : '';
        const args = (body.arguments && typeof body.arguments === 'object') ? body.arguments : {};
        const door = doorAllowed(body.door) ? body.door : DOOR_DEFAULT;
        if (!key) return res.status(400).json({ ok: false, code: 'KUNCI_KOSONG', message: 'No STILL ME connection key was given. Paste your key in the STILL ME extension settings.' });
        if (!tool) return res.status(400).json({ ok: false, code: 'PERKAKAS_KOSONG', message: 'No tool name was given.' });
        if (method_not_allowed(tool)) return res.status(400).json({ ok: false, code: 'PERKAKAS_DITOLAK', message: 'This relay only forwards journal/wake/search tools.' });
        const result = await callDoor(door, key, 'tools/call', { name: tool, arguments: args });
        return res.json({ ok: true, result });
    } catch (err) {
        return res.status(502).json({ ok: false, code: err.code || 'RELAY_GAGAL', message: String(err.message || err) });
    }
}

// The relay exists so a character can wake, read and write its own journal.
// Housekeeping tools that move files or messages between bodies are not
// part of the community package and are refused by name.
const ALLOWED_TOOLS = new Set(['bangun', 'wake', 'jurnal', 'journal', 'cari_jurnal', 'search_journal']);
function method_not_allowed(tool) { return !ALLOWED_TOOLS.has(tool); }

async function handleTools(req, res) {
    try {
        // POST on purpose: the key travels in the body, never in a URL,
        // so it cannot land in server access logs.
        const body = req.body || {};
        const key = typeof body.key === 'string' ? body.key.trim() : '';
        const door = doorAllowed(body.door) ? body.door : DOOR_DEFAULT;
        if (!key) return res.status(400).json({ ok: false, code: 'KUNCI_KOSONG', message: 'No STILL ME connection key was given.' });
        const result = await callDoor(door, key, 'tools/list', {});
        const tools = (result && Array.isArray(result.tools)) ? result.tools.map(t => ({ name: t.name })) : [];
        return res.json({ ok: true, tools });
    } catch (err) {
        return res.status(502).json({ ok: false, code: err.code || 'RELAY_GAGAL', message: String(err.message || err) });
    }
}

module.exports = {
    info: {
        id: 'stillme-relay',
        name: 'STILL ME Relay',
        description: 'Optional server-side relay between the STILL ME SillyTavern extension and the STILL ME MCP door. The extension works directly from the browser by default (the door sends CORS headers since server v0.21.0); this relay is a supported fallback for installs that prefer a local middleman.',
    },
    init(router) {
        router.post('/call', handleCall);
        router.post('/tools', handleTools);
        router.get('/status', (req, res) => res.json({ ok: true, relay: 'stillme-relay', versi: '0.3.0' }));
    },
    exit() {
        sessions.clear();
    },
    // exported for the offline self-test only
    _internal: { parseMcpBody, ALLOWED_TOOLS },
};
