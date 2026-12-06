# Naskah Video Presentasi Progres PBL Tahap 2
**Mata Kuliah:** Praktikum Manajemen Sistem Informasi (MSI)  
**Proyek:** KoperasiKu — Sistem Informasi Manajemen Terintegrasi Koperasi Mahasiswa  
**Target Durasi:** **6 Menit 10 Detik** *(memenuhi syarat panduan 5–7 menit)*

---

## Pembagian Peran & Alokasi Waktu

| Segmen | Durasi | Timestamp | Presenter | Fokus Utama |
|--------|--------|-----------|-----------|-------------|
| **a. Pembukaan** | 50 dtk | `00:00 – 00:50` | **Nadinda Shakila** (`24051130096`) | Judul, masalah nyata, tujuan 4 subsistem (TPS, OAS, KMS, MIS) |
| **b. Arsitektur Sistem** | 65 dtk | `00:50 – 01:55` | **Nadinda Shakila** | ERD 19 tabel, flowchart penjualan & simpan pinjam, aliran data terintegrasi |
| **c. Penjelasan Source Code** | 85 dtk | `01:55 – 03:20` | **Afriza Rizky Pratama** (`24051130089`) | Struktur folder di IDE, kode API + transaksi MySQL (`server/index.mjs`), state React (`KoperasiContext.tsx`), dan phpMyAdmin |
| **d. Demo Program** | 115 dtk | `03:20 – 05:15` | **Angga Baihaki Yudistira** (`24051130093`) | Simulasi *input–output* langsung di browser: Dashboard MIS → Kasir TPS → Stok & OAS → Pinjaman & KMS → Laporan SHU → verifikasi data masuk ke MySQL |
| **e. Refleksi & Rencana** | 55 dtk | `05:15 – 06:10` | **Afriza & Nadinda** | Capaian progres (>75%), kendala teknis, rencana menuju final presentation, penutup |

---

## Checklist Persiapan Sebelum Rekam (Wajib Dicek)
1. Nyalakan **Apache** & **MySQL** di XAMPP Control Panel.
2. Jalankan dua terminal di `d:\MSI KELOMPOK\koperasiku-web`:
   - Terminal 1: `npm run server` *(pastikan muncul `KoperasiKu API running at http://localhost:3001`)*
   - Terminal 2: `npm run dev` *(pastikan muncul `http://localhost:5173/`)*
3. Siapkan **4 tab / jendela** agar transisi mulus tanpa jeda lama:
   - **Tab 1:** Gambar [ERD SISTEM.drawio.png](./ERD%20SISTEM.drawio.png) & [penjualan hingga laporan.drawio.png](./penjualan%20hingga%20laporan.drawio.png) + [simpan pinjam.png](./simpan%20pinjam.png).
   - **Tab 2:** IDE (VS Code) membuka folder `koperasiku-web` dengan file `server/index.mjs` dan `src/context/KoperasiContext.tsx` siap dibuka.
   - **Tab 3:** Browser membuka **`http://localhost:5173/`** — pastikan di sidebar bawah tertulis **`MySQL: koperasi_mahasiswa`** (hijau) dan klik **`Reset Data Demo`** sebelum mulai merekam agar angka awal bersih!
   - **Tab 4:** Browser membuka **`http://localhost/phpmyadmin`** pada database `koperasi_mahasiswa` (siapkan tampilan *Designer* atau daftar tabel `penjualan` & `barang`).

---

## Naskah Lengkap Per Segmen

### a. Pembukaan (`00:00 – 00:50`) — Nadinda Shakila
> **[LAYAR: Halaman judul / Dashboard KoperasiKu di `http://localhost:5173/`]**

"Assalamu'alaikum warahmatullahi wabarakatuh. Halo semuanya, kami dari kelompok Praktikum Manajemen Sistem Informasi Prodi Teknologi Informasi UNY, beranggotakan saya **Nadinda Shakila**, bersama **Afriza Rizky Pratama** dan **Angga Baihaki Yudistira**.

