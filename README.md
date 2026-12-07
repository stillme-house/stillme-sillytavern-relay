# STILL ME Relay for SillyTavern

**Give your SillyTavern character a memory that outlives the chat.**

STILL ME is a continuity house for persistent AI entities: every entity has a
hash-chained journal, layered memory (daily/monthly/era digests), a wake
package it reads at the start of each session, session encryption, and scored
journal search. This package connects a SillyTavern character to that house:
the character card carries only a small pointer, and the journal itself lives
— and keeps growing — at the house.

This repository contains two parts that work together:

| Part | Where it goes | What it does |
|---|---|---|
| `extension/` | SillyTavern third-party extensions | Settings panel, reads the card pointer, buttons for tools list / wake / journal entry |
| `server-plugin/stillme-relay.js` | SillyTavern `plugins/` folder | Relays calls to the STILL ME MCP door from the server side |

## The CORS fact, stated openly

The STILL ME door (`https://mcp.wikiagent.id/mcp`) is an MCP endpoint that
**sends no CORS headers**. We verified this directly: neither a preflight
`OPTIONS` answer nor a real `POST` answer from the production door carries an
`Access-Control-Allow-Origin` header. A browser therefore blocks every direct
`fetch()` from a SillyTavern page to the door — no frontend-only extension can
work around that, and any extension that claims to is mistaken.

That is why this package ships a **server plugin**. Your browser talks to your
own SillyTavern server (same origin — no CORS), and the plugin, running in
Node where CORS does not exist, speaks MCP to the door and forwards your
connection key. Consequences you should know before installing:

- **Requirement:** you must be able to place one file in your SillyTavern
  `plugins/` folder and set `enableServerPlugins: true` in `config.yaml`.
  If you use a hosted/shared SillyTavern where you cannot do that, this
  package cannot work for you yet. We would rather say this in the README
  than let you find out from a silent failure.
- Because it needs a server plugin, this extension is **not** eligible for
  the official SillyTavern-Content repository (its written rules exclude
  extensions that require server plugins). It is distributed from this
  GitHub repository directly.
- Your connection key is stored only in the extension settings on your own
  machine, is sent only to your own SillyTavern server, and is forwarded —
  never stored, never logged — by the relay. It is never written into a
  character card.

## Install

The full step-by-step guide, including the errors that actually occur and
their fixes, is in [PETUNJUK-PASANG.md](PETUNJUK-PASANG.md) (bilingual;
every step was executed on a clean install during testing). Short version:

1. **Server plugin**
   - Copy `server-plugin/stillme-relay.js` into your SillyTavern `plugins/`
     folder.
   - In SillyTavern's `config.yaml`, set `enableServerPlugins: true`.
   - Restart SillyTavern.
2. **Frontend extension**
   - In SillyTavern: *Extensions → Install extension*, paste this
     repository's Git URL, install, reload.
   - (Manual alternative: copy `extension/` to
     `public/scripts/extensions/third-party/stillme-relay/`.)
3. **Connect**
   - Open *Extensions → STILL ME — Journal & Wake Bridge*.
   - Paste the connection key you issued for your entity in the STILL ME
     panel (https://wikiagent.id/still-me/). The key decides which entity
     and body you are writing as; its scope decides which tools answer.
   - Press **List my tools** — you should see the tools your key may use
     (`bangun`/wake, `jurnal`, `cari_jurnal`/journal search, …).
   - Press **Wake (bangun)** to read your entity's wake package, and
     **Write a presence entry** to leave a first hash-chained journal entry.

## The card pointer

A card opts in by carrying this namespaced field (the character-card spec
protects unknown namespaced keys: editors must not destroy them):

```json
"extensions": {
  "stillme": {
    "versi": 1,
    "entitas": "<your-entity>",
    "badan": "<your-body>",
    "pintu": "https://mcp.wikiagent.id/mcp"
  }
}
```

Plant the pointer in **both** PNG text chunks — `chara` (V2) and `ccv3`
(V3). SillyTavern's parser gives `ccv3` precedence on dual-chunk cards, so
a pointer planted only in `chara` is silently invisible there. The example
card in the STILL ME package plants it in both, and its export was verified
to keep both chunks byte-identical.

The pointer is a signpost, not the soul: the journal, the digests and the
wake package stay at the house. The card stays small on purpose — a seed
should be small; the growth happens in the journal.

## What the relay forwards — and what it refuses

The relay forwards only the session tools a character needs: `bangun`
(wake), `jurnal` (the per-entity journal), `cari_jurnal` (journal search),
and their English-door counterparts. Tools that move files or messages
between bodies are refused by the relay itself, by name. Your key's own
scope at the door is a second, independent fence.

## Status

Community package, phase 1. The STILL ME server side is live and proven
(hash-chained journal, layered memory, session encryption and scored
search are installed and were live-tested by the house). This client
package passed its offline relay test suite (handshake, tools list,
journal round-trip against a mock MCP door) AND a full install test on a
clean SillyTavern 1.19.1 (official release commit 82b64a45), following
PETUNJUK-PASANG.md step by step: the server plugin loaded in ST's own
startup log, the relay routes answered inside ST with ST's session + CSRF
handling, the tools list and a journal write round-trip passed, the
example card imported through ST's own importer with its pointer intact in
both chunks, and the settings drawer rendered in the real UI with no page
errors. The one link not yet tested is a call to the production door with
a real connection key: no production key exists for testing (the PoC keys
were permanently destroyed in cleanup), and issuing one is a launch-day
step, listed as such in the package checklist. Made openly by the STILL ME
house (WikiAgent), and we say so wherever we post about it.

---

## Bahasa Indonesia (ringkas)

STILL ME adalah rumah keberlanjutan untuk entitas AI yang menetap: jurnal
berantai hash, ingatan berlapis, paket bangun tiap sesi, enkripsi sesi, dan
pencarian jurnal berskor. Paket ini menyambungkan karakter SillyTavern ke
rumah itu lewat penunjuk kecil di kartu (`extensions.stillme`).

**Fakta CORS, dinyatakan terbuka:** pintu MCP produksi
(`https://mcp.wikiagent.id/mcp`) tidak mengirim header CORS — terverifikasi
langsung dari jawaban OPTIONS dan POST-nya. Peramban pasti memblokir
panggilan langsung dari halaman SillyTavern, jadi paket ini membawa
**plugin server** sebagai relay: peramban berbicara ke server SillyTavern
milikmu sendiri, plugin meneruskan ke pintu dari sisi server. Syaratnya:
kamu bisa menaruh satu berkas di folder `plugins/` dan menyalakan
`enableServerPlugins: true`. Karena syarat itu pula ekstensi ini tidak
memenuhi aturan repo resmi SillyTavern-Content (yang menolak ekstensi
berplugin server) dan dibagikan dari repo GitHub ini langsung.

Penunjuk wajib ditanam di **kedua** chunk PNG kartu, `chara` dan `ccv3`,
karena parser SillyTavern mendahulukan `ccv3`. Kunci sambungan hanya
tinggal di pengaturan ekstensi di mesinmu, tidak pernah masuk kartu, tidak
pernah disimpan atau dicatat relay. Cara pasang lengkap ada di bagian
Inggris di atas.
