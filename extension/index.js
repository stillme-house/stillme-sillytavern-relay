/*
 * STILL ME — Journal & Wake Bridge (SillyTavern frontend extension)
 *
 * What it does
 * ------------
 * A character card may carry a small pointer in `data.extensions.stillme`:
 *     { "versi": 1, "entitas": "<entity>", "badan": "<body>",
 *       "pintu": "https://mcp.wikiagent.id/mcp" }
 * The pointer is only a signpost — the character's journal, layered memory
 * and wake package live at the STILL ME house, not inside the card, so the
 * card stays small and the journal keeps growing at home.
 *
 * Two connection modes
 * --------------------
 * DIRECT (the default for new installs): this extension speaks MCP to
 * the STILL ME door straight from your browser. Since server v0.21.0
 * the door answers browser calls with CORS headers, so NO server
 * plugin is needed — this also works on hosted/shared SillyTavern
 * installs where you cannot touch the server's files.
 *
 * RELAY (kept, supported fallback): if your SillyTavern setup forbids
 * outbound browser calls, or you simply prefer a local middleman, the
 * bundled STILL ME Relay server plugin still works exactly as before:
 * the extension calls the plugin on your own SillyTavern server
 * (/api/plugins/stillme-relay/…), and the plugin speaks MCP to the
 * door server-to-server. Installs that already used the relay keep
 * that mode after updating — nothing is switched behind your back;
 * change it in the settings below whenever you like.
 *
 * Your connection key lives only in this extension's settings on your
 * own machine, in both modes. It is never written into a card. In
 * direct mode it travels as an Authorization: Bearer header to the
 * door itself; in relay mode it goes to your own SillyTavern server,
 * which forwards it to the door.
 */

const MODULE = 'stillme';
const RELAY_BASE = '/api/plugins/stillme-relay';
const DOOR_DEFAULT = 'https://mcp.wikiagent.id/mcp';
const PROTOCOL_VERSION = '2025-03-26';
const DIRECT_SESSION_TTL_MS = 10 * 60 * 1000; // re-handshake after 10 idle minutes
const DIRECT_TIMEOUT_MS = 60 * 1000;

function getCtx() {
    return window.SillyTavern ? window.SillyTavern.getContext() : null;
}

function getSettings(ctx) {
    if (!ctx.extensionSettings[MODULE]) {
        // Brand-new install: direct mode is the default.
        ctx.extensionSettings[MODULE] = { key: '', door: DOOR_DEFAULT, mode: 'direct' };
    }
    const s = ctx.extensionSettings[MODULE];
    if (s.mode !== 'direct' && s.mode !== 'relay') {
        // A settings object that predates v0.3.0 only ever knew the
        // relay mode; keep it. No forced migration.
        s.mode = 'relay';
    }
    return s;
}

function currentPointer(ctx) {
    try {
        const chid = ctx.characterId;
        if (chid === undefined || chid === null) return null;
        const ch = ctx.characters[chid];
        const ext = ch && ch.data && ch.data.extensions ? ch.data.extensions.stillme : null;
        if (ext && typeof ext === 'object' && ext.entitas) return ext;
        return null;
    } catch {
        return null;
    }
}

/* ---------------- Relay mode (unchanged from v0.2.0) ---------------- */

async function relay(ctx, route, payload) {
    const headers = Object.assign({}, ctx.getRequestHeaders(), { 'Content-Type': 'application/json' });
    const res = await fetch(RELAY_BASE + route, {
        method: 'POST',
        headers,
        body: JSON.stringify(payload),
    });
    const data = await res.json().catch(() => null);
    if (!data) throw new Error('Relay answered with a non-JSON body (HTTP ' + res.status + '). Is the STILL ME Relay server plugin installed and are server plugins enabled?');
    if (!data.ok) throw new Error((data.code ? '[' + data.code + '] ' : '') + (data.message || 'Relay failed.'));
    return data;
}

/* ---------------- Direct mode: MCP from the browser ---------------- */

// Session cache (memory only): { door, key, sessionId, lastUsed, nextId }.
// The STILL ME door is sessionless and never issues a session id today;
// the cache exists so the handshake is not repeated on every call, and
// a session id is honoured if the door ever starts issuing one.
let directSession = null;

// MCP Streamable HTTP answers either plain JSON or an SSE stream whose
// `data:` lines carry the JSON-RPC messages. Normalise both shapes.
// (Same normaliser the relay plugin uses, ported to the browser.)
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