Pada video progres PBL Tahap 2 ini, kami mempresentasikan **KoperasiKu**, yaitu **Sistem Administrasi Koperasi Mahasiswa Terintegrasi**.

Latar belakang proyek ini berangkat dari masalah nyata di koperasi mahasiswa: pencatatan transaksi masih terpisah di spreadsheet, stok sering tidak sinkron, laporan keuangan terlambat, tunggakan pinjaman sulit dipantau, dan pengetahuan operasional kerap hilang saat pergantian pengurus.

Karena itu, KoperasiKu dirancang mengintegrasikan **4 subsistem utama**:
1. **TPS** untuk transaksi rutin harian seperti kasir, stok, keanggotaan, simpanan, dan pinjaman;
2. **OAS** untuk otomatisasi dokumen administrasi, surat, TTD digital, dan jadwal RAT;
3. **KMS** untuk menyimpan SOP, data pemasok, FAQ, dan *lessons learned* lintas periode; serta
4. **MIS** untuk Dashboard Manajerial, Laporan Keuangan, dan perhitungan SHU bagi Ketua dan Bendahara."

---

### b. Arsitektur Sistem (`00:50 – 01:55`) — Nadinda Shakila
> **[LAYAR: Buka `ERD SISTEM.drawio.png` → lalu tunjukkan singkat `penjualan hingga laporan.drawio.png` dan `simpan pinjam.png`]**

"Sekarang kita masuk ke arsitektur sistem dan basis data yang sudah kami implementasikan.

Pertama, pada **ERD** ini, sistem kami memiliki **19 entitas inti** yang saling berelasi—mulai dari `pengguna`, `anggota`, `simpanan`, `pinjaman`, `angsuran`, `shu`, `pemasok`, `barang`, `pembelian`, `penjualan`, `mutasi_stok`, `kas`, hingga `dokumen`, `pengetahuan`, dan `log_aktivitas`. Seluruh 19 tabel beserta **4 SQL View MIS**—yaitu `v_omzet_bulanan`, `v_saldo_simpanan`, `v_stok_menipis`, dan `v_tunggakan`—sudah kami bangun di MariaDB XAMPP pada database `koperasi_mahasiswa`.

Kedua, pada **flowchart proses bisnis** penjualan hingga laporan serta simpan pinjam, kami menerapkan **5 aliran integrasi data**:
- **TPS ke MIS:** setiap transaksi kasir, simpanan, atau angsuran otomatis memperbarui omzet, stok, dan laporan keuangan;
- **TPS ke OAS:** transaksi otomatis menerbitkan nota penjualan, kartu anggota, bukti setor, dan kontrak pinjaman;
- **OAS ke KMS:** dokumen final dapat diarsipkan menjadi basis pengetahuan;
- **MIS ke KMS:** kasus tunggakan pinjaman dicatat sebagai *lessons learned*; dan
- **KMS ke MIS:** pengetahuan historis dipakai pengurus untuk menentukan kebijakan stok dan kredit.

Selanjutnya, penjelasan struktur kode dan integrasi database akan disampaikan oleh Afriza."

---

### c. Penjelasan Source Code (`01:55 – 03:20`) — Afriza Rizky Pratama
> **[LAYAR: Pindah ke IDE (VS Code), tampilkan File Explorer `koperasiku-web`]**

"Terima kasih Nadinda. Saya Afriza akan menjelaskan struktur *source code* dan integrasi database pada proyek `koperasiku-web`.

Aplikasi ini menggunakan arsitektur terpisah antara **Frontend** (`React + TypeScript + Vite`), **Backend REST API** (`Express.js + mysql2`), dan **Database MySQL XAMPP**.

Di *File Explorer*, strukturnya terbagi rapi secara modular:
- Folder `database/` menyimpan skrip SQL `koperasi_mahasiswa_full.sql` dan `seed_koperasi_mahasiswa.sql`.
- Folder `server/` berisi `index.mjs` sebagai *API controller* yang menangani seluruh operasi CRUD dan query SQL.
- Folder `src/` terbagi menjadi `types/` untuk definisi model data ERD, `context/KoperasiContext.tsx` sebagai pengelola state terintegrasi dan pemanggil API, `components/Sidebar.tsx`, serta `pages/` yang berisi 9 halaman modul sesuai prototype Figma.

