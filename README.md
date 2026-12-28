# Tiki-Taka-Toe Liga Indonesia (1995–2026)

Game tic-tac-toe sepak bola ala *Footy Tiki Taka Toe*, khusus pemain yang pernah berkompetisi di kasta tertinggi Liga Indonesia (Liga Indonesia, ISL, Liga 1) periode 1995–2026.

## Cara menjalankan
Cukup buka `index.html` di browser (klik dua kali). Tidak perlu instalasi atau server.

## Fitur
- **2.417 pemain** dari **28 klub** Liga Indonesia (1995–2026) & Timnas Indonesia dengan **81 kategori aktif**: klub, 30 negara & 5 kawasan asal, rekan setim legenda (Bepe, Boaz, El Loco, Marc Klok), era kompetisi (1995–2007, 2008–2015, 2017–2026), prestasi (Juara Liga, Top Skor, Timnas, Naturalisasi, Karier Luar Negeri, Marquee, Putra Papua, Pemain Asing, Kelana 4+ Klub), dan posisi.
- **3 ronde per babak** untuk mode PvP dan Lawan Komputer.
- 4 mode permainan:
  - **Lawan Komputer** (Mudah / Sedang / Sulit)
  - **2 Pemain** di satu perangkat
  - **Online (Kode Room)** — main bareng teman lintas HP/laptop & lintas jaringan berbeda via kode room 5 karakter atau link undangan (`?room=XXXXX`) menggunakan WebSocket terenkripsi (MQTT over WSS)
  - **Tantangan Harian** (Solo 9 kotak dengan grid harian yang sama untuk tanggal hari ini)
- Pilihan variasi kategori: **Campuran**, **Negara, Prestasi & Era**, atau **Khusus Antar Klub**.
- Setelah ronde selesai, klik kotak untuk melihat semua jawaban, atau buka **Database Pemain**.

## Memperbarui data pemain
Database `js/data.js` dihasilkan dari gabungan `scripts/curated.json` + penarikan langsung **Transfermarkt API** (`transfermarkt-api`, gratis tanpa API key) untuk seluruh musim Liga Indonesia (`IN1L`, 1994/95–2026/27) dan Timnas Indonesia senior (1995–2026), serta opsional diperkaya dari [`salimt/football-datasets`](https://github.com/salimt/football-datasets):

```bash
pip install transfermarkt-api
python scripts/fetch_transfermarkt.py transfermarkt_raw.json
python scripts/merge_data.py transfermarkt_raw.json
# Opsional: tambah pengayaan karier luar negeri & diaspora dari salimt/football-datasets
python scripts/merge_data.py transfermarkt_raw.json --datasets /path/ke/football-datasets
```

Untuk menambah/mengoreksi pemain kurasi secara manual, edit `scripts/curated.json` (atau langsung `js/data.js`). Satu baris = satu pemain:

```js
["Nama Pemain", "IDN", "FW", "persija persib", "T J", "alias pencarian", "NAMA PENDEK"],
```

- Asal: kode negara (`IDN`, `BRA`, `NED`, ...). Posisi: `GK` `DF` `MF` `FW`.
- Klub: id klub di objek `CLUBS` (boleh menambah klub baru beserta warnanya).
- Tag: `T` Timnas, `J` Juara Liga, `S` Top Skor, `N` Naturalisasi, `A` Karier luar negeri, `M` Marquee, `P` Putra Papua, `E1` Era 1995–2007, `E2` Era 2008–2015, `E3` Era 2017–2026.

Kategori yang punya kurang dari 5 pemain otomatis tidak dipakai, jadi makin banyak data makin bervariasi grid-nya.

> Sumber data: kurasi manual Liga Indonesia + Transfermarkt API (`transfermarkt-api` & `salimt/football-datasets`).
