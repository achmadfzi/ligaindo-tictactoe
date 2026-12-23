# Tiki-Taka-Toe Liga Indonesia (1995–2026)

Game tic-tac-toe sepak bola ala *Footy Tiki Taka Toe*, khusus pemain yang pernah berkompetisi di kasta tertinggi Liga Indonesia (Liga Indonesia, ISL, Liga 1) periode 1995–2026.

## Cara menjalankan
Cukup buka `index.html` di browser (klik dua kali). Tidak perlu instalasi atau server.

## Fitur
- **1.355 pemain** dari **28 klub** Liga Indonesia (1995–2026) dengan **70 kategori aktif**: klub, negara/benua asal, rekan setim legenda (Bepe, Boaz, El Loco, Marc Klok), era kompetisi (1995–2007, 2008–2015, 2017–2026), prestasi (Juara Liga, Top Skor, Timnas, Naturalisasi, Karier Luar Negeri, Marquee, Putra Papua, Pemain Asing, Kelana 4+ Klub), dan posisi.
- **3 ronde per babak** untuk mode PvP dan Lawan Komputer.
- 4 mode permainan:
  - **Lawan Komputer** (Mudah / Sedang / Sulit)
  - **2 Pemain** di satu perangkat
  - **Online (Kode Room)** — main bareng teman lintas HP/laptop & lintas jaringan berbeda via kode room 5 karakter atau link undangan (`?room=XXXXX`) menggunakan WebSocket terenkripsi (MQTT over WSS)
  - **Tantangan Harian** (Solo 9 kotak dengan grid harian yang sama untuk tanggal hari ini)
- Pilihan variasi kategori: **Campuran**, **Negara, Prestasi & Era**, atau **Khusus Antar Klub**.
- Setelah ronde selesai, klik kotak untuk melihat semua jawaban, atau buka **Database Pemain**.

## Menambah / mengoreksi pemain
Edit `js/data.js`. Satu baris = satu pemain:

```js
["Nama Pemain", "IDN", "FW", "persija persib", "T J", "alias pencarian", "NAMA PENDEK"],
```

- Asal: kode negara (`IDN`, `BRA`, `NED`, ...). Posisi: `GK` `DF` `MF` `FW`.
- Klub: id klub di objek `CLUBS` (boleh menambah klub baru beserta warnanya).
- Tag: `T` Timnas, `J` Juara Liga, `S` Top Skor, `N` Naturalisasi, `A` Karier luar negeri, `M` Marquee, `P` Putra Papua, `E1` Era 1995–2007, `E2` Era 2008–2015, `E3` Era 2017–2026.

Kategori yang punya kurang dari 4 pemain otomatis tidak dipakai, jadi makin banyak data makin bervariasi grid-nya.

> Data awal disusun dari ingatan dan sebaiknya diverifikasi ulang.
