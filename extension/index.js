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
 * Why the relay plugin is required
 * ---------------------------------
 * The STILL ME door is an MCP endpoint that sends NO CORS headers. A
 * browser fetch to it is blocked by the browser itself, so this extension
 * never calls the door directly. It calls the STILL ME Relay server
 * plugin on your own SillyTavern server (/api/plugins/stillme-relay/…),
 * and the plugin speaks MCP to the door server-to-server.
 *
 * Your connection key lives only in this extension's settings on your own
 * machine. It is never written into a card, never sent anywhere except to
 * your own SillyTavern server, which forwards it to the door.
 */

const MODULE = 'stillme';
const RELAY_BASE = '/api/plugins/stillme-relay';
const DOOR_DEFAULT = 'https://mcp.wikiagent.id/mcp';

function getCtx() {
    return window.SillyTavern ? window.SillyTavern.getContext() : null;
}

function getSettings(ctx) {
    if (!ctx.extensionSettings[MODULE]) {
        ctx.extensionSettings[MODULE] = { key: '', door: DOOR_DEFAULT };
    }
    return ctx.extensionSettings[MODULE];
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
                <div id="stillme_pointer_line" class="stillme-line"></div>
                <div class="stillme-row">
                    <button id="stillme_btn_tools" class="menu_button">List my tools</button>
                    <button id="stillme_btn_wake" class="menu_button">Wake (bangun)</button>
                    <button id="stillme_btn_note" class="menu_button">Write a presence entry</button>
                </div>
                <pre id="stillme_result" class="stillme-result"></pre>
                <small>Calls go to the STILL ME Relay server plugin on this SillyTavern server,
                which forwards them to the door. The door itself sends no CORS headers,
                so the browser cannot call it directly — that is why the relay exists.</small>
            </div>
        </div>
    </div>`;
    $('#extensions_settings').append(html);
    $('#stillme_key').val(settings.key || '');
    $('#stillme_door').val(settings.door || DOOR_DEFAULT);
    $('#stillme_key').on('input', () => {
        settings.key = String($('#stillme_key').val() || '');
        ctx.saveSettingsDebounced();
    });
    $('#stillme_door').on('input', () => {
        settings.door = String($('#stillme_door').val() || DOOR_DEFAULT);
        ctx.saveSettingsDebounced();
    });
    const payload = () => ({ key: settings.key, door: settings.door || DOOR_DEFAULT });
    $('#stillme_btn_tools').on('click', async () => {
        try {
            showResult('Calling the relay…');
            const data = await relay(ctx, '/tools', payload());
            showResult('Tools at the door for your key:\n' + data.tools.map(t => '- ' + t.name).join('\n'));
        } catch (e) { showResult('Failed: ' + e.message); }
    });
    $('#stillme_btn_wake').on('click', async () => {
        try {
            showResult('Waking…');
            const data = await relay(ctx, '/call', Object.assign(payload(), { tool: 'bangun', arguments: {} }));
            showResult(toolText(data.result));
        } catch (e) { showResult('Failed: ' + e.message); }
    });
    $('#stillme_btn_note').on('click', async () => {
        try {
            showResult('Writing…');
            const p = currentPointer(ctx);
            const who = p && p.badan ? p.badan : 'sillytavern';
            const data = await relay(ctx, '/call', Object.assign(payload(), {
                tool: 'jurnal',
                arguments: {
                    aksi: 'tulis',
                    kelas: 'kehadiran',
                    isi: 'Presence entry written from SillyTavern by body "' + who + '" at ' + new Date().toISOString(),
                    penulis: who,
                },
            }));
            showResult(toolText(data.result));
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