async function mcpPostDirect(door, key, sessionId, payload) {
    const headers = {
        'Content-Type': 'application/json',
        'Accept': 'application/json, text/event-stream',
        'Authorization': 'Bearer ' + key,
    };
    if (sessionId) headers['Mcp-Session-Id'] = sessionId;
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), DIRECT_TIMEOUT_MS);
    try {
        const res = await fetch(door, {
            method: 'POST',
            headers,
            body: JSON.stringify(payload),
            signal: ctrl.signal,
        });
        const newSession = res.headers.get('mcp-session-id') || sessionId || null;
        const raw = await res.text();
        return { status: res.status, sessionId: newSession, body: parseMcpBody(raw) };
    } finally {
        clearTimeout(timer);
    }
}

async function ensureDirectSession(door, key) {
    if (directSession && directSession.door === door && directSession.key === key
        && (Date.now() - directSession.lastUsed) < DIRECT_SESSION_TTL_MS) {
        directSession.lastUsed = Date.now();
        return directSession;
    }
    // 1) initialize
    const init = await mcpPostDirect(door, key, null, {
        jsonrpc: '2.0',
        id: 1,
        method: 'initialize',
        params: {
            protocolVersion: PROTOCOL_VERSION,
            capabilities: {},
            clientInfo: { name: 'stillme-extension-st', version: '0.3.0' },
        },
    });
    if (init.status === 401 || init.status === 403) {
        throw new Error('The STILL ME door refused this connection key (HTTP ' + init.status + '). Issue a fresh key in your STILL ME panel; the standard scope for this package is bangun/jurnal/cari (wake/journal/search).');
    }
    if (!init.body || init.body.error) {
        throw new Error('MCP initialize failed at the door (HTTP ' + init.status + ').');
    }
    directSession = { door, key, sessionId: init.sessionId, lastUsed: Date.now(), nextId: 2 };
    // 2) notifications/initialized (no answer expected)
    await mcpPostDirect(door, key, directSession.sessionId, {
        jsonrpc: '2.0',
        method: 'notifications/initialized',
    }).catch(() => { /* a failed notification must not kill a good session */ });
    return directSession;
}

async function callDoorDirect(door, key, method, params) {
    const session = await ensureDirectSession(door, key);
    const id = session.nextId++;
    const out = await mcpPostDirect(door, key, session.sessionId, {
        jsonrpc: '2.0', id, method, params,
    });
    if (out.status === 401 || out.status === 403) {
        directSession = null;
        throw new Error('The STILL ME door refused this connection key (HTTP ' + out.status + ').');
    }
    if (!out.body) {
        throw new Error('Empty answer from the STILL ME door (HTTP ' + out.status + ').');
    }
    if (out.body.error) {
        throw new Error(out.body.error.message || 'The door returned a JSON-RPC error.');
    }
    session.lastUsed = Date.now();
    return out.body.result;
}

/* ---------------- One tool layer over both modes ---------------- */

function requireKey(settings) {
    const key = String(settings.key || '').trim();
    if (!key) throw new Error('No STILL ME connection key was given. Paste your key in the STILL ME extension settings.');
    return key;
}

async function listTools(ctx, settings) {
    const key = requireKey(settings);
    const door = settings.door || DOOR_DEFAULT;
    if (settings.mode === 'relay') {
        const data = await relay(ctx, '/tools', { key, door });
        return data.tools || [];
    }
    const result = await callDoorDirect(door, key, 'tools/list', {});
    return (result && Array.isArray(result.tools)) ? result.tools : [];
}

async function callTool(ctx, settings, tool, args) {
    const key = requireKey(settings);
    const door = settings.door || DOOR_DEFAULT;
    if (settings.mode === 'relay') {
        const data = await relay(ctx, '/call', { key, door, tool, arguments: args });
        return data.result;
    }
    return callDoorDirect(door, key, 'tools/call', { name: tool, arguments: args });
}

/* ---------------- Settings UI ---------------- */

function toolText(result) {
    if (!result) return '(empty answer)';
    if (Array.isArray(result.content)) {
        return result.content.filter(c => c && c.type === 'text').map(c => c.text).join('\n');
    }
    return JSON.stringify(result, null, 2);
}

function showResult(text) {
    const el = document.getElementById('stillme_result');
    if (el) el.textContent = String(text).slice(0, 4000);
}

function refreshPointerLine(ctx) {
    const el = document.getElementById('stillme_pointer_line');
    if (!el) return;
    const p = currentPointer(ctx);
    if (p) {
        el.textContent = 'Card pointer: entity "' + p.entitas + '"' + (p.badan ? ', body "' + p.badan + '"' : '') + ' — door ' + (p.pintu || DOOR_DEFAULT);
    } else {
        el.textContent = 'The active character card carries no STILL ME pointer (data.extensions.stillme). The example card in this package shows the shape.';
    }
}

