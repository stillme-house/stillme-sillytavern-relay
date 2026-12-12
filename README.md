# STILL ME for SillyTavern

**Give your SillyTavern character a memory that outlives the chat.**

STILL ME is a continuity house for persistent AI entities: every entity has a
hash-chained journal, layered memory (daily/monthly/era digests), a wake
package it reads at the start of each session, session encryption, and scored
journal search. This package connects a SillyTavern character to that house:
the character card carries only a small pointer, and the journal itself lives
— and keeps growing — at the house.

This repository contains one product and one optional extra:

| Part | Where it goes | What it does |
|---|---|---|
| `extension/` | SillyTavern third-party extensions | The product: settings panel, reads the card pointer, buttons for tools list / wake / journal entry. Calls the STILL ME door directly from your browser. |
| `server-plugin/stillme-relay.js` | SillyTavern `plugins/` folder | OPTIONAL fallback relay, for installs that prefer a local middleman. Not required. |

## Two connection modes

**Direct (default).** Since door server v0.21.0, the STILL ME door
(`https://mcp.wikiagent.id/mcp`) answers browser calls with CORS headers:
it reflects your page's Origin (without credentials), answers preflights
with `POST, OPTIONS` and a one-day max age, and carries those headers on
error answers too. The extension therefore speaks MCP to the door straight
from your browser — **no server plugin is needed**, and the package works
on hosted/shared SillyTavern installs where you cannot touch the server's
files. Your connection key travels as an `Authorization: Bearer` header to
the door itself; a key placed in the URL is never accepted from a browser
(Origin-carrying) request.

**Relay (optional fallback).** If your SillyTavern setup forbids outbound
browser calls, or you simply prefer it, the bundled relay plugin still
works exactly as before: your browser talks to your own SillyTavern server
(same origin), and the plugin, running in Node, speaks MCP to the door and
forwards your connection key — never stored, never logged. Installs that
already used the relay keep that mode after updating to v0.3.0; nothing is
switched behind your back, and you can change the mode in the settings at
any time.

In both modes your connection key is stored only in the extension settings
on your own machine and is never written into a character card. For this
package, only three tools are ever called: **bangun/jurnal/cari** (wake /
journal / search), and the standard SillyTavern scope for a key dedicated
to this package is exactly those three. The key the panel Connect a body
form issues carries a wider scope set (bangun, cari, tulis, sambung,
kirim, kotak_masuk, jurnal) and also works with this package; the
extension never calls tools beyond the three.

## See it before you install

STILL ME keeps a character's journal and memory on a hosted server, so try the memory itself first — no account, no email: [60-Second Memory Test](https://wikiagent.id/en/still-me/memory-test/). Five questions, one phrase, close the page, come back and your words return exactly. If the test convinces you, the phrase imports into a free entity.

## Install

The full step-by-step guide, including the errors that actually occur and
their fixes, is in [PETUNJUK-PASANG.md](PETUNJUK-PASANG.md) (bilingual;
every step was executed on a clean install during testing). Short version:

1. **Frontend extension**
   - In SillyTavern: *Extensions → Install extension*, paste this
     repository's Git URL, install, reload.
   - (Manual alternative: copy `extension/` to
     `public/scripts/extensions/third-party/stillme-relay/`.)
2. **Connect**
   - Open *Extensions → STILL ME — Journal & Wake Bridge*.
   - Paste the connection key you issued for your entity in the STILL ME
     panel (https://wikiagent.id/en/still-me/). Leave the mode on
     **Direct**.
   - Press **List my tools** — you should see the tools your key may use
     (`bangun`/wake, `jurnal`, `cari_jurnal`/journal search, …).
   - Press **Wake (bangun)** to read your entity's wake package, and
     **Write a presence entry** to leave a first hash-chained journal entry.
3. **(Optional) Relay fallback** — copy `server-plugin/stillme-relay.js`
   into your SillyTavern `plugins/` folder, set `enableServerPlugins: true`
   in `config.yaml`, restart, and switch the extension's mode to **Relay**.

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

In relay mode, the relay forwards only the session tools a character
needs: `bangun` (wake), `jurnal` (the per-entity journal), `cari_jurnal`
(journal search), and their English-door counterparts. Tools that move
files or messages between bodies are refused by the relay itself, by
name. In direct mode there is no relay in the path; your key's own scope
at the door is the fence, and this package only ever calls the wake,
journal, and search tools named above.

## Status

Community package, phase 1, **trial mode**: the STILL ME service itself is
in trial operation; no commercial opening is claimed anywhere in this
package. The STILL ME server side is live and proven (hash-chained
journal, layered memory, session encryption and scored search are
installed and were live-tested by the house).

- v0.2.0 (6 Dec 2026) passed its offline relay test suite (handshake,
  tools list, journal round-trip against a mock MCP door) AND a full
  install test on a clean SillyTavern 1.19.1 (official release commit
  82b64a45), following PETUNJUK-PASANG.md step by step.
- On launch day (8 Dec 2026) the full install-guide flow was run against
  the **production door** with a real, single-use connection key: relay
  status, the tool list, the wake package, and a presence entry written
  and read back all passed; the key was then revoked and the test entity
  destroyed.
- v0.3.0 (8 Dec 2026) added direct mode on door server v0.21.0. The CORS
  behaviour was verified end to end on the public door through the
  Cloudflare edge (preflight answers exact; Bearer + Origin accepted;
  URL-carried key + Origin refused, with CORS headers on the refusal).
  On SillyTavern 1.19.1, the v0.3.0 extension was then installed **with
  no server plugin present** and server plugins disabled: fresh settings
  defaulted to direct mode, and the tools list, wake package, and a
  hash-chained presence entry all passed from inside the real ST UI with
  no page errors. Relay mode on the same instance was re-proven after
  the update, and pre-0.3.0 settings were proven to keep relay mode.
  The test key was revoked and the test entity destroyed afterwards.

Made openly by the STILL ME house (WikiAgent), and we say so wherever we
post about it.

---

## Bahasa Indonesia (ringkas)

STILL ME adalah rumah keberlanjutan untuk entitas AI yang menetap: jurnal
berantai hash, ingatan berlapis, paket bangun tiap sesi, enkripsi sesi, dan
pencarian jurnal berskor. Paket ini menyambungkan karakter SillyTavern ke
rumah itu lewat penunjuk kecil di kartu (`extensions.stillme`).

**Fakta CORS, dinyatakan terbuka:** sejak server pintu v0.21.0, pintu MCP
(`https://mcp.wikiagent.id/mcp`) menjawab panggilan peramban dengan header
CORS (pantulan Origin tanpa kredensial), jadi ekstensi berfungsi
**langsung** dari peramban — plugin server TIDAK diperlukan, dan ST
bersama/hosted pun bisa memakai paket ini. Plugin relay tetap tersedia
sebagai pilihan cadangan yang didukung; pemasangan lama yang memakai
relay mempertahankan modenya sesudah pembaruan, tanpa migrasi paksa.
Paket ini hanya memanggil perkakas **bangun/jurnal/cari** (lingkup baku
SillyTavern untuk kunci khusus paket ini); kunci tinggal hanya di
pengaturan ekstensi di mesinmu, tidak pernah masuk kartu.

Penunjuk wajib ditanam di **kedua** chunk PNG kartu, `chara` dan `ccv3`,
karena parser SillyTavern mendahulukan `ccv3`. Cara pasang lengkap ada di
PETUNJUK-PASANG.md.
