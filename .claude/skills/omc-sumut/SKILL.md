---
name: omc-sumut
description: Buka dan update tracker fee proyek OMC Hidromet Sumatra Utara (flight hour, daily allowance, transport, transfer, absen harian). Pakai saat user ngetik /omc-sumut, nanya sisa fee OMC, atau mau nyatet sortie, absen, atau transfer.
---

# /omc-sumut

Tracker fee proyek OMC Hidromet Sumatra Utara (Smart Aviation). Datanya disimpan di database artifact ini:

- Aplikasi: https://claude.ai/artifact/LmRQvxw8aQmpckjopnUzse

Jawab pakai bahasa santai (gua/lu), Bahasa Indonesia.

## Kalau dipanggil tanpa argumen

1. Baca data pakai tool `ArtifactData` ke URL di atas:
   - `get` collection `config`, doc_id `main`
   - `list` collection `entries` (lanjutkan pakai `next_cursor` sampai habis)
2. Hitung rekap dengan aturan di bawah, lalu tampilkan:
   - tabel Rekap: komponen, akumulasi, hak, sudah dibayar, sisa
   - total belum dibayar (paling penting, taruh paling atas)
   - 7 hari terakhir: tanggal, standby atau jumlah sortie, block time
3. Tutup dengan link aplikasi di atas.

## Kalau ada argumen

Contoh: `/omc-sumut absen`, `/omc-sumut terbang 2j 24m`, `/omc-sumut 30 nov terbang 2j 10m dan 1j 55m`, `/omc-sumut transfer daily 700rb`.

- **Absen**: satu dokumen per tanggal, doc_id `a-YYYY-MM-DD` (jadi absen dua kali di tanggal yang sama nggak dobel):
  `{ kind: "absen", date: "YYYY-MM-DD", ts: <epoch ms>, jam: "HH.MM" }`
  Isi `jam` cuma kalau absennya buat hari ini; buat tanggal yang udah lewat, kosongin.
  Kalau `config/main` punya `absenUrl`, abis nyatet absen hari ini kasih link itu dan ingetin user buat submit presensi kantornya juga.

- **Sortie**: tambah satu dokumen per sortie ke collection `entries` (pakai `set` dengan doc_id baru yang unik, misalnya `f-<timestamp ms>`):
  `{ kind: "flight", date: "YYYY-MM-DD", minutes: <int>, note: "", ts: <epoch ms> }`
  Tanggal default hari ini (WIB). Dua sortie berarti dua dokumen.
- **Transfer**: `{ kind: "pay", date: "YYYY-MM-DD", amount: <int rupiah>, comp: "fh" | "daily" | "transport" | "mix", note: "", ts: <epoch ms> }`
  Kalau user nggak bilang komponennya, tanya dulu; kalau dia bilang nggak tau, pakai `mix`.
- **Standby** nggak perlu dicatat terpisah. Yang nentuin daily allowance itu absen (lihat aturan hitung).
- Kalau user nyatet sortie di tanggal yang belum ada absennya dan mode-nya `absen`, ingetin dia buat absen; jangan otomatis bikin absen.
- Abis nulis, tampilkan rekap terbaru.
- Jangan pernah hapus atau ubah dokumen yang udah ada tanpa user minta jelas.

## Aturan hitung

Dari `config/main`: `startDate`, `endDate` (kosong = proyek masih jalan), `base`, `fhRate`, `dailyRate`, `transport`, `dailyMode` (`absen` atau `otomatis`; kalau nggak ada, anggap `otomatis`).

- Hari proyek = setiap tanggal dari `startDate` sampai hari ini (atau `endDate` kalau udah lewat), inklusif.
- Hari daily = kalau `dailyMode` `absen`: hari proyek yang punya dokumen `absen`; kalau `otomatis`: semua hari proyek.
- Hak daily = hari daily × `dailyRate`. Sebutin juga hari proyek yang belum absen, biar user bisa ngecek.
- Hak flight hour = total menit semua sortie × `fhRate` / 60, dibulatkan ke rupiah terdekat di totalnya (prorata per menit).
- Hak transport = `transport` (sekali per proyek).
- Sudah dibayar per komponen = jumlah `amount` transfer dengan `comp` itu. Transfer `mix` cuma ngurangin total.
- Sisa = hak − sudah dibayar. Format rupiah pakai titik ribuan (Rp1.230.000), durasi `Xj YYm`.

## Catatan

- Repo ini publik. Jangan tulis angka fee, transfer, atau data pribadi user ke file di repo; datanya cukup di database artifact.
- Database artifact cuma bisa dibaca akun pemiliknya. Kalau `ArtifactData` gagal atau kosong, bilang apa adanya dan kasih link aplikasinya; jangan ngarang angka.