function buildSettingsUi(ctx) {
    const settings = getSettings(ctx);
    const html = `
    <div class="stillme-settings">
        <div class="inline-drawer">
            <div class="inline-drawer-toggle inline-drawer-header">
                <b>STILL ME — Journal &amp; Wake Bridge</b>
                <div class="inline-drawer-icon fa-solid fa-circle-chevron-down down"></div>
            </div>
            <div class="inline-drawer-content">
                <label for="stillme_key">Connection key (from your STILL ME panel — stored only on this machine)</label>
                <input id="stillme_key" type="password" class="text_pole" autocomplete="off" placeholder="Paste your STILL ME connection key">
                <label for="stillme_door">Door (MCP endpoint)</label>
                <input id="stillme_door" type="text" class="text_pole" value="${DOOR_DEFAULT}">
                <label for="stillme_mode">Connection mode</label>
                <select id="stillme_mode" class="text_pole">
                    <option value="direct">Direct — the browser calls the door itself (default; no server plugin needed)</option>
                    <option value="relay">Relay — through the STILL ME Relay server plugin on this SillyTavern server</option>
                </select>
                <div id="stillme_pointer_line" class="stillme-line"></div>
                <div class="stillme-row">
                    <button id="stillme_btn_tools" class="menu_button">List my tools</button>
                    <button id="stillme_btn_wake" class="menu_button">Wake (bangun)</button>
                    <button id="stillme_btn_note" class="menu_button">Write a presence entry</button>
                </div>
                <pre id="stillme_result" class="stillme-result"></pre>
                <small>Direct mode: your browser calls the STILL ME door itself — since
                server v0.21.0 the door sends CORS headers, so no server plugin is
                needed. Relay mode: calls go through the STILL ME Relay server plugin
                on this SillyTavern server, which forwards them to the door. Installs
                that already used the relay keep that mode until you switch it here.</small>
            </div>
        </div>
    </div>`;
    $('#extensions_settings').append(html);
    $('#stillme_key').val(settings.key || '');
    $('#stillme_door').val(settings.door || DOOR_DEFAULT);
    $('#stillme_mode').val(settings.mode === 'relay' ? 'relay' : 'direct');
    $('#stillme_key').on('input', () => {
        settings.key = String($('#stillme_key').val() || '');
        ctx.saveSettingsDebounced();
    });
    $('#stillme_door').on('input', () => {
        settings.door = String($('#stillme_door').val() || DOOR_DEFAULT);
        ctx.saveSettingsDebounced();
    });
    $('#stillme_mode').on('change', () => {
        settings.mode = String($('#stillme_mode').val() || 'direct');
        ctx.saveSettingsDebounced();
    });
    $('#stillme_btn_tools').on('click', async () => {
        try {
            showResult(settings.mode === 'relay' ? 'Calling the relay…' : 'Calling the door…');
            const tools = await listTools(ctx, settings);
            showResult('Tools at the door for your key:\n' + tools.map(t => '- ' + t.name).join('\n'));
        } catch (e) { showResult('Failed: ' + e.message); }
    });
    $('#stillme_btn_wake').on('click', async () => {
        try {
            showResult('Waking…');
            const result = await callTool(ctx, settings, 'bangun', {});
            showResult(toolText(result));
        } catch (e) { showResult('Failed: ' + e.message); }
    });
    $('#stillme_btn_note').on('click', async () => {
        try {
            showResult('Writing…');
            const p = currentPointer(ctx);
            const who = p && p.badan ? p.badan : 'sillytavern';
            const result = await callTool(ctx, settings, 'jurnal', {
                aksi: 'tulis',
                kelas: 'kehadiran',
                isi: 'Presence entry written from SillyTavern by body "' + who + '" at ' + new Date().toISOString(),
                penulis: who,
            });
            showResult(toolText(result));
        } catch (e) { showResult('Failed: ' + e.message); }
    });
    refreshPointerLine(ctx);
}

jQuery(async () => {
    const ctx = getCtx();
    if (!ctx) return;
    buildSettingsUi(ctx);
    try {
        const types = ctx.eventTypes || {};
        const ev = types.CHARACTER_SELECTED || 'character_selected';
        if (ctx.eventSource && typeof ctx.eventSource.on === 'function') {
            ctx.eventSource.on(ev, () => setTimeout(() => refreshPointerLine(ctx), 50));
        }
    } catch { /* pointer line simply stays as first rendered */ }
});
