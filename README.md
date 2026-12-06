# KoperasiKu — Sistem Informasi Manajemen Terintegrasi Koperasi Mahasiswa

Proyek Praktikum **Manajemen Sistem Informasi (MSI)** — *Project-Based Learning (PBL)*  
Program Studi Teknologi Informasi, Departemen Pendidikan Teknik Elektronika dan Informatika, Fakultas Teknik, **Universitas Negeri Yogyakarta (2026)**.

## Anggota Kelompok
| No | Nama | NIM |
|----|------|-----|
| 1 | Afriza Rizky Pratama | 24051130089 |
| 2 | Angga Baihaki Yudistira | 24051130093 |
| 3 | Nadinda Shakila | 24051130096 |

---

## Ringkasan Sistem (4 Subsistem Terintegrasi)
**KoperasiKu** mengintegrasikan seluruh operasional administrasi, transaksi harian, dokumentasi, basis pengetahuan, dan pelaporan manajerial koperasi mahasiswa ke dalam satu aplikasi web berbasis **React + TypeScript + Express API + MariaDB/MySQL (XAMPP)**:

1. **TPS (*Transaction Processing System*):**
   - Kasir / Penjualan Toko (diskon anggota 5%, metode Tunai / QRIS / Potong Saldo Simpanan, potong stok otomatis).
   - Manajemen Stok Barang, Pemesanan Pemasok (PO), Penerimaan Barang Masuk, dan Stok Opname (`mutasi_stok`).
   - Pendaftaran Anggota Baru (validasi *inline* NIM & email kampus + *live preview* kartu anggota digital).
   - Transaksi Simpanan (Pokok, Wajib, Sukarela — Setor & Tarik).
   - Pengajuan Pinjaman, Verifikasi 4 Syarat Kelayakan, Simulasi Amortisasi (1,5%/bulan), Persetujuan Pengurus, Pencairan, dan Pembayaran Angsuran.
2. **OAS (*Office Automation System*):**
   - Arsip dokumen terpusat (AD/ART, SK, surat, notulen RAT, serta nota/bukti/kontrak otomatis dari TPS).
   - Template surat otomatis, persetujuan TTD digital, serta penjadwalan rapat & pengingat jatuh tempo.
3. **KMS (*Knowledge Management System*):**
   - Repositori pengetahuan berkategori & bertag (SOP, Pemasok, Produk & Pasar, *Lessons Learned*, Panduan Kepengurusan, FAQ Anggota, UU Perkoperasian).
   - Forum Tanya-Jawab Pengurus serta alur arsip dari OAS (`OAS → KMS`) dan pencatatan penyebab tunggakan dari MIS (`MIS → KMS`).
4. **MIS (*Management Information System*):**
   - Dashboard Manajerial (6 KPI utama, grafik tren penjualan 12 bulan, kontribusi kategori, komposisi simpanan, top 5 barang terlaris, stok menipis, tunggakan, dan pertumbuhan anggota per prodi).
   - Laporan Keuangan (Laba Rugi + perbandingan bulanan, Neraca, Arus Kas, dan simulasi **Rekap SHU** per anggota).

---

## Struktur Repositori
```text
MSI KELOMPOK/
├── ERD SISTEM.drawio / .png                 # Rancangan Entity Relationship Diagram (19 tabel)
├── penjualan hingga laporan.drawio / .png   # Flowchart alur penjualan, restock & laporan MIS
├── simpan pinjam.png                        # Flowchart alur pinjaman, kontrak OAS & evaluasi KMS
├── Laporan Tugas Praktik Manajemen Sistem Informasi.docx
├── Naskah_Presentasi_PBL_Tahap2_MSI.md      # Skrip presentasi video progres Tahap 2 (5–7 menit)
└── koperasiku-web/                          # Aplikasi Web Full-Stack
    ├── database/
    │   ├── koperasi_mahasiswa_full.sql      # Dump lengkap skema + 19 tabel ERD + 4 View MIS + data awal
    │   └── seed_koperasi_mahasiswa.sql      # Skrip seed idempoten
    ├── server/
    │   └── index.mjs                        # REST API Express + mysql2 (transaksi ACID ke MySQL XAMPP)
    └── src/
        ├── components/Sidebar.tsx           # Shell navigasi, indikator koneksi MySQL, role switcher & log
        ├── context/KoperasiContext.tsx      # State terintegrasi & sinkronisasi REST API
        ├── pages/                           # 9 halaman modul (Dashboard, Penjualan, Stok, Anggota, Simpanan, Pinjaman, Dokumen, Pengetahuan, Laporan)
        ├── styles/                          # Design token & CSS selaras prototype Figma
        └── types/koperasi.ts                # Definisi tipe TypeScript sesuai ERD
```

---

## Cara Menjalankan Proyek (Lokal + XAMPP)

### 1. Persiapan Database di XAMPP
1. Jalankan **Apache** dan **MySQL** pada XAMPP Control Panel.
2. Buka http://localhost/phpmyadmin, buat database `koperasi_mahasiswa` (jika belum ada), lalu **Import** file `koperasiku-web/database/koperasi_mahasiswa_full.sql`.

### 2. Instalasi & Menjalankan Aplikasi Web
Buka dua terminal di dalam folder `koperasiku-web/`:

```bash
# Instal dependensi (cukup sekali)
npm install
```

**Terminal 1 — Jalankan Backend API (Port 3001):**
```bash
npm run server
```

**Terminal 2 — Jalankan Frontend Vite (Port 5173):**
```bash
npm run dev
```

Akses aplikasi melalui browser di: **http://localhost:5173/**  
Cek kesehatan koneksi MySQL di: **http://localhost:3001/api/health**

---

## Status Progres PBL Tahap 2
- [x] Perancangan konsep 4 subsistem (TPS, OAS, KMS, MIS), ERD 19 entitas, dan Flowchart proses bisnis.
- [x] Desain UI/UX Prototype di Figma (`MSI-prototype` — 7 layar utama).
- [x] Implementasi database relasional `koperasi_mahasiswa` di XAMPP (19 tabel ERD + 3 tabel pendukung + 4 view MIS).
- [x] Implementasi Backend REST API (`Express` + `mysql2`) dengan transaksi SQL (`BEGIN / COMMIT / ROLLBACK`).
- [x] Implementasi 9 halaman antarmuka web yang terintegrasi penuh antar subsistem.
- [ ] Pengembangan lanjutan menuju Final Presentation: autentikasi login JWT per role, ekspor PDF terformat cetak resmi, dan pengujian UAT pengguna.
