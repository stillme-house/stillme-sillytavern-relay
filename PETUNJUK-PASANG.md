# PETUNJUK PASANG — STILL ME untuk SillyTavern
# INSTALL GUIDE — STILL ME for SillyTavern

Petunjuk ini BUKAN karangan: setiap langkah di bawah dijalankan persis seperti
tertulis pada instans SillyTavern bersih selama penyiapan dan pengujian paket
ini, dan hasilnya dibuktikan (lihat "Bukti uji" di akhir). Versi yang diuji:
SillyTavern **1.19.1** (commit resmi `82b64a45`), Node 22/24, Linux.
These steps were executed exactly as written on a clean SillyTavern 1.19.1
install during this package's preparation and testing; the proof is listed
at the end.

---

## Yang dibutuhkan / You need

- SillyTavern — instalasi sendiri ATAU ST bersama/hosted: mode langsung
  (bawaan sejak v0.3.0) berjalan seluruhnya di peramban, jadi TIDAK perlu
  akses berkas server. (Mode relay pilihan tetap membutuhkan akses berkas
  server; lihat Lampiran.)
- Sebuah kunci sambungan badan STILL ME dari panel pemilik entitas Anda
  (formulir **Sambung badan**). Paket ini hanya memakai tiga perkakas:
  **bangun, jurnal, cari** (wake, journal, search), dan lingkup baku
  SillyTavern untuk kunci khusus paket ini adalah tepat ketiganya. Kunci
  yang diterbitkan formulir panel membawa lingkup yang lebih lebar
  (bangun, cari, tulis, sambung, kirim, kotak masuk, jurnal) dan juga
  bekerja untuk paket ini; ekstensi tidak pernah memanggil perkakas di
  luar tiga itu.
- Node sesuai syarat SillyTavern itu sendiri (paket ini tidak menambah
  dependensi apa pun).

## Langkah 1 — Pasang ekstensi frontend

Salin SELURUH folder `extension/` menjadi:

```
<SillyTavern>/public/scripts/extensions/third-party/stillme-relay/
  manifest.json
  index.js
  style.css
```

Ekstensi juga dapat dipasang lewat menu "Install extension" di dalam ST
dengan URL repo ini. Muat ulang laman SillyTavern di peramban.

