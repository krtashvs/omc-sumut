---
name: omc-sumut
description: Buka dan update tracker fee proyek OMC Hidromet Sumatra Utara (flight hour, daily allowance, transport, transfer). Pakai saat user ngetik /omc-sumut, nanya sisa fee OMC, atau mau nyatet sortie, standby, atau transfer.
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

Contoh: `/omc-sumut terbang 2j 24m`, `/omc-sumut 30 nov terbang 2j 10m dan 1j 55m`, `/omc-sumut transfer daily 700rb`.

- **Sortie**: tambah satu dokumen per sortie ke collection `entries` (pakai `set` dengan doc_id baru yang unik, misalnya `f-<timestamp ms>`):
  `{ kind: "flight", date: "YYYY-MM-DD", minutes: <int>, note: "", ts: <epoch ms> }`
  Tanggal default hari ini (WIB). Dua sortie berarti dua dokumen.
- **Transfer**: `{ kind: "pay", date: "YYYY-MM-DD", amount: <int rupiah>, comp: "fh" | "daily" | "transport" | "mix", note: "", ts: <epoch ms> }`
  Kalau user nggak bilang komponennya, tanya dulu; kalau dia bilang nggak tau, pakai `mix`.
- **Standby** nggak perlu dicatat: daily allowance dihitung otomatis tiap hari proyek.
- Abis nulis, tampilkan rekap terbaru.
- Jangan pernah hapus atau ubah dokumen yang udah ada tanpa user minta jelas.

## Aturan hitung

Dari `config/main`: `startDate`, `endDate` (kosong = proyek masih jalan), `base`, `fhRate`, `dailyRate`, `transport`.

- Hari proyek = setiap tanggal dari `startDate` sampai hari ini (atau `endDate` kalau udah lewat), inklusif.
- Hak daily = hari proyek × `dailyRate`.
- Hak flight hour = total menit semua sortie × `fhRate` / 60, dibulatkan ke rupiah terdekat di totalnya (prorata per menit).
- Hak transport = `transport` (sekali per proyek).
- Sudah dibayar per komponen = jumlah `amount` transfer dengan `comp` itu. Transfer `mix` cuma ngurangin total.
- Sisa = hak − sudah dibayar. Format rupiah pakai titik ribuan (Rp1.230.000), durasi `Xj YYm`.

## Catatan

- Repo ini publik. Jangan tulis angka fee, transfer, atau data pribadi user ke file di repo; datanya cukup di database artifact.
- Database artifact cuma bisa dibaca akun pemiliknya. Kalau `ArtifactData` gagal atau kosong, bilang apa adanya dan kasih link aplikasinya; jangan ngarang angka.
