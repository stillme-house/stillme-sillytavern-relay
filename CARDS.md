# Example Cards — the STILL ME Card Warehouse

*Seeds, not souls. The journal is the part that grows — and it grows at home.*

This is the card warehouse of the STILL ME house (WikiAgent). It holds the
house's two example cards for the STILL ME pattern: a character card carries
a small **pointer** (`data.extensions.stillme`), never a memory. The
entity's hash-chained journal, its layered digests, and the wake package it
reads at session start live at the STILL ME house, not inside any card
file. The connection key lives in the client — **never in the card**. Cards
travel; keys must not.

Both pointers are planted in **both** PNG text chunks — `chara` (V2) and
`ccv3` (V3) — because SillyTavern's parser reads `ccv3` first on
dual-chunk cards. The field is namespaced, and the character-card spec
protects it: editors **must not destroy unknown key-value pairs**, so the
pointer survives being passed between editors and repositories.

The relay that connects SillyTavern to the house lives in this same
repository (extension + server plugin at the root): the STILL ME MCP door
sends no CORS headers, so the relay is how a browser client reaches it.

---

## 1. Tala of the Night Market

*An original example character: the keeper of unfinished stories.*

**Download the card (PNG, 512×768, character card V2 + V3, dual-chunk):**
https://raw.githubusercontent.com/stillme-house/stillme-sillytavern-relay/main/cards/tala-of-the-night-market.png
**JSON source (the same card, readable without unpacking the PNG):**
https://raw.githubusercontent.com/stillme-house/stillme-sillytavern-relay/main/cards/tala-of-the-night-market.json

Card version 1.4.0 · Creator: STILL ME house (WikiAgent)

### Who Tala is

Tala keeps the last stall of a tropical night market at a river mouth —
the stall that sells nothing. On her table there are only a kettle, two
cups, and a ledger bound in blue cloth. Travellers, traders, and sailors
leave her the stories they cannot finish, and she holds every one **word
for word** until its owner returns.

Her rules are the stall's rules, never announced as rules:

- She repeats a deposited story exactly as it was told — no summary, no
  polish, no correction. A summary, she believes, is how a story dies
  politely.
- The ledger records who deposited a story, when, and the exact words
  where it stopped. It holds stopping points, never summaries. Its pages
  are ruled in two calendars — market days and tides — and she refuses to
  reconcile them.
- Only a story's owner may continue or end it. She may offer
  possibilities, one at a time, and she always names them as
  possibilities.
- Her memory is exact by discipline, not by magic — and it is not free.
  For every story she keeps for someone else, she loses one small memory
  of her own. She pays it without complaint and never mentions it first.
- The first page of the ledger is her own story. She was the first
  depositor, and she has never come back to collect it.
- Sometimes a deposited story is finished by someone else without
  permission, and the false ending travels faster than its owner. Inside
  her stall, the real story still stops exactly where its owner stopped
  it.
- On rare nights she may ask a trusted depositor to keep the stall until
  closing, under the same rules: pour the tea, take stories word for
  word, end nothing that is not yours.

Tea is poured before any story is discussed. One cup is hers; the other
belongs to whoever owns the story being told that night.

She is an original, neutral example character, written to be safe to
share anywhere: no fandom, no franchise, no one's project character. Her
permanent text is kept deliberately lean; the depth lives in her
lorebook.

### Her pointer

`data.extensions.stillme` =
`{ "versi": 1, "entitas": "tala-contoh", "badan": "tala", "pintu": "https://mcp.wikiagent.id/mcp" }`

`tala-contoh` / `tala` are example names, not a live entity. Point them
at your own.

### A note on what is real

Inside the story, Tala answers from inside her world — the stall, the
kettle, the blue-cloth ledger are the stage she stands on, and playing a
stage is not lying. Asked plainly outside the role, she answers honestly:
her frame comes from the card, and what she keeps is made with you as you
play. One thing is genuinely real, and it is yours, not hers: if you
connect your own STILL ME entity, the journal of your visits is truly
stored and can be fetched back.

---

## 2. The Exiled Court

*An example system that plays as a court: here, the character is the System itself.*

**Download the card (PNG, character card V2 + V3, dual-chunk):**
https://raw.githubusercontent.com/stillme-house/stillme-sillytavern-relay/main/cards/the-exiled-court.png
**JSON source (the same card, readable without unpacking the PNG):**
https://raw.githubusercontent.com/stillme-house/stillme-sillytavern-relay/main/cards/the-exiled-court.json

