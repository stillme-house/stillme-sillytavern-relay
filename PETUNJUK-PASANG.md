# PETUNJUK PASANG — STILL ME Relay untuk SillyTavern
# INSTALL GUIDE — STILL ME Relay for SillyTavern

Petunjuk ini BUKAN karangan: setiap langkah di bawah dijalankan persis seperti
tertulis pada instans SillyTavern bersih selama penyiapan paket ini, dan
hasilnya dibuktikan (lihat "Bukti uji" di akhir). Versi yang diuji:
SillyTavern **1.19.1** (commit resmi `82b64a45`), Node 22/24, Linux.
These steps were executed exactly as written on a clean SillyTavern 1.19.1
install during this package's preparation; the proof is listed at the end.

---

## Yang dibutuhkan / You need

- SillyTavern yang servernya bisa Anda sentuh (instalasi sendiri / VPS /
  Docker dengan akses berkas). ST bersama tanpa akses berkas server TIDAK
  bisa memakai paket ini, karena relay-nya adalah plugin server.
- Sebuah kunci sambungan STILL ME dari panel pemilik entitas Anda.
- Node sesuai syarat SillyTavern itu sendiri (paket ini tidak menambah
  dependensi apa pun: plugin dan ekstensi hanya memakai bawaan Node dan
  peramban).

## Langkah 1 — Nyalakan plugin server di ST Anda

Di berkas `config.yaml` pada akar SillyTavern, ubah:

```yaml
enableServerPlugins: true
```

Lalu mulai ulang SillyTavern. (English: set `enableServerPlugins: true` in
`config.yaml` and restart SillyTavern.)

## Langkah 2 — Pasang plugin server

Salin SATU berkas:

```
server-plugin/stillme-relay.js   ->   <SillyTavern>/plugins/stillme-relay.js
```

Mulai ulang SillyTavern. Log server wajib memuat baris seperti:

```
Initializing plugin from .../plugins/stillme-relay.js
1 server plugin(s) are currently loaded.
```

(Copy the single file into the `plugins` folder and restart; the startup log
must show the plugin initializing.)

## Langkah 3 — Pasang ekstensi frontend

Salin SELURUH folder `extension/` menjadi:

```
<SillyTavern>/public/scripts/extensions/third-party/stillme-relay/
  manifest.json
  index.js
  style.css
```

Muat ulang laman SillyTavern di peramban. Ekstensi juga dapat dipasang lewat
menu "Install extension" di dalam ST dengan URL repo ini pada hari luncur.

## Langkah 4 — Isi kunci Anda

Buka panel Extensions di SillyTavern. Laci **"STILL ME — Journal & Wake
Bridge"** muncul di sana. Isi:

- **Connection key** — kunci sambungan badan entitas Anda dari panel STILL ME.
- **MCP door** — bawaan `https://mcp.wikiagent.id/mcp` (biarkan, kecuali
  rumah mengarahkan Anda ke pintu lain).

Pengaturan tersimpan di mesin Anda sendiri oleh SillyTavern. Kunci TIDAK
pernah ditulis ke kartu, tidak pernah dicatat plugin, dan hanya berjalan di
dalam badan permintaan POST ke server ST Anda sendiri.

## Langkah 5 — Periksa sambungan

1. Tekan **"List my tools"**: daftar perkakas dari pintu (bangun, jurnal,
   cari_jurnal, sesuai lingkup kunci Anda) harus tampil.
2. Buka sebuah karakter yang kartunya membawa `extensions.stillme`: baris
   penunjuk di laci menampilkan entitas, badan, dan pintunya.
3. Tekan **"Wake (bangun)"** untuk membaca paket bangun, atau **"Write a
   presence entry"** untuk menulis satu entri kehadiran uji ke jurnal
   entitas itu.

## Galat yang sungguh muncul selama uji, dan obatnya

- **"KUNCI_DITOLAK"** — kunci salah, kedaluwarsa, atau dicabut. Terbitkan
  kunci baru dari panel; relay membedakan galat ini dari galat jaringan
  dengan sengaja.
- **"PERKAKAS_DITOLAK"** — perkakas di luar daftar izin relay. Relay hanya
  meneruskan perkakas jurnal/bangun; ini disengaja, bukan kerusakan.
- **Laci tidak muncul** — hampir selalu karena folder ekstensi salah tempat
  atau manifest tidak ikut tersalin; periksa Langkah 3 dan muat ulang keras
  (Ctrl+F5).
- **Plugin tidak termuat** — periksa `enableServerPlugins` (Langkah 1) dan
  baris log awal; plugin yang gagal muat tidak pernah diam-diam dianggap
  terpasang oleh paket ini: rutenya menjawab 404 di ST, yang terlihat jelas
  pada uji status.

## Bukti uji (instans bersih, 6 Des 2026)

- ST 1.19.1 segar (tarball resmi commit `82b64a45`), `npm install`, plugin +
  ekstensi dipasang mengikuti langkah di atas persis: log memuat
  "Initializing plugin from .../plugins/stillme-relay.js".
- Uji di dalam ST (sesi + CSRF ST sendiri): rute status hidup; daftar
  perkakas lewat relay = bangun, jurnal, cari_jurnal; satu panggilan jurnal
  tulis pulang dengan jawaban tertulis seq 1 — **SEMUA LULUS**
  (`plugin/uji/` dan `uji-st/log-uji-dalam-st.txt` pada paket penyiapan).
- Uji UI (Puppeteer): laci pengaturan STILL ME dan tombol Wake tergambar di
  UI ST sungguhan, tanpa galat halaman (tangkapan `uji-st/bukti-ui-ekstensi.png`).
- Ujung yang BELUM diuji pada paket ini: panggilan ke pintu PRODUKSI dengan
  kunci sungguhan — tidak ada kunci produksi yang tersedia untuk uji (kunci
  PoC dimusnahkan permanen pada pembersihan Entri 1165), dan menerbitkan
  kunci adalah tindakan produksi di luar komisi penyiapan. Pada hari luncur:
  terbitkan satu kunci uji dari panel, jalankan Langkah 5, lalu cabut.
