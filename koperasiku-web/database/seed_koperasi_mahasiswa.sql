-- ============================================================================
-- KoperasiKu — Database Sistem Administrasi Koperasi Mahasiswa (XAMPP MariaDB)
-- Database: koperasi_mahasiswa
-- Mencakup 19 tabel ERD utama + 4 View MIS + tabel pendukung OAS/KMS
-- ============================================================================

CREATE DATABASE IF NOT EXISTS `koperasi_mahasiswa`
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE `koperasi_mahasiswa`;

-- Tabel pendukung tambahan untuk jadwal rapat OAS & forum diskusi KMS
CREATE TABLE IF NOT EXISTS `jadwal_rapat` (
  `id_rapat` INT(11) NOT NULL AUTO_INCREMENT,
  `judul` VARCHAR(200) NOT NULL,
  `tanggal` VARCHAR(40) NOT NULL,
  `waktu` VARCHAR(60) NOT NULL,
  `lokasi` VARCHAR(150) NOT NULL,
  `peserta` VARCHAR(150) NOT NULL,
  `tipe` ENUM('Rapat Pengurus','RAT','Pengingat Jatuh Tempo') NOT NULL DEFAULT 'Rapat Pengurus',
  PRIMARY KEY (`id_rapat`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `diskusi_kms` (
  `id_diskusi` INT(11) NOT NULL AUTO_INCREMENT,
  `pertanyaan` TEXT NOT NULL,
  `id_penanya` INT(11) NOT NULL,
  `tanggal` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id_diskusi`),
  CONSTRAINT `fk_diskusi_penanya` FOREIGN KEY (`id_penanya`) REFERENCES `pengguna`(`id_pengguna`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `jawaban_diskusi_kms` (
  `id_jawaban` INT(11) NOT NULL AUTO_INCREMENT,
  `id_diskusi` INT(11) NOT NULL,
  `id_penjawab` INT(11) NOT NULL,
  `isi` TEXT NOT NULL,
  `tanggal` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id_jawaban`),
  CONSTRAINT `fk_jawaban_diskusi` FOREIGN KEY (`id_diskusi`) REFERENCES `diskusi_kms`(`id_diskusi`) ON DELETE CASCADE,
  CONSTRAINT `fk_jawaban_penjawab` FOREIGN KEY (`id_penjawab`) REFERENCES `pengguna`(`id_pengguna`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Bersihkan data lama agar seed bersifat idempoten
SET FOREIGN_KEY_CHECKS = 0;
TRUNCATE TABLE `jawaban_diskusi_kms`;
TRUNCATE TABLE `diskusi_kms`;
TRUNCATE TABLE `jadwal_rapat`;
TRUNCATE TABLE `log_aktivitas`;
TRUNCATE TABLE `pengetahuan`;
TRUNCATE TABLE `dokumen`;
TRUNCATE TABLE `kas`;
TRUNCATE TABLE `detail_penjualan`;
TRUNCATE TABLE `penjualan`;
TRUNCATE TABLE `mutasi_stok`;
TRUNCATE TABLE `detail_pembelian`;
TRUNCATE TABLE `pembelian`;
TRUNCATE TABLE `barang`;
TRUNCATE TABLE `kategori_barang`;
TRUNCATE TABLE `pemasok`;
TRUNCATE TABLE `shu`;
TRUNCATE TABLE `angsuran`;
TRUNCATE TABLE `pinjaman`;
TRUNCATE TABLE `simpanan`;
TRUNCATE TABLE `jenis_simpanan`;
TRUNCATE TABLE `anggota`;
TRUNCATE TABLE `pengguna`;
SET FOREIGN_KEY_CHECKS = 1;

-- 1. PENGGUNA (Stakeholder kepengurusan koperasi)
INSERT INTO `pengguna` (`id_pengguna`, `username`, `password_hash`, `nama`, `role`, `status`, `created_at`) VALUES
(1, 'budi.ketua', '$2b$10$demoHashKetuaKoperasiKu2026', 'Budi Santoso', 'ketua', 'aktif', '2026-01-10 08:00:00'),
(2, 'budi.bendahara', '$2b$10$demoHashBendaharaKoperasiKu2026', 'Budi Santoso', 'bendahara', 'aktif', '2026-01-10 08:05:00'),
(3, 'siti.kasir', '$2b$10$demoHashKasirKoperasiKu2026', 'Siti Rahmawati', 'kasir', 'aktif', '2026-01-10 08:10:00'),
(4, 'dimas.gudang', '$2b$10$demoHashGudangKoperasiKu2026', 'Dimas Pratama', 'gudang', 'aktif', '2026-01-10 08:15:00'),
(5, 'rina.kredit', '$2b$10$demoHashKreditKoperasiKu2026', 'Rina Wijayanti', 'simpan_pinjam', 'aktif', '2026-01-10 08:20:00'),
(6, 'nadinda.sek', '$2b$10$demoHashSekretarisKoperasiKu2026', 'Nadinda Shakila', 'sekretaris', 'aktif', '2026-01-10 08:25:00'),
(7, 'afriza.admin', '$2b$10$demoHashAdminKoperasiKu2026', 'Afriza Rizky Pratama', 'admin', 'aktif', '2026-01-10 08:30:00');

-- 2. JENIS_SIMPANAN
INSERT INTO `jenis_simpanan` (`id_jenis`, `nama_jenis`) VALUES
(1, 'pokok'),
(2, 'wajib'),
(3, 'sukarela');

-- 3. ANGGOTA
INSERT INTO `anggota` (`id_anggota`, `no_anggota`, `nim`, `nama`, `prodi`, `angkatan`, `no_hp`, `email`, `alamat`, `tgl_daftar`, `status`) VALUES
(1, 'KOP-2025-0089', '220411089', 'Dimas Pratama', 'Teknik Informatika', 2022, '0812-3409-1189', 'dimas.pratama@mahasiswa.ac.id', 'Jl. Colombo No. 12, Karangmalang, Yogyakarta', '2025-10-10', 'aktif'),
(2, 'KOP-2025-0114', '220411114', 'Rizky Maulana', 'Manajemen', 2022, '0813-2201-9914', 'rizky.maulana@mahasiswa.ac.id', 'Jl. Kaliurang Km 6, Sleman, Yogyakarta', '2025-02-15', 'aktif'),
(3, 'KOP-2024-0063', '210411063', 'Fajar Nugroho', 'Akuntansi', 2021, '0856-4110-7763', 'fajar.nugroho@mahasiswa.ac.id', 'Jl. Gejayan Gg. Guru No. 8, Depok, Sleman', '2024-09-01', 'aktif'),
(4, 'KOP-2025-0219', '230411019', 'Dewi Lestari', 'Sistem Informasi', 2023, '0821-8890-3319', 'dewi.lestari@mahasiswa.ac.id', 'Jl. Pogung Baru Blok C4, Sleman, Yogyakarta', '2025-04-12', 'aktif'),
(5, 'KOP-2025-0288', '24051130089', 'Afriza Rizky Pratama', 'Teknik Informatika', 2024, '0812-9008-1189', 'afriza.rizky@mahasiswa.ac.id', 'Karangmalang Blok B No. 11, Yogyakarta', '2025-08-20', 'aktif'),
(6, 'KOP-2025-0293', '24051130093', 'Angga Baihaki Yudistira', 'Teknik Informatika', 2024, '0813-4590-2293', 'angga.baihaki@mahasiswa.ac.id', 'Jl. Moses Gatotkaca No. 24, Sleman, Yogyakarta', '2025-08-22', 'aktif'),
(7, 'KOP-2025-0296', '24051130096', 'Nadinda Shakila', 'Ilmu Komunikasi', 2024, '0819-7721-0096', 'nadinda.shakila@mahasiswa.ac.id', 'Jl. Seturan Raya No. 17, Depok, Sleman', '2025-08-25', 'aktif');

-- 4. SIMPANAN (Saldo Dimas tepat: Pokok 100rb, Wajib 325rb, Sukarela 425rb = Total 850rb)
INSERT INTO `simpanan` (`id_simpanan`, `no_bukti`, `id_anggota`, `id_jenis`, `tipe`, `nominal`, `tanggal`, `id_pengguna`, `keterangan`, `status`) VALUES
(1,  'SMP-20251010-001', 1, 1, 'setor', 100000.00, '2025-10-10 09:00:00', 2, 'Simpanan pokok saat pendaftaran', 'sah'),
(2,  'SMP-20260601-002', 1, 2, 'setor', 200000.00, '2026-06-01 09:30:00', 2, 'Akumulasi simpanan wajib 8 bulan (Okt 2025–Jun 2026)', 'sah'),
(3,  'SMP-20260615-003', 1, 3, 'setor', 300000.00, '2026-06-15 10:15:00', 2, 'Setoran awal simpanan sukarela', 'sah'),
(4,  'SMP-20260705-004', 1, 2, 'setor',  25000.00, '2026-07-05 10:00:00', 2, 'Simpanan wajib Jul 2026', 'sah'),
(5,  'SMP-20260715-005', 1, 3, 'tarik',  50000.00, '2026-07-15 11:20:00', 3, 'Penarikan dana ujian', 'sah'),
(6,  'SMP-20260803-006', 1, 2, 'setor',  25000.00, '2026-08-03 09:45:00', 2, 'Simpanan wajib Agu 2026', 'sah'),
(7,  'SMP-20260812-007', 1, 3, 'setor',  50000.00, '2026-08-12 13:10:00', 5, 'Setoran sukarela', 'sah'),
(8,  'SMP-20260906-008', 1, 2, 'setor',  25000.00, '2026-09-06 09:05:00', 3, 'Simpanan wajib Sep 2026', 'sah'),
(9,  'SMP-20260918-009', 1, 3, 'setor', 150000.00, '2026-09-18 14:00:00', 2, 'Tabungan sukarela', 'sah'),
(10, 'SMP-20261004-010', 1, 2, 'setor',  25000.00, '2026-10-04 10:30:00', 5, 'Simpanan wajib Okt 2026', 'sah'),
(11, 'SMP-20261022-011', 1, 3, 'tarik', 100000.00, '2026-10-22 15:10:00', 2, 'Penarikan keperluan praktikum', 'sah'),
(12, 'SMP-20261105-012', 1, 2, 'setor',  25000.00, '2026-11-05 09:20:00', 3, 'Simpanan wajib bulanan', 'sah'),
(13, 'SMP-20261120-013', 1, 3, 'setor',  75000.00, '2026-11-20 11:45:00', 2, 'Setoran simpanan sukarela', 'sah'),
-- Simpanan anggota lain
(14, 'SMP-20250215-014', 2, 1, 'setor', 100000.00, '2025-02-15 09:00:00', 2, 'Simpanan pokok', 'sah'),
(15, 'SMP-20261101-015', 2, 2, 'setor', 525000.00, '2026-11-01 09:00:00', 2, 'Akumulasi simpanan wajib 21 bulan', 'sah'),
(16, 'SMP-20261101-016', 2, 3, 'setor', 275000.00, '2026-11-01 09:05:00', 2, 'Saldo simpanan sukarela', 'sah'),
(17, 'SMP-20240901-017', 3, 1, 'setor', 100000.00, '2024-09-01 09:00:00', 2, 'Simpanan pokok', 'sah'),
(18, 'SMP-20261102-018', 3, 2, 'setor', 650000.00, '2026-11-02 09:00:00', 2, 'Akumulasi simpanan wajib 26 bulan', 'sah'),
(19, 'SMP-20261102-019', 3, 3, 'setor', 310000.00, '2026-11-02 09:05:00', 2, 'Saldo simpanan sukarela', 'sah'),
(20, 'SMP-20250412-020', 4, 1, 'setor', 100000.00, '2025-04-12 09:00:00', 2, 'Simpanan pokok', 'sah'),
(21, 'SMP-20261103-021', 4, 2, 'setor', 475000.00, '2026-11-03 09:00:00', 2, 'Akumulasi simpanan wajib 19 bulan', 'sah'),
(22, 'SMP-20261103-022', 4, 3, 'setor', 450000.00, '2026-11-03 09:05:00', 2, 'Saldo simpanan sukarela', 'sah'),
(23, 'SMP-20250820-023', 5, 1, 'setor', 150000.00, '2025-08-20 09:00:00', 2, 'Simpanan pokok', 'sah'),
(24, 'SMP-20261104-024', 5, 2, 'setor', 375000.00, '2026-11-04 09:00:00', 2, 'Akumulasi simpanan wajib 15 bulan', 'sah'),
(25, 'SMP-20261104-025', 5, 3, 'setor', 620000.00, '2026-11-04 09:05:00', 2, 'Saldo simpanan sukarela', 'sah'),
(26, 'SMP-20250822-026', 6, 1, 'setor', 100000.00, '2025-08-22 09:00:00', 2, 'Simpanan pokok', 'sah'),
(27, 'SMP-20261105-027', 6, 2, 'setor', 375000.00, '2026-11-05 09:00:00', 2, 'Akumulasi simpanan wajib 15 bulan', 'sah'),
(28, 'SMP-20261105-028', 6, 3, 'setor', 510000.00, '2026-11-05 09:05:00', 2, 'Saldo simpanan sukarela', 'sah'),
(29, 'SMP-20250825-029', 7, 1, 'setor', 100000.00, '2025-08-25 09:00:00', 2, 'Simpanan pokok', 'sah'),
(30, 'SMP-20261106-030', 7, 2, 'setor', 375000.00, '2026-11-06 09:00:00', 2, 'Akumulasi simpanan wajib 15 bulan', 'sah'),
(31, 'SMP-20261106-031', 7, 3, 'setor', 740000.00, '2026-11-06 09:05:00', 2, 'Saldo simpanan sukarela', 'sah');

-- 5. PINJAMAN
INSERT INTO `pinjaman` (`id_pinjaman`, `no_pinjaman`, `id_anggota`, `jumlah_pokok`, `tenor_bulan`, `margin_persen`, `total_kembali`, `tujuan`, `tgl_pengajuan`, `tgl_cair`, `status`, `id_staf`, `id_penyetuju`, `catatan`) VALUES
(1, '#PIN-2026-084', 1, 1500000.00, 6, 1.50, 1635000.00, 'Biaya penelitian lapangan dan pencetakan naskah tugas akhir semester ganjil.', '2026-11-24', NULL, 'diverifikasi', 5, NULL, 'KTM_dan_Surat_Keterangan_Aktif.pdf'),
(2, '#PIN-2026-071', 2, 4500000.00, 6, 1.50, 5100000.00, 'Modal usaha kewirausahaan mahasiswa (PMW)', '2026-07-05', '2026-07-10', 'berjalan', 5, 1, 'Berkas_Pinjaman_Rizky.pdf'),
(3, '#PIN-2026-076', 3, 3600000.00, 6, 1.50, 4320000.00, 'Pembayaran sertifikasi brevet pajak mahasiswa', '2026-09-02', '2026-09-08', 'berjalan', 5, 1, 'Berkas_Pinjaman_Fajar.pdf'),
(4, '#PIN-2026-065', 4, 2900000.00, 6, 1.50, 3480000.00, 'Upgrade perangkat laptop untuk tugas kuliah', '2026-06-14', '2026-06-19', 'berjalan', 5, 1, 'Berkas_Pinjaman_Dewi.pdf');

-- 6. ANGSURAN (Tanggal jatuh tempo tunggakan menghasilkan 14, 9, dan 5 hari terlambat di v_tunggakan!)
INSERT INTO `angsuran` (`id_angsuran`, `id_pinjaman`, `angsuran_ke`, `tgl_jatuh_tempo`, `jumlah_tagihan`, `tgl_bayar`, `jumlah_bayar`, `status`, `id_pengguna`) VALUES
-- Pinjaman 1 (Dimas - belum cair, simulasi 6 bulan)
(1, 1, 1, '2026-12-10', 272500.00, NULL, 0.00, 'belum', NULL),
(2, 1, 2, '2027-01-10', 272500.00, NULL, 0.00, 'belum', NULL),
(3, 1, 3, '2027-02-10', 272500.00, NULL, 0.00, 'belum', NULL),
(4, 1, 4, '2027-03-10', 272500.00, NULL, 0.00, 'belum', NULL),
(5, 1, 5, '2027-04-10', 272500.00, NULL, 0.00, 'belum', NULL),
(6, 1, 6, '2027-05-10', 272500.00, NULL, 0.00, 'belum', NULL),
-- Pinjaman 2 (Rizky - angsuran ke-4 menunggak 14 hari)
(7,  2, 1, '2026-08-21', 850000.00, '2026-08-20', 850000.00, 'lunas', 5),
(8,  2, 2, '2026-09-21', 850000.00, '2026-09-21', 850000.00, 'lunas', 5),
(9,  2, 3, '2026-10-21', 850000.00, '2026-10-20', 850000.00, 'lunas', 5),
(10, 2, 4, '2026-11-21', 850000.00, NULL, 0.00, 'terlambat', NULL),
(11, 2, 5, '2026-12-21', 850000.00, NULL, 0.00, 'belum', NULL),
(12, 2, 6, '2027-01-21', 850000.00, NULL, 0.00, 'belum', NULL),
-- Pinjaman 3 (Fajar - angsuran ke-2 menunggak 9 hari)
(13, 3, 1, '2026-10-26', 720000.00, '2026-10-25', 720000.00, 'lunas', 5),
(14, 3, 2, '2026-11-26', 720000.00, NULL, 0.00, 'terlambat', NULL),
(15, 3, 3, '2026-12-26', 720000.00, NULL, 0.00, 'belum', NULL),
-- Pinjaman 4 (Dewi - angsuran ke-5 menunggak 5 hari)
(16, 4, 1, '2026-07-30', 580000.00, '2026-07-29', 580000.00, 'lunas', 5),
(17, 4, 2, '2026-08-30', 580000.00, '2026-08-30', 580000.00, 'lunas', 5),
(18, 4, 3, '2026-09-30', 580000.00, '2026-09-29', 580000.00, 'lunas', 5),
(19, 4, 4, '2026-10-30', 580000.00, '2026-10-30', 580000.00, 'lunas', 5),
(20, 4, 5, '2026-11-30', 580000.00, NULL, 0.00, 'terlambat', NULL),
(21, 4, 6, '2026-12-30', 580000.00, NULL, 0.00, 'belum', NULL);

-- 7. SHU (Estimasi pembagian tahun buku 2026)
INSERT INTO `shu` (`id_shu`, `tahun`, `id_anggota`, `jasa_simpanan`, `jasa_transaksi`, `total_shu`) VALUES
(1, 2026, 1, 368400.00, 412500.00, 780900.00),
(2, 2026, 2, 390100.00, 276500.00, 666600.00),
(3, 2026, 3, 459400.00, 218500.00, 677900.00),
(4, 2026, 4, 444200.00, 347800.00, 792000.00),
(5, 2026, 5, 496200.00, 521800.00, 1018000.00),
(6, 2026, 6, 426900.00, 428100.00, 855000.00),
(7, 2026, 7, 526500.00, 486100.00, 1012600.00);

-- 8. PEMASOK
INSERT INTO `pemasok` (`id_pemasok`, `nama_pemasok`, `kontak`, `alamat`, `catatan`) VALUES
(1, 'CV Mitra Stationery Jogja', '0274-512889', 'Jl. Solo Km 7, Sleman, DIY', 'Alat Tulis | Lead time 2 hari | Ketepatan 97% | Sangat Kompetitif'),
(2, 'Konveksi Kampus Sejahtera', '0812-2771-4400', 'Jl. Imogiri Barat, Bantul, DIY', 'Atribut Kampus | Lead time 5 hari | Ketepatan 92% | Kompetitif'),
(3, 'Sentra UMKM Minuman & Roti Sleman', '0857-4321-8890', 'Jl. Magelang Km 8, Sleman, DIY', 'Minuman & Camilan | Lead time 1 hari | Ketepatan 98% | Sangat Kompetitif'),
(4, 'PT Nusantara Digital Aksesoris', '0274-884120', 'Jl. Gejayan No. 45, Yogyakarta', 'Elektronik | Lead time 3 hari | Ketepatan 95% | Standar');

-- 9. KATEGORI_BARANG
INSERT INTO `kategori_barang` (`id_kategori`, `nama_kategori`) VALUES
(1, 'Alat Tulis'),
(2, 'Minuman & Camilan'),
(3, 'Atribut Kampus'),
(4, 'Elektronik');

-- 10. BARANG (10 barang utama sesuai Figma Kasir & Stok)
INSERT INTO `barang` (`id_barang`, `kode_barang`, `nama_barang`, `id_kategori`, `satuan`, `harga_beli`, `harga_jual`, `stok`, `stok_minimum`, `status`) VALUES
(1,  'BRG-001', 'Buku Tulis Campus 58 Lbr',      1, 'pcs',   4800.00,  6500.00,  48, 20, 'aktif'),
(2,  'BRG-002', 'Pulpen Gel Hitam 0.5mm',        1, 'pcs',   2400.00,  3500.00, 120, 30, 'aktif'),
(3,  'BRG-003', 'Kaos Almamater Kampus (L)',     3, 'pcs',  68000.00, 85000.00,   9, 15, 'aktif'),
(4,  'BRG-004', 'Air Mineral 600 ml',            2, 'botol', 2800.00,  4000.00,  64, 24, 'aktif'),
(5,  'BRG-005', 'Kopi Susu Dingin 250 ml',       2, 'botol', 9000.00, 12000.00,   6, 12, 'aktif'),
(6,  'BRG-006', 'Kertas HVS A4 80gr (Rim)',      1, 'rim',  42000.00, 52000.00,   0, 10, 'aktif'),
(7,  'BRG-007', 'Flashdisk 32 GB USB 3.0',       4, 'pcs',  58000.00, 75000.00,  14,  5, 'aktif'),
(8,  'BRG-008', 'Totebag Koperasi Mahasiswa',    3, 'pcs',  25000.00, 35000.00,  22, 10, 'aktif'),
(9,  'BRG-009', 'Map Plastik Kancing F4',        1, 'pcs',   3200.00,  5000.00,  35, 15, 'aktif'),
(10, 'BRG-010', 'Roti Cokelat Kampus 70g',       2, 'pcs',   5500.00,  7500.00,  18, 10, 'aktif');

-- 11. PEMBELIAN & DETAIL_PEMBELIAN
INSERT INTO `pembelian` (`id_pembelian`, `no_faktur`, `tanggal`, `id_pemasok`, `id_pengguna`, `total`, `status`) VALUES
(1, 'PO-20261120-041', '2026-11-20', 1, 4, 480000.00, 'diterima'),
(2, 'PO-20261123-042', '2026-11-23', 3, 4, 216000.00, 'dipesan');

INSERT INTO `detail_pembelian` (`id_detail`, `id_pembelian`, `id_barang`, `qty`, `harga_beli`, `subtotal`) VALUES
(1, 1, 1, 100, 4800.00, 480000.00),
(2, 2, 5,  24, 9000.00, 216000.00);

-- 12. PENJUALAN & DETAIL_PENJUALAN
INSERT INTO `penjualan` (`id_penjualan`, `no_nota`, `tanggal`, `id_anggota`, `id_pengguna`, `subtotal`, `diskon`, `total`, `metode_bayar`, `status`, `alasan_batal`) VALUES
(1, '#KOP-20261124-017', '2026-11-24 10:15:00', 5, 3, 82000.00, 4100.00, 77900.00, 'qris', 'selesai', NULL);

INSERT INTO `detail_penjualan` (`id_detail`, `id_penjualan`, `id_barang`, `qty`, `harga_satuan`, `subtotal`) VALUES
(1, 1, 7, 1, 75000.00, 75000.00),
(2, 1, 2, 2,  3500.00,  7000.00);

-- 13. MUTASI_STOK
INSERT INTO `mutasi_stok` (`id_mutasi`, `id_barang`, `jenis`, `qty`, `stok_sesudah`, `ref_tipe`, `ref_id`, `tanggal`, `id_pengguna`, `keterangan`) VALUES
(1, 1, 'masuk',  100, 48, 'pembelian', 1, '2026-11-20 11:00:00', 4, 'PO-20261120-041'),
(2, 6, 'keluar',  12,  0, 'penjualan', 1, '2026-11-23 15:20:00', 3, '#KOP-20261123-015'),
(3, 7, 'keluar',   1, 14, 'penjualan', 1, '2026-11-24 10:15:00', 3, '#KOP-20261124-017');

-- 14. KAS
INSERT INTO `kas` (`id_kas`, `tanggal`, `jenis`, `kategori`, `nominal`, `keterangan`, `ref_tipe`, `ref_id`, `id_pengguna`) VALUES
(1, '2026-11-20 11:00:00', 'keluar', 'pembelian', 480000.00, 'Pembelian stok Buku Tulis (PO-20261120-041)', 'pembelian', 1, 2),
(2, '2026-11-20 11:45:00', 'masuk',  'simpanan',   75000.00, 'Setoran simpanan sukarela Dimas Pratama', 'simpanan', 13, 2),
(3, '2026-11-24 10:15:00', 'masuk',  'penjualan',  77900.00, 'Penjualan toko #KOP-20261124-017 (QRIS)', 'penjualan', 1, 3);

-- 15. DOKUMEN (OAS)
INSERT INTO `dokumen` (`id_dokumen`, `jenis`, `nomor`, `judul`, `tanggal`, `file_path`, `ref_tipe`, `ref_id`, `id_pengguna`, `status`) VALUES
(1, 'sop',          'ORG/AD-ART/2026/001', 'Anggaran Dasar & Anggaran Rumah Tangga (AD/ART) Koperasi Mahasiswa 2026', '2026-01-12', '/arsip/ad-art-2026.pdf', 'manual', NULL, 6, 'arsip'),
(2, 'lainnya',      'ORG/SK/2026/004',     'SK Pengurus & Struktur Kepengurusan Periode 2026/2027',                   '2026-02-02', '/arsip/sk-pengurus-2026.pdf', 'manual', NULL, 1, 'arsip'),
(3, 'notulen',      'RAT/NOTULEN/2026/011','Notulen Rapat Evaluasi Persiapan RAT & Realisasi Anggaran Q4 2026',       '2026-11-18', '/arsip/notulen-rat-q4.pdf', 'manual', NULL, 6, 'draft'),
(4, 'surat_keluar', 'SURAT/KS/2026/019',   'Surat Kerja Sama Pasokan ATK — CV Mitra Stationery Jogja',                '2026-11-10', '/arsip/ks-mitra-stationery.pdf', 'pemasok', 1, 4, 'draft'),
(5, 'lainnya',      '#KOP-20261124-017',   'Nota Penjualan Toko — Afriza Rizky Pratama (Rp 77.900)',                  '2026-11-24', '/arsip/nota-017.pdf', 'penjualan', 1, 3, 'disetujui'),
(6, 'laporan',      'LAP/KEU/2026/11',     'Laporan Pertanggungjawaban Keuangan Bulanan (November 2026)',             '2026-11-24', '/arsip/lpj-nov-2026.pdf', 'laporan', NULL, 2, 'disetujui');

-- 16. PENGETAHUAN (KMS)
INSERT INTO `pengetahuan` (`id_pengetahuan`, `judul`, `kategori`, `isi`, `tag`, `id_dokumen`, `id_penulis`, `tgl_dibuat`, `tgl_diperbarui`) VALUES
(1, 'SOP Alur Pengajuan, Verifikasi, dan Pencairan Pinjaman Mahasiswa', 'sop',
    '1. Anggota mengisi formulir dan melampirkan KTM aktif.\n2. Staf Simpan Pinjam memverifikasi 4 syarat: lama keanggotaan >= 6 bulan, saldo simpanan >= 20% plafon, tidak ada tunggakan aktif, dan surat persetujuan penjamin bila plafon > Rp 1.000.000.\n3. Ketua & Bendahara menyetujui pengajuan sehingga sistem OAS menerbitkan kontrak otomatis.\n4. Setelah ditandatangani, dana dicairkan dan jadwal angsuran otomatis masuk ke TPS & pengingat OAS.',
    'SOP,Pinjaman,Verifikasi,Kredit', 1, 5, '2026-02-14 10:00:00', NULL),
(2, 'Lessons Learned: Penyebab Tunggakan Pinjaman Akhir Semester & Mitigasinya', 'lessons_learned',
    'Berdasarkan data MIS periode 2025/2026, 70% tunggakan terjadi pada bulan ke-4 dan ke-5 saat mahasiswa sibuk ujian/KKN dan lupa tanggal jatuh tempo.\nMitigasi efektif: kirim pengingat otomatis H-3 via OAS, wajibkan surat penjamin untuk plafon > Rp 1.000.000, dan sediakan opsi pembayaran via QRIS atau potong simpanan sukarela.',
    'Tunggakan,Evaluasi,Kredit Macet,MIS -> KMS', NULL, 1, '2026-10-20 16:40:00', NULL),
(3, 'Pola Permintaan Musiman: Awal Semester, Ujian, dan Wisuda', 'produk',
    'Awal Semester (Agu-Sep & Feb-Mar): Lonjakan permintaan Buku Tulis, Map F4, Kaos Almamater (+180%).\nMasa UTS/UAS (Nov & Mei): Kertas HVS A4, Pulpen Gel Hitam, dan Kopi Susu Dingin meningkat tajam.\nMasa Wisuda: Totebag Koperasi dan merchandise kampus menjadi penyumbang margin terbesar.',
    'Musiman,Restock,Stok Opname,Pasar', NULL, 4, '2026-11-04 09:30:00', NULL),
(4, 'Daftar Pemasok Terpercaya, Lead Time & Harga Pembanding 2026', 'pemasok',
    '1. CV Mitra Stationery Jogja (ATK): Lead time 2 hari, ketepatan 97%, diskon grosir 12%.\n2. Sentra UMKM Minuman & Roti Sleman: Pengiriman harian (1 hari), retur H-2.\n3. Konveksi Kampus Sejahtera: Lead time 5 hari untuk Kaos Almamater & Totebag.\n4. PT Nusantara Digital Aksesoris: Garansi tukar baru 1 tahun untuk Flashdisk.',
    'Pemasok,Pengadaan,Lead Time', 4, 4, '2026-11-12 13:00:00', NULL),
(5, 'Panduan Serah Terima Kepengurusan & Kalender Kegiatan Tahunan', 'panduan_pengurus',
    'Checklist Serah Terima:\n- Audit kas tunai & rekening bank koperasi bersama pengawas.\n- Stok opname menyeluruh di gudang & unit toko.\n- Penyerahan akses KoperasiKu, arsip AD/ART, daftar pemasok, dan laporan lessons learned.\n- Kalender wajib: RAT (Desember), Rekrutmen Anggota Baru (Agustus/PKKMB), Evaluasi Tengah Tahun (Juni).',
    'Serah Terima,Pengurus,Kalender RAT', 2, 6, '2026-03-01 11:00:00', NULL),
(6, 'FAQ Anggota: Syarat Keanggotaan, Hak Diskon 5%, dan Cara Menghitung SHU', 'faq',
    'Q: Apa syarat menjadi anggota?\nA: Mahasiswa aktif dengan KTM valid, mengisi biodata, dan menyetor Simpanan Pokok (Rp 50.000-Rp 150.000).\n\nQ: Bagaimana cara menghitung SHU anggota?\nA: SHU Anggota = Jasa Modal (proporsi total simpanan) + Jasa Usaha (proporsi total belanja di toko & partisipasi pinjaman selama 1 tahun buku).',
    'FAQ,SHU,Anggota Baru,Diskon', NULL, 7, '2026-08-10 14:20:00', NULL),
(7, 'Referensi UU No. 25 Tahun 1992 tentang Perkoperasian & Kebijakan Kampus', 'regulasi',
    'Merujuk UU No. 25 Tahun 1992 tentang Perkoperasian:\n- Rapat Anggota (RAT) adalah pemegang kekuasaan tertinggi.\n- Pembagian SHU dilakukan secara adil sebanding dengan besarnya jasa usaha masing-masing anggota.\n- Kebijakan Kemahasiswaan UNY mensyaratkan pelaporan keuangan transparan kepada Pembina setiap akhir semester.',
    'UU Perkoperasian,Regulasi,RAT', NULL, 1, '2026-01-15 08:45:00', NULL);

-- 17. LOG_AKTIVITAS (kolom data_baru bertipe JSON)
INSERT INTO `log_aktivitas` (`id_log`, `id_pengguna`, `aksi`, `tabel`, `id_record`, `data_lama`, `data_baru`, `waktu`) VALUES
(1, 3, 'insert', 'penjualan',   1, NULL, '{"aliran":"TPS -> OAS","pesan":"Penjualan #KOP-20261124-017 otomatis menerbitkan Nota di OAS & memperbarui omzet MIS"}', '2026-11-24 10:15:00'),
(2, 5, 'insert', 'pinjaman',    1, NULL, '{"aliran":"TPS","pesan":"Pengajuan pinjaman #PIN-2026-084 (Dimas Pratama) masuk tahap Verifikasi Staf"}', '2026-11-24 09:10:00'),
(3, 1, 'insert', 'pengetahuan', 2, NULL, '{"aliran":"MIS -> KMS","pesan":"Analisis tunggakan akhir semester disimpan ke KMS sebagai Lessons Learned"}', '2026-10-20 16:40:00');

-- 18. JADWAL_RAPAT & DISKUSI_KMS
INSERT INTO `jadwal_rapat` (`id_rapat`, `judul`, `tanggal`, `waktu`, `lokasi`, `peserta`, `tipe`) VALUES
(1, 'Rapat Anggota Tahunan (RAT) Tahun Buku 2026', '15 Des 2026', '09.00 – 12.00 WIB', 'Auditorium Fakultas Teknik UNY', 'Seluruh Anggota & Pembina Koperasi', 'RAT'),
(2, 'Pengingat Jatuh Tempo Angsuran Bulanan (Tgl 10)', '10 Des 2026', 'Otomatis 08.00 WIB', 'Notifikasi WhatsApp & Email Anggota', 'Anggota Peminjam Aktif (3 Menunggak)', 'Pengingat Jatuh Tempo'),
(3, 'Rapat Evaluasi Stok Akhir Semester & Restock Ujian', '28 Nov 2026', '15.30 – 17.00 WIB', 'Ruang Rapat Koperasi Lt. 2', 'Ketua, Bendahara, Gudang, Kasir', 'Rapat Pengurus');

INSERT INTO `diskusi_kms` (`id_diskusi`, `pertanyaan`, `id_penanya`, `tanggal`) VALUES
(1, 'Bagaimana prosedur retur jika Roti Cokelat Kampus dari UMKM belum laku H-1 kedaluwarsa?', 3, '2026-11-21 10:00:00'),
(2, 'Apakah anggota yang masih punya sisa angsuran lancar boleh mengajukan top-up pinjaman?', 5, '2026-11-19 14:30:00');

INSERT INTO `jawaban_diskusi_kms` (`id_jawaban`, `id_diskusi`, `id_penjawab`, `isi`, `tanggal`) VALUES
(1, 1, 4, 'Pisahkan stok di rak retur pada sore hari H-2, catat di Mutasi Stok (Opname/Retur), lalu hubungi Sentra UMKM Sleman agar ditukar saat pengiriman pagi berikutnya.', '2026-11-21 11:15:00'),
(2, 2, 1, 'Sesuai AD/ART Pasal 18, pinjaman baru hanya dapat diajukan setelah pinjaman aktif sebelumnya lunas minimal 80% atau dilunasi terlebih dahulu dan tidak memiliki catatan tunggakan.', '2026-11-19 16:00:00');