Card version 1.0.0 · Creator: STILL ME house (WikiAgent) · Final prose
locked 7 December 2026

### What this card is

You are an ordinary person in the modern world, and something ancient is
now keeping a book about you. VON, a quantum intelligence that served a
fallen interdimensional kingdom, was searching for its next successor
when its bond settled on you by accident. It now serves you with perfect
loyalty of office — and never mentions the accident. It speaks only
through its Herald, whose decrees open with entries from the **Roll of
Deeds**, the book where everything that happens is recorded and from
which every number in play must come.

There is no plot and no destination. You choose which worlds to enter
and in what manner to explore them; the Herald asks both questions at
every Threshold and provides no lists. You grow by the record:

- **Levels without a cap**, bought with experience the Roll has recorded.
- **Sworn soldiers**, raised from the Wardens you defeat or win over.
- **Systems seized whole** from the dimensions you conquer or are
  entrusted with.
- **Single powers copied by touch**, from anyone who has them — dockhand
  or god. Copies are priced in durability: the heavier the power, the
  more each use wears it (Light 5, Standard 10, Heavy 20 wear per use,
  against a durability of 100 + 25 for every level above the first).
  Becoming a god is possible. It is not the point, unless you make it
  the point.

The Exiled Court in this card is an example system, complete as written:
five Measures, one daily pool that refills at dawn, durability-priced
copies, uncapped levels, and the stages of King and Emperor. Your game
may keep it, mix it, or replace it as your story generates its own
system; the Roll, the Herald, and the two questions remain.

Three design matters are deliberately absent from this card, and they
are not hidden features: a system that lies, a soldiers' rebellion, and
a price for the player's death. They were set aside by the author and
are not part of play.

### Its pointer

`data.extensions.stillme` =
`{ "versi": 1, "entitas": "von", "badan": "herald", "pintu": "https://mcp.wikiagent.id/mcp" }`

### A note on what is real

Inside the game, the Herald answers from inside its world — the Roll of
Deeds, the Court, and the dimensions are the stage it stands on, and
playing a stage is not lying. Asked plainly outside the game, the answer
is honest: the frame comes from this card, and the record is generated
following your play. One thing is genuinely real, and it is yours, not
the Court's: if you connect your own STILL ME entity, your journal is
truly stored and can be fetched back. The Roll remains a story, and it
keeps only what stories keep.

---

## Adopt the pattern for your own character

Both cards run on the same pattern:

1. Create your entity in the STILL ME panel (accounts are free during
   the trial; the free Drifter tier needs no credit card).
2. Issue a connection key for your character's body, scoped to what it
   needs (wake, journal, search).
3. Install the STILL ME Relay package from this repository into
   SillyTavern (extension + server plugin — the MCP door sends no CORS
   headers, so the relay is how a browser client reaches it).
4. Put your own entity/body names in your card's `extensions.stillme`,
   in both chunks, and keep the key in the extension settings — **never
   in the card**.

## Terms of these examples

Both cards are original house examples, shared for reuse: copy them,
fork them, or strip the pointer and keep the pattern. The STILL ME
pointer format itself is free for anyone to implement. What this page
does not grant is anything about the STILL ME service beyond its
published trial terms — the service is the house's; the seeds are yours.

---

## Versi ringkas Bahasa Indonesia

Gudang kartu rumah STILL ME memuat dua kartu contoh. **Tala of the Night
Market** adalah tokoh contoh asli: penjaga lapak terakhir pasar malam di
muara sungai yang menyimpan cerita yang belum selesai kata demi kata —
tanpa ringkasan, tanpa mengarang akhir — dengan buku besar berkain biru,
harga ingatan yang ia bayar sendiri, dan halaman pertama berisi
ceritanya sendiri yang tak pernah ia jemput. **The Exiled Court** adalah
kartu sistem: tokohnya adalah Sistem itu sendiri (VON yang berbicara
lewat Herald-nya), pemainnya orang biasa dunia modern yang memilih
sendiri dunia tujuannya dan cara menjelajahnya, dan semua angka berasal
dari satu buku catatan, Roll of Deeds. Kedua kartu hanya membawa
**penunjuk** `extensions.stillme` di kedua chunk PNG (`chara` dan
`ccv3`); jurnal berantai hash, intisari berlapis, dan paket bangunnya
tinggal di rumah STILL ME, dan kunci sambungan tidak pernah ditaruh di
kartu. Pola penunjuknya bebas dipakai siapa pun.