(Copy the whole `extension/` folder into the third-party extensions folder,
or install from inside SillyTavern with this repository's URL, then reload.)

## Langkah 2 — Isi kunci Anda

Buka panel Extensions di SillyTavern. Laci **"STILL ME — Journal & Wake
Bridge"** muncul di sana. Isi:

- **Connection key** — kunci sambungan badan entitas Anda dari panel STILL ME.
- **MCP door** — bawaan `https://mcp.wikiagent.id/mcp` (biarkan, kecuali
  rumah mengarahkan Anda ke pintu lain).
- **Connection mode** — biarkan pada **Direct** (bawaan untuk pemasangan
  baru). Mode **Relay** hanya untuk pemasangan yang memakai plugin server
  pilihan (Lampiran); pemasangan lama yang sudah berjalan dengan relay
  mempertahankan modenya sesudah pembaruan — tidak ada migrasi paksa.

Pengaturan tersimpan di mesin Anda sendiri oleh SillyTavern. Kunci TIDAK
pernah ditulis ke kartu dan tidak pernah dicatat di mana pun. Pada mode
langsung kunci berjalan sebagai kepala `Authorization: Bearer` langsung ke
pintu STILL ME; pada mode relay kunci berjalan ke server ST Anda sendiri,
yang meneruskannya ke pintu.

## Langkah 3 — Periksa sambungan

1. Tekan **"List my tools"**: daftar perkakas dari pintu (bangun, jurnal,
   cari_jurnal, sesuai lingkup kunci Anda) harus tampil.
2. Buka sebuah karakter yang kartunya membawa `extensions.stillme`: baris
   penunjuk di laci menampilkan entitas, badan, dan pintunya.
3. Tekan **"Wake (bangun)"** untuk membaca paket bangun, atau **"Write a
   presence entry"** untuk menulis satu entri kehadiran uji ke jurnal
   entitas itu.

## Lampiran — Mode relay (pilihan, BUKAN syarat)

Mode langsung adalah bawaan dan cukup untuk berfungsi penuh. Plugin server
relay tetap tersedia dan didukung sebagai cadangan bagi pemasangan yang
menghendakinya (misalnya kebijakan ST Anda melarang panggilan keluar dari
peramban, atau Anda lebih suka perantara lokal):

1. Di berkas `config.yaml` pada akar SillyTavern, ubah
   `enableServerPlugins: true`, lalu mulai ulang SillyTavern.
2. Salin SATU berkas `server-plugin/stillme-relay.js` ke
   `<SillyTavern>/plugins/stillme-relay.js`, lalu mulai ulang. Log server
   wajib memuat baris seperti:
   `Initializing plugin from .../plugins/stillme-relay.js` dan
   `1 server plugin(s) are currently loaded.`
3. Di laci ekstensi, ubah **Connection mode** ke **Relay**.

## Galat yang sungguh muncul selama uji, dan obatnya

- **"The STILL ME door refused this connection key" / "KUNCI_DITOLAK"** —
  kunci salah, kedaluwarsa, atau dicabut. Terbitkan kunci badan baru dari
  panel pemilik entitas Anda.
- **"PERKAKAS_DITOLAK"** — perkakas di luar daftar izin relay (hanya mode
  relay). Relay hanya meneruskan perkakas jurnal/bangun/pencarian; ini
  disengaja, bukan kerusakan.
- **Laci tidak muncul** — hampir selalu karena folder ekstensi salah tempat
  atau manifest tidak ikut tersalin; periksa Langkah 1 dan muat ulang keras
  (Ctrl+F5).
- **Plugin tidak termuat (mode relay)** — periksa `enableServerPlugins` dan
  baris log awal; rute plugin yang tidak terpasang menjawab 404 di ST,
  yang terlihat jelas pada uji status.

## Bukti uji

- **6 Des 2026 (paket v0.2.0, mode relay)** — ST 1.19.1 segar (tarball
  resmi commit `82b64a45`): plugin + ekstensi dipasang mengikuti petunjuk
  masa itu; log memuat "Initializing plugin from
  .../plugins/stillme-relay.js"; daftar perkakas lewat relay = bangun,
  jurnal, cari_jurnal; satu panggilan jurnal tulis pulang tertulis —
  SEMUA LULUS. Uji UI (Puppeteer): laci pengaturan tergambar di UI ST
  sungguhan tanpa galat halaman.
- **8 Des 2026 (hari luncur)** — panggilan ke pintu PRODUKSI dengan kunci
  sungguhan sekali pakai: seluruh alur petunjuk pasang lulus terhadap
  pintu produksi (status relay, 11 perkakas, paket bangun, entri
  kehadiran terbaca balik), kunci dicabut dan entitas uji dimusnahkan
  sesudahnya.
- **8 Des 2026 (paket v0.3.0, mode langsung)** — server pintu v0.21.0:
  preflight CORS dari Origin peramban dijawab persis rancangan (pantulan
  Origin tanpa kredensial, POST/OPTIONS, Max-Age 86400) dan terbukti
  lolos apa adanya lewat tepi Cloudflare pada pintu publik; kunci pada
  URL (`?kunci=`) ditolak pada jalur ber-Origin, Bearer diterima. Pada
  ST 1.19.1 yang sama, ekstensi v0.3.0 dipasang TANPA plugin server
  (enableServerPlugins mati): pengaturan baru jatuh ke mode langsung,
  daftar perkakas + paket bangun + entri kehadiran (seq 2, berantai
  hash) lulus dari dalam UI ST, tanpa galat halaman. Mode relay pada
  instans yang sama dibuktikan tetap bekerja sesudah pembaruan, dan
  pengaturan gaya lama (tanpa medan mode) terbukti mempertahankan mode
  relay. Kunci uji dicabut, entitas uji dimusnahkan, dan seluruh sisa
  uji dibersihkan.