> **[LAYAR: Buka `server/index.mjs` sekitar baris `147` (`GET /api/bootstrap`) lalu scroll ke baris `658` (`POST /api/penjualan`)]**

Mari kita lihat dua potongan kode inti di `server/index.mjs`:
1. Pertama, endpoint `GET /api/bootstrap` di baris 147. Endpoint ini membaca seluruh tabel ERD dan **SQL View** seperti `v_saldo_simpanan` dan `v_tunggakan` secara paralel menggunakan `Promise.all` dari `mysql2/promise`, sehingga dashboard dan semua halaman langsung sinkron dengan kondisi database.
2. Kedua, endpoint `POST /api/penjualan` di baris 658. Di sini kami menggunakan **transaksi SQL (`beginTransaction`, `commit`, `rollback`)** agar data tetap konsisten. Dalam satu kali checkout kasir, backend otomatis melakukan 6 proses sekaligus: memasukkan header `penjualan`, menyimpan `detail_penjualan`, mengurangi `barang.stok`, mencatat `mutasi_stok`, mencatat arus masuk ke tabel `kas`, menerbitkan Nota otomatis ke tabel `dokumen` (OAS), serta menulis jejak audit ke `log_aktivitas`.

> **[LAYAR: Buka sekilas `src/context/KoperasiContext.tsx` (baris `205–230`) & `vite.config.ts`]**

Di sisi frontend, `vite.config.ts` mem-proxy jalur `/api` ke port `3001`, dan `KoperasiContext.tsx` memanggil fungsi `postApi` lalu `refreshFromDb()` agar perubahan di MySQL langsung tampil di UI tanpa perlu *reload* halaman.

Untuk melihat bagaimana sistem ini bekerja secara langsung, silakan dilanjutkan oleh Angga untuk demo program."

---

### d. Demo Program (`03:20 – 05:15`) — Angga Baihaki Yudistira
> **[LAYAR: Pindah ke Browser `http://localhost:5173/` pada halaman Dashboard Manajerial]**

"Terima kasih Afriza. Saya Angga akan mendemonstrasikan aplikasi **KoperasiKu** yang sudah terhubung langsung ke MySQL XAMPP—bisa dilihat dari indikator hijau **`MySQL: koperasi_mahasiswa`** di sidebar kiri.

1. **Dashboard Manajerial (MIS):**
   Di halaman utama ini tampil peringatan operasional stok menipis & tunggakan, **6 KPI utama**—Omzet Bulan Ini **Rp 24.850.000**, Laba Bersih **Rp 5.420.000**, Total Simpanan **Rp 148.750.000**—beserta grafik tren penjualan 12 bulan, kontribusi kategori, komposisi simpanan, top 5 barang terlaris, dan daftar tunggakan.

2. **Simulasi Input–Output Kasir / Penjualan (TPS → OAS → MIS):**
   > **[AKSI: Klik menu `Penjualan` di sidebar → tunjukkan katalog, pilihan anggota `Dimas Pratama (Diskon 5%)`, keranjang berisi 4 item (Total Rp 106.875) → klik `Bayar dan Cetak Nota` → tampil modal Nota → klik `Selesai`]**

   Sekarang kita uji alur transaksi nyata di menu **Penjualan**. Karena pembelinya anggota aktif atas nama Dimas Pratama, sistem otomatis memberi **diskon 5%**. Kita pilih metode Tunai dan klik **Bayar dan Cetak Nota**. Struk nota langsung tampil dan transaksi tersimpan ke MySQL!

