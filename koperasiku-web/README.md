# KoperasiKu Web — Aplikasi Sistem Administrasi Koperasi Mahasiswa

Frontend **React + TypeScript + Vite** dan Backend **Express + mysql2** yang terhubung langsung ke database MariaDB/MySQL XAMPP (`koperasi_mahasiswa`).

## Prasyarat
- Node.js `v18+` (diuji pada `v26.13.0`)
- XAMPP (Apache & MySQL aktif pada port `3306`, user `root`, password kosong)

## Setup Database XAMPP
Import file [database/koperasi_mahasiswa_full.sql](./database/koperasi_mahasiswa_full.sql) ke database `koperasi_mahasiswa` melalui phpMyAdmin (`http://localhost/phpmyadmin`) atau CLI MySQL:

```powershell
Get-Content .\database\koperasi_mahasiswa_full.sql -Raw | & 'C:\xampp\mysql\bin\mysql.exe' -u root
```

## Menjalankan Aplikasi
```bash
# 1. Instal dependensi
npm install

# 2. Jalankan API Backend (Terminal 1 - http://localhost:3001)
npm run server

# 3. Jalankan Frontend Web (Terminal 2 - http://localhost:5173)
npm run dev
```

## Endpoint API Utama (`server/index.mjs`)
- `GET /api/health` — Cek koneksi MariaDB & jumlah tabel.
- `GET /api/bootstrap` — Memuat seluruh data 19 tabel ERD & 4 view MIS (`v_saldo_simpanan`, `v_stok_menipis`, `v_tunggakan`, `v_omzet_bulanan`).
- `POST /api/penjualan` — Transaksi kasir, potong stok, `mutasi_stok`, `kas`, nota `dokumen` (OAS), dan `log_aktivitas`.
- `POST /api/anggota`, `POST /api/simpanan`, `POST /api/pinjaman` (+ `/setujui`, `/tolak`, `/cairkan`, `/angsuran/:ke/bayar`).
- `POST /api/barang`, `POST /api/barang/:id/opname`, `POST /api/pembelian`, `POST /api/pembelian/:id/terima`.
- `POST /api/dokumen` (+ `/setujui`, `/arsip-kms`), `POST /api/jadwal-rapat`.
- `POST /api/pengetahuan`, `POST /api/diskusi`, `POST /api/diskusi/:id/jawaban`.
- `POST /api/reset` — Reset database `koperasi_mahasiswa` kembali ke data awal demo.