3. **Bukti Integrasi Otomatis (Stok, Dokumen OAS, Dashboard MIS, & phpMyAdmin):**
   > **[AKSI: Klik menu `Dokumen` → tunjukkan Nota `#KOP-20261124-018` berlabel `TPS → OAS` di baris paling atas → klik menu `Dashboard` → tunjukkan Omzet Bulan Ini naik menjadi `Rp 24.956.875` → klik cepat Tab 4 phpMyAdmin tabel `penjualan` lalu Refresh untuk membuktikan baris baru benar-benar masuk ke MySQL!]**

   Lihat hasilnya:
   - Di menu **Dokumen (OAS)**, Nota `#KOP-20261124-018` otomatis terarsip dengan label **`TPS → OAS`**. Di sini pengurus juga bisa membuat surat dari template otomatis, melakukan TTD digital, dan mengarsipkan dokumen ke KMS.
   - Di **Dashboard**, Omzet Bulan Ini langsung naik dari Rp 24.850.000 menjadi **Rp 24.956.875**, dan stok barang ikut berkurang otomatis.
   - Dan saat kita cek di **phpMyAdmin** tabel `penjualan`, transaksi baru tersebut benar-benar tercatat permanen di database MySQL XAMPP.

4. **Ringkasan Modul Lain yang Sudah Berjalan:**
   > **[AKSI: Klik cepat berurutan 5–8 detik per menu: `Anggota` (tunjukkan validasi NIM/email & Live Preview Kartu Anggota) → `Simpanan` (4 kartu saldo & riwayat) → `Pinjaman` (4 syarat kelayakan & tabel simulasi amortisasi) → `Pengetahuan` (KMS SOP, Lessons Learned & Forum Pengurus) → `Laporan` (klik tab `Laba Rugi` & `Rekap SHU`)]**

   Selain itu, seluruh modul lain juga sudah berjalan: **Pendaftaran Anggota** dengan validasi *inline* dan *live preview* kartu digital; **Transaksi Simpanan** dengan mutasi real-time; **Pengajuan Pinjaman** dengan pengecekan 4 syarat kelayakan serta simulasi angsuran otomatis; **Basis Pengetahuan (KMS)** berisi SOP, *lessons learned*, dan forum pengurus; hingga **Laporan Keuangan** yang menyediakan Laba Rugi, Neraca, Arus Kas, dan simulasi **Rekap SHU** per anggota.

Demikian demo program kami, selanjutnya refleksi dan rencana pengembangan akan ditutup oleh Nadinda."

---

### e. Refleksi & Rencana Lanjutan (`05:15 – 06:10`) — Nadinda Shakila
> **[LAYAR: Kembali ke Dashboard atau buka modal `Aliran Data & Log` di sidebar]**

"Sebagai refleksi progres PBL Tahap 2:
- **Progres yang dicapai:** Saat ini pengembangan sistem sudah melampaui target minimal 50%—sekitar **80% fungsionalitas inti** telah berjalan stabil, mencakup 9 halaman antarmuka sesuai prototype Figma, 19 tabel ERD + 4 view MIS di MySQL XAMPP, serta integrasi penuh transaksi antar subsistem TPS, OAS, KMS, dan MIS.
- **Kendala teknis yang kami hadapi:**
  1. Penyesuaian tipe data & constraint ketat pada MariaDB—seperti validasi kolom `JSON` pada tabel `log_aktivitas` dan nilai `ENUM` status transaksi—yang berhasil kami selesaikan lewat validasi skema dan transaksi SQL ACID di backend.
  2. Menjaga sinkronisasi angka agregat MIS dengan transaksi *real-time* agar perubahan di satu modul langsung tercermin di modul lainnya.
- **Rencana menuju Final Presentation:**
  1. Menambahkan sistem autentikasi login berbasis peran (*Role-Based Access Control* / JWT) sesuai 7 peran stakeholder.
  2. Menyempurnakan ekspor laporan PDF resmi siap cetak untuk kebutuhan RAT serta unggah file lampiran dokumen fisik.
  3. Melakukan pengujian stabilitas & *User Acceptance Testing* (UAT) bersama simulasi pengguna koperasi.

Sekian presentasi progres PBL Tahap 2 dari kelompok kami. Seluruh pembaruan kode telah kami unggah ke repositori GitHub. Terima kasih, wassalamu'alaikum warahmatullahi wabarakatuh."
