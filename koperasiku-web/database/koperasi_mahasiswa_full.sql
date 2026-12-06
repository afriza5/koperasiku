-- MariaDB dump 10.19  Distrib 10.4.32-MariaDB, for Win64 (AMD64)
--
-- Host: localhost    Database: koperasi_mahasiswa
-- ------------------------------------------------------
-- Server version	10.4.32-MariaDB

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;

--
-- Table structure for table `anggota`
--

DROP TABLE IF EXISTS `anggota`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `anggota` (
  `id_anggota` int(11) NOT NULL AUTO_INCREMENT,
  `no_anggota` varchar(20) NOT NULL,
  `nim` varchar(20) NOT NULL,
  `nama` varchar(100) NOT NULL,
  `prodi` varchar(100) DEFAULT NULL,
  `angkatan` year(4) DEFAULT NULL,
  `no_hp` varchar(20) DEFAULT NULL,
  `email` varchar(100) DEFAULT NULL,
  `alamat` text DEFAULT NULL,
  `tgl_daftar` date NOT NULL,
  `status` enum('aktif','nonaktif','keluar') NOT NULL DEFAULT 'aktif',
  PRIMARY KEY (`id_anggota`),
  UNIQUE KEY `no_anggota` (`no_anggota`),
  UNIQUE KEY `nim` (`nim`)
) ENGINE=InnoDB AUTO_INCREMENT=8 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `anggota`
--

LOCK TABLES `anggota` WRITE;
/*!40000 ALTER TABLE `anggota` DISABLE KEYS */;
INSERT INTO `anggota` VALUES (1,'KOP-2025-0089','220411089','Dimas Pratama','Teknik Informatika',2022,'0812-3409-1189','dimas.pratama@mahasiswa.ac.id','Jl. Colombo No. 12, Karangmalang, Yogyakarta','2025-10-10','aktif'),(2,'KOP-2025-0114','220411114','Rizky Maulana','Manajemen',2022,'0813-2201-9914','rizky.maulana@mahasiswa.ac.id','Jl. Kaliurang Km 6, Sleman, Yogyakarta','2025-02-15','aktif'),(3,'KOP-2024-0063','210411063','Fajar Nugroho','Akuntansi',2021,'0856-4110-7763','fajar.nugroho@mahasiswa.ac.id','Jl. Gejayan Gg. Guru No. 8, Depok, Sleman','2024-09-01','aktif'),(4,'KOP-2025-0219','230411019','Dewi Lestari','Sistem Informasi',2023,'0821-8890-3319','dewi.lestari@mahasiswa.ac.id','Jl. Pogung Baru Blok C4, Sleman, Yogyakarta','2025-04-12','aktif'),(5,'KOP-2025-0288','24051130089','Afriza Rizky Pratama','Teknik Informatika',2024,'0812-9008-1189','afriza.rizky@mahasiswa.ac.id','Karangmalang Blok B No. 11, Yogyakarta','2025-08-20','aktif'),(6,'KOP-2025-0293','24051130093','Angga Baihaki Yudistira','Teknik Informatika',2024,'0813-4590-2293','angga.baihaki@mahasiswa.ac.id','Jl. Moses Gatotkaca No. 24, Sleman, Yogyakarta','2025-08-22','aktif'),(7,'KOP-2025-0296','24051130096','Nadinda Shakila','Ilmu Komunikasi',2024,'0819-7721-0096','nadinda.shakila@mahasiswa.ac.id','Jl. Seturan Raya No. 17, Depok, Sleman','2025-08-25','aktif');
/*!40000 ALTER TABLE `anggota` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `angsuran`
--

DROP TABLE IF EXISTS `angsuran`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `angsuran` (
  `id_angsuran` int(11) NOT NULL AUTO_INCREMENT,
  `id_pinjaman` int(11) NOT NULL,
  `angsuran_ke` int(11) NOT NULL,
  `tgl_jatuh_tempo` date NOT NULL,
  `jumlah_tagihan` decimal(12,2) NOT NULL,
  `tgl_bayar` date DEFAULT NULL,
  `jumlah_bayar` decimal(12,2) NOT NULL DEFAULT 0.00,
  `status` enum('belum','lunas','terlambat') NOT NULL DEFAULT 'belum',
  `id_pengguna` int(11) DEFAULT NULL,
  PRIMARY KEY (`id_angsuran`),
  UNIQUE KEY `id_pinjaman` (`id_pinjaman`,`angsuran_ke`),
  KEY `id_pengguna` (`id_pengguna`),
  CONSTRAINT `angsuran_ibfk_1` FOREIGN KEY (`id_pinjaman`) REFERENCES `pinjaman` (`id_pinjaman`) ON DELETE CASCADE,
  CONSTRAINT `angsuran_ibfk_2` FOREIGN KEY (`id_pengguna`) REFERENCES `pengguna` (`id_pengguna`)
) ENGINE=InnoDB AUTO_INCREMENT=22 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `angsuran`
--

LOCK TABLES `angsuran` WRITE;
/*!40000 ALTER TABLE `angsuran` DISABLE KEYS */;
INSERT INTO `angsuran` VALUES (1,1,1,'2026-12-10',272500.00,NULL,0.00,'belum',NULL),(2,1,2,'2027-01-10',272500.00,NULL,0.00,'belum',NULL),(3,1,3,'2027-02-10',272500.00,NULL,0.00,'belum',NULL),(4,1,4,'2027-03-10',272500.00,NULL,0.00,'belum',NULL),(5,1,5,'2027-04-10',272500.00,NULL,0.00,'belum',NULL),(6,1,6,'2027-05-10',272500.00,NULL,0.00,'belum',NULL),(7,2,1,'2026-08-21',850000.00,'2026-08-20',850000.00,'lunas',5),(8,2,2,'2026-09-21',850000.00,'2026-09-21',850000.00,'lunas',5),(9,2,3,'2026-10-21',850000.00,'2026-10-20',850000.00,'lunas',5),(10,2,4,'2026-11-21',850000.00,NULL,0.00,'terlambat',NULL),(11,2,5,'2026-12-21',850000.00,NULL,0.00,'belum',NULL),(12,2,6,'2027-01-21',850000.00,NULL,0.00,'belum',NULL),(13,3,1,'2026-10-26',720000.00,'2026-10-25',720000.00,'lunas',5),(14,3,2,'2026-11-26',720000.00,NULL,0.00,'terlambat',NULL),(15,3,3,'2026-12-26',720000.00,NULL,0.00,'belum',NULL),(16,4,1,'2026-07-30',580000.00,'2026-07-29',580000.00,'lunas',5),(17,4,2,'2026-08-30',580000.00,'2026-08-30',580000.00,'lunas',5),(18,4,3,'2026-09-30',580000.00,'2026-09-29',580000.00,'lunas',5),(19,4,4,'2026-10-30',580000.00,'2026-10-30',580000.00,'lunas',5),(20,4,5,'2026-11-30',580000.00,NULL,0.00,'terlambat',NULL),(21,4,6,'2026-12-30',580000.00,NULL,0.00,'belum',NULL);
/*!40000 ALTER TABLE `angsuran` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `barang`
--

DROP TABLE IF EXISTS `barang`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `barang` (
  `id_barang` int(11) NOT NULL AUTO_INCREMENT,
  `kode_barang` varchar(30) NOT NULL,
  `nama_barang` varchar(100) NOT NULL,
  `id_kategori` int(11) NOT NULL,
  `satuan` varchar(20) NOT NULL DEFAULT 'pcs',
  `harga_beli` decimal(12,2) NOT NULL DEFAULT 0.00,
  `harga_jual` decimal(12,2) NOT NULL DEFAULT 0.00,
  `stok` int(11) NOT NULL DEFAULT 0,
  `stok_minimum` int(11) NOT NULL DEFAULT 0,
  `status` enum('aktif','nonaktif') NOT NULL DEFAULT 'aktif',
  PRIMARY KEY (`id_barang`),
  UNIQUE KEY `kode_barang` (`kode_barang`),
  KEY `id_kategori` (`id_kategori`),
  CONSTRAINT `barang_ibfk_1` FOREIGN KEY (`id_kategori`) REFERENCES `kategori_barang` (`id_kategori`)
) ENGINE=InnoDB AUTO_INCREMENT=11 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `barang`
--

LOCK TABLES `barang` WRITE;
/*!40000 ALTER TABLE `barang` DISABLE KEYS */;
INSERT INTO `barang` VALUES (1,'BRG-001','Buku Tulis Campus 58 Lbr',1,'pcs',4800.00,6500.00,48,20,'aktif'),(2,'BRG-002','Pulpen Gel Hitam 0.5mm',1,'pcs',2400.00,3500.00,120,30,'aktif'),(3,'BRG-003','Kaos Almamater Kampus (L)',3,'pcs',68000.00,85000.00,9,15,'aktif'),(4,'BRG-004','Air Mineral 600 ml',2,'botol',2800.00,4000.00,64,24,'aktif'),(5,'BRG-005','Kopi Susu Dingin 250 ml',2,'botol',9000.00,12000.00,6,12,'aktif'),(6,'BRG-006','Kertas HVS A4 80gr (Rim)',1,'rim',42000.00,52000.00,0,10,'aktif'),(7,'BRG-007','Flashdisk 32 GB USB 3.0',4,'pcs',58000.00,75000.00,14,5,'aktif'),(8,'BRG-008','Totebag Koperasi Mahasiswa',3,'pcs',25000.00,35000.00,22,10,'aktif'),(9,'BRG-009','Map Plastik Kancing F4',1,'pcs',3200.00,5000.00,35,15,'aktif'),(10,'BRG-010','Roti Cokelat Kampus 70g',2,'pcs',5500.00,7500.00,18,10,'aktif');
/*!40000 ALTER TABLE `barang` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `detail_pembelian`
--

DROP TABLE IF EXISTS `detail_pembelian`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `detail_pembelian` (
  `id_detail` int(11) NOT NULL AUTO_INCREMENT,
  `id_pembelian` int(11) NOT NULL,
  `id_barang` int(11) NOT NULL,
  `qty` int(11) NOT NULL CHECK (`qty` > 0),
  `harga_beli` decimal(12,2) NOT NULL,
  `subtotal` decimal(12,2) NOT NULL,
  PRIMARY KEY (`id_detail`),
  KEY `id_pembelian` (`id_pembelian`),
  KEY `id_barang` (`id_barang`),
  CONSTRAINT `detail_pembelian_ibfk_1` FOREIGN KEY (`id_pembelian`) REFERENCES `pembelian` (`id_pembelian`) ON DELETE CASCADE,
  CONSTRAINT `detail_pembelian_ibfk_2` FOREIGN KEY (`id_barang`) REFERENCES `barang` (`id_barang`)
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `detail_pembelian`
--

LOCK TABLES `detail_pembelian` WRITE;
/*!40000 ALTER TABLE `detail_pembelian` DISABLE KEYS */;
INSERT INTO `detail_pembelian` VALUES (1,1,1,100,4800.00,480000.00),(2,2,5,24,9000.00,216000.00);
/*!40000 ALTER TABLE `detail_pembelian` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `detail_penjualan`
--

DROP TABLE IF EXISTS `detail_penjualan`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `detail_penjualan` (
  `id_detail` int(11) NOT NULL AUTO_INCREMENT,
  `id_penjualan` int(11) NOT NULL,
  `id_barang` int(11) NOT NULL,
  `qty` int(11) NOT NULL CHECK (`qty` > 0),
  `harga_satuan` decimal(12,2) NOT NULL,
  `subtotal` decimal(12,2) NOT NULL,
  PRIMARY KEY (`id_detail`),
  KEY `id_penjualan` (`id_penjualan`),
  KEY `id_barang` (`id_barang`),
  CONSTRAINT `detail_penjualan_ibfk_1` FOREIGN KEY (`id_penjualan`) REFERENCES `penjualan` (`id_penjualan`) ON DELETE CASCADE,
  CONSTRAINT `detail_penjualan_ibfk_2` FOREIGN KEY (`id_barang`) REFERENCES `barang` (`id_barang`)
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `detail_penjualan`
--

LOCK TABLES `detail_penjualan` WRITE;
/*!40000 ALTER TABLE `detail_penjualan` DISABLE KEYS */;
INSERT INTO `detail_penjualan` VALUES (1,1,7,1,75000.00,75000.00),(2,1,2,2,3500.00,7000.00);
/*!40000 ALTER TABLE `detail_penjualan` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `diskusi_kms`
--

DROP TABLE IF EXISTS `diskusi_kms`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `diskusi_kms` (
  `id_diskusi` int(11) NOT NULL AUTO_INCREMENT,
  `pertanyaan` text NOT NULL,
  `id_penanya` int(11) NOT NULL,
  `tanggal` datetime NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id_diskusi`),
  KEY `fk_diskusi_penanya` (`id_penanya`),
  CONSTRAINT `fk_diskusi_penanya` FOREIGN KEY (`id_penanya`) REFERENCES `pengguna` (`id_pengguna`)
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `diskusi_kms`
--

LOCK TABLES `diskusi_kms` WRITE;
/*!40000 ALTER TABLE `diskusi_kms` DISABLE KEYS */;
INSERT INTO `diskusi_kms` VALUES (1,'Bagaimana prosedur retur jika Roti Cokelat Kampus dari UMKM belum laku H-1 kedaluwarsa?',3,'2026-11-21 10:00:00'),(2,'Apakah anggota yang masih punya sisa angsuran lancar boleh mengajukan top-up pinjaman?',5,'2026-11-19 14:30:00');
/*!40000 ALTER TABLE `diskusi_kms` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `dokumen`
--

DROP TABLE IF EXISTS `dokumen`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `dokumen` (
  `id_dokumen` int(11) NOT NULL AUTO_INCREMENT,
  `jenis` enum('surat_masuk','surat_keluar','notulen','kontrak_pinjaman','sop','laporan','lainnya') NOT NULL,
  `nomor` varchar(50) DEFAULT NULL,
  `judul` varchar(200) NOT NULL,
  `tanggal` date NOT NULL,
  `file_path` varchar(255) DEFAULT NULL,
  `ref_tipe` varchar(30) DEFAULT NULL,
  `ref_id` int(11) DEFAULT NULL,
  `id_pengguna` int(11) NOT NULL,
  `status` enum('draft','disetujui','arsip') NOT NULL DEFAULT 'draft',
  PRIMARY KEY (`id_dokumen`),
  KEY `id_pengguna` (`id_pengguna`),
  CONSTRAINT `dokumen_ibfk_1` FOREIGN KEY (`id_pengguna`) REFERENCES `pengguna` (`id_pengguna`)
) ENGINE=InnoDB AUTO_INCREMENT=7 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `dokumen`
--

LOCK TABLES `dokumen` WRITE;
/*!40000 ALTER TABLE `dokumen` DISABLE KEYS */;
INSERT INTO `dokumen` VALUES (1,'sop','ORG/AD-ART/2026/001','Anggaran Dasar & Anggaran Rumah Tangga (AD/ART) Koperasi Mahasiswa 2026','2026-01-12','/arsip/ad-art-2026.pdf','manual',NULL,6,'arsip'),(2,'lainnya','ORG/SK/2026/004','SK Pengurus & Struktur Kepengurusan Periode 2026/2027','2026-02-02','/arsip/sk-pengurus-2026.pdf','manual',NULL,1,'arsip'),(3,'notulen','RAT/NOTULEN/2026/011','Notulen Rapat Evaluasi Persiapan RAT & Realisasi Anggaran Q4 2026','2026-11-18','/arsip/notulen-rat-q4.pdf','manual',NULL,6,'draft'),(4,'surat_keluar','SURAT/KS/2026/019','Surat Kerja Sama Pasokan ATK — CV Mitra Stationery Jogja','2026-11-10','/arsip/ks-mitra-stationery.pdf','pemasok',1,4,'draft'),(5,'lainnya','#KOP-20261124-017','Nota Penjualan Toko — Afriza Rizky Pratama (Rp 77.900)','2026-11-24','/arsip/nota-017.pdf','penjualan',1,3,'disetujui'),(6,'laporan','LAP/KEU/2026/11','Laporan Pertanggungjawaban Keuangan Bulanan (November 2026)','2026-11-24','/arsip/lpj-nov-2026.pdf','laporan',NULL,2,'disetujui');
/*!40000 ALTER TABLE `dokumen` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `jadwal_rapat`
--

DROP TABLE IF EXISTS `jadwal_rapat`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `jadwal_rapat` (
  `id_rapat` int(11) NOT NULL AUTO_INCREMENT,
  `judul` varchar(200) NOT NULL,
  `tanggal` varchar(40) NOT NULL,
  `waktu` varchar(60) NOT NULL,
  `lokasi` varchar(150) NOT NULL,
  `peserta` varchar(150) NOT NULL,
  `tipe` enum('Rapat Pengurus','RAT','Pengingat Jatuh Tempo') NOT NULL DEFAULT 'Rapat Pengurus',
  PRIMARY KEY (`id_rapat`)
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `jadwal_rapat`
--

LOCK TABLES `jadwal_rapat` WRITE;
/*!40000 ALTER TABLE `jadwal_rapat` DISABLE KEYS */;
INSERT INTO `jadwal_rapat` VALUES (1,'Rapat Anggota Tahunan (RAT) Tahun Buku 2026','15 Des 2026','09.00 – 12.00 WIB','Auditorium Fakultas Teknik UNY','Seluruh Anggota & Pembina Koperasi','RAT'),(2,'Pengingat Jatuh Tempo Angsuran Bulanan (Tgl 10)','10 Des 2026','Otomatis 08.00 WIB','Notifikasi WhatsApp & Email Anggota','Anggota Peminjam Aktif (3 Menunggak)','Pengingat Jatuh Tempo'),(3,'Rapat Evaluasi Stok Akhir Semester & Restock Ujian','28 Nov 2026','15.30 – 17.00 WIB','Ruang Rapat Koperasi Lt. 2','Ketua, Bendahara, Gudang, Kasir','Rapat Pengurus');
/*!40000 ALTER TABLE `jadwal_rapat` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `jawaban_diskusi_kms`
--

DROP TABLE IF EXISTS `jawaban_diskusi_kms`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `jawaban_diskusi_kms` (
  `id_jawaban` int(11) NOT NULL AUTO_INCREMENT,
  `id_diskusi` int(11) NOT NULL,
  `id_penjawab` int(11) NOT NULL,
  `isi` text NOT NULL,
  `tanggal` datetime NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id_jawaban`),
  KEY `fk_jawaban_diskusi` (`id_diskusi`),
  KEY `fk_jawaban_penjawab` (`id_penjawab`),
  CONSTRAINT `fk_jawaban_diskusi` FOREIGN KEY (`id_diskusi`) REFERENCES `diskusi_kms` (`id_diskusi`) ON DELETE CASCADE,
  CONSTRAINT `fk_jawaban_penjawab` FOREIGN KEY (`id_penjawab`) REFERENCES `pengguna` (`id_pengguna`)
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `jawaban_diskusi_kms`
--

LOCK TABLES `jawaban_diskusi_kms` WRITE;
/*!40000 ALTER TABLE `jawaban_diskusi_kms` DISABLE KEYS */;
INSERT INTO `jawaban_diskusi_kms` VALUES (1,1,4,'Pisahkan stok di rak retur pada sore hari H-2, catat di Mutasi Stok (Opname/Retur), lalu hubungi Sentra UMKM Sleman agar ditukar saat pengiriman pagi berikutnya.','2026-11-21 11:15:00'),(2,2,1,'Sesuai AD/ART Pasal 18, pinjaman baru hanya dapat diajukan setelah pinjaman aktif sebelumnya lunas minimal 80% atau dilunasi terlebih dahulu dan tidak memiliki catatan tunggakan.','2026-11-19 16:00:00');
/*!40000 ALTER TABLE `jawaban_diskusi_kms` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `jenis_simpanan`
--

DROP TABLE IF EXISTS `jenis_simpanan`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `jenis_simpanan` (
  `id_jenis` int(11) NOT NULL AUTO_INCREMENT,
  `nama_jenis` enum('pokok','wajib','sukarela') NOT NULL,
  PRIMARY KEY (`id_jenis`),
  UNIQUE KEY `nama_jenis` (`nama_jenis`)
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `jenis_simpanan`
--

LOCK TABLES `jenis_simpanan` WRITE;
/*!40000 ALTER TABLE `jenis_simpanan` DISABLE KEYS */;
INSERT INTO `jenis_simpanan` VALUES (1,'pokok'),(2,'wajib'),(3,'sukarela');
/*!40000 ALTER TABLE `jenis_simpanan` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `kas`
--

DROP TABLE IF EXISTS `kas`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `kas` (
  `id_kas` int(11) NOT NULL AUTO_INCREMENT,
  `tanggal` datetime NOT NULL DEFAULT current_timestamp(),
  `jenis` enum('masuk','keluar') NOT NULL,
  `kategori` enum('penjualan','simpanan','pinjaman','angsuran','pembelian','operasional','lainnya') NOT NULL,
  `nominal` decimal(12,2) NOT NULL,
  `keterangan` varchar(255) DEFAULT NULL,
  `ref_tipe` varchar(30) DEFAULT NULL,
  `ref_id` int(11) DEFAULT NULL,
  `id_pengguna` int(11) NOT NULL,
  PRIMARY KEY (`id_kas`),
  KEY `id_pengguna` (`id_pengguna`),
  CONSTRAINT `kas_ibfk_1` FOREIGN KEY (`id_pengguna`) REFERENCES `pengguna` (`id_pengguna`)
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `kas`
--

LOCK TABLES `kas` WRITE;
/*!40000 ALTER TABLE `kas` DISABLE KEYS */;
INSERT INTO `kas` VALUES (1,'2026-11-20 11:00:00','keluar','pembelian',480000.00,'Pembelian stok Buku Tulis (PO-20261120-041)','pembelian',1,2),(2,'2026-11-20 11:45:00','masuk','simpanan',75000.00,'Setoran simpanan sukarela Dimas Pratama','simpanan',13,2),(3,'2026-11-24 10:15:00','masuk','penjualan',77900.00,'Penjualan toko #KOP-20261124-017 (QRIS)','penjualan',1,3);
/*!40000 ALTER TABLE `kas` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `kategori_barang`
--

DROP TABLE IF EXISTS `kategori_barang`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `kategori_barang` (
  `id_kategori` int(11) NOT NULL AUTO_INCREMENT,
  `nama_kategori` varchar(50) NOT NULL,
  PRIMARY KEY (`id_kategori`),
  UNIQUE KEY `nama_kategori` (`nama_kategori`)
) ENGINE=InnoDB AUTO_INCREMENT=5 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `kategori_barang`
--

LOCK TABLES `kategori_barang` WRITE;
/*!40000 ALTER TABLE `kategori_barang` DISABLE KEYS */;
INSERT INTO `kategori_barang` VALUES (1,'Alat Tulis'),(3,'Atribut Kampus'),(4,'Elektronik'),(2,'Minuman & Camilan');
/*!40000 ALTER TABLE `kategori_barang` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `log_aktivitas`
--

DROP TABLE IF EXISTS `log_aktivitas`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `log_aktivitas` (
  `id_log` bigint(20) NOT NULL AUTO_INCREMENT,
  `id_pengguna` int(11) NOT NULL,
  `aksi` enum('insert','update','batal') NOT NULL,
  `tabel` varchar(50) NOT NULL,
  `id_record` int(11) NOT NULL,
  `data_lama` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL CHECK (json_valid(`data_lama`)),
  `data_baru` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL CHECK (json_valid(`data_baru`)),
  `waktu` datetime NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id_log`),
  KEY `id_pengguna` (`id_pengguna`),
  CONSTRAINT `log_aktivitas_ibfk_1` FOREIGN KEY (`id_pengguna`) REFERENCES `pengguna` (`id_pengguna`)
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `log_aktivitas`
--

LOCK TABLES `log_aktivitas` WRITE;
/*!40000 ALTER TABLE `log_aktivitas` DISABLE KEYS */;
INSERT INTO `log_aktivitas` VALUES (1,3,'insert','penjualan',1,NULL,'{\"aliran\":\"TPS -> OAS\",\"pesan\":\"Penjualan #KOP-20261124-017 otomatis menerbitkan Nota di OAS & memperbarui omzet MIS\"}','2026-11-24 10:15:00'),(2,5,'insert','pinjaman',1,NULL,'{\"aliran\":\"TPS\",\"pesan\":\"Pengajuan pinjaman #PIN-2026-084 (Dimas Pratama) masuk tahap Verifikasi Staf\"}','2026-11-24 09:10:00'),(3,1,'insert','pengetahuan',2,NULL,'{\"aliran\":\"MIS -> KMS\",\"pesan\":\"Analisis tunggakan akhir semester disimpan ke KMS sebagai Lessons Learned\"}','2026-10-20 16:40:00');
/*!40000 ALTER TABLE `log_aktivitas` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `mutasi_stok`
--

DROP TABLE IF EXISTS `mutasi_stok`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `mutasi_stok` (
  `id_mutasi` int(11) NOT NULL AUTO_INCREMENT,
  `id_barang` int(11) NOT NULL,
  `jenis` enum('masuk','keluar','koreksi','opname') NOT NULL,
  `qty` int(11) NOT NULL,
  `stok_sesudah` int(11) NOT NULL,
  `ref_tipe` enum('penjualan','pembelian','manual') NOT NULL,
  `ref_id` int(11) DEFAULT NULL,
  `tanggal` datetime NOT NULL DEFAULT current_timestamp(),
  `id_pengguna` int(11) NOT NULL,
  `keterangan` varchar(255) DEFAULT NULL,
  PRIMARY KEY (`id_mutasi`),
  KEY `id_barang` (`id_barang`),
  KEY `id_pengguna` (`id_pengguna`),
  CONSTRAINT `mutasi_stok_ibfk_1` FOREIGN KEY (`id_barang`) REFERENCES `barang` (`id_barang`),
  CONSTRAINT `mutasi_stok_ibfk_2` FOREIGN KEY (`id_pengguna`) REFERENCES `pengguna` (`id_pengguna`)
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `mutasi_stok`
--

LOCK TABLES `mutasi_stok` WRITE;
/*!40000 ALTER TABLE `mutasi_stok` DISABLE KEYS */;
INSERT INTO `mutasi_stok` VALUES (1,1,'masuk',100,48,'pembelian',1,'2026-11-20 11:00:00',4,'PO-20261120-041'),(2,6,'keluar',12,0,'penjualan',1,'2026-11-23 15:20:00',3,'#KOP-20261123-015'),(3,7,'keluar',1,14,'penjualan',1,'2026-11-24 10:15:00',3,'#KOP-20261124-017');
/*!40000 ALTER TABLE `mutasi_stok` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `pemasok`
--

DROP TABLE IF EXISTS `pemasok`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `pemasok` (
  `id_pemasok` int(11) NOT NULL AUTO_INCREMENT,
  `nama_pemasok` varchar(100) NOT NULL,
  `kontak` varchar(50) DEFAULT NULL,
  `alamat` text DEFAULT NULL,
  `catatan` text DEFAULT NULL,
  PRIMARY KEY (`id_pemasok`)
) ENGINE=InnoDB AUTO_INCREMENT=5 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `pemasok`
--

LOCK TABLES `pemasok` WRITE;
/*!40000 ALTER TABLE `pemasok` DISABLE KEYS */;
INSERT INTO `pemasok` VALUES (1,'CV Mitra Stationery Jogja','0274-512889','Jl. Solo Km 7, Sleman, DIY','Alat Tulis | Lead time 2 hari | Ketepatan 97% | Sangat Kompetitif'),(2,'Konveksi Kampus Sejahtera','0812-2771-4400','Jl. Imogiri Barat, Bantul, DIY','Atribut Kampus | Lead time 5 hari | Ketepatan 92% | Kompetitif'),(3,'Sentra UMKM Minuman & Roti Sleman','0857-4321-8890','Jl. Magelang Km 8, Sleman, DIY','Minuman & Camilan | Lead time 1 hari | Ketepatan 98% | Sangat Kompetitif'),(4,'PT Nusantara Digital Aksesoris','0274-884120','Jl. Gejayan No. 45, Yogyakarta','Elektronik | Lead time 3 hari | Ketepatan 95% | Standar');
/*!40000 ALTER TABLE `pemasok` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `pembelian`
--

DROP TABLE IF EXISTS `pembelian`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `pembelian` (
  `id_pembelian` int(11) NOT NULL AUTO_INCREMENT,
  `no_faktur` varchar(30) NOT NULL,
  `tanggal` date NOT NULL,
  `id_pemasok` int(11) NOT NULL,
  `id_pengguna` int(11) NOT NULL,
  `total` decimal(12,2) NOT NULL DEFAULT 0.00,
  `status` enum('dipesan','diterima','batal') NOT NULL DEFAULT 'dipesan',
  PRIMARY KEY (`id_pembelian`),
  UNIQUE KEY `no_faktur` (`no_faktur`),
  KEY `id_pemasok` (`id_pemasok`),
  KEY `id_pengguna` (`id_pengguna`),
  CONSTRAINT `pembelian_ibfk_1` FOREIGN KEY (`id_pemasok`) REFERENCES `pemasok` (`id_pemasok`),
  CONSTRAINT `pembelian_ibfk_2` FOREIGN KEY (`id_pengguna`) REFERENCES `pengguna` (`id_pengguna`)
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `pembelian`
--

LOCK TABLES `pembelian` WRITE;
/*!40000 ALTER TABLE `pembelian` DISABLE KEYS */;
INSERT INTO `pembelian` VALUES (1,'PO-20261120-041','2026-11-20',1,4,480000.00,'diterima'),(2,'PO-20261123-042','2026-11-23',3,4,216000.00,'dipesan');
/*!40000 ALTER TABLE `pembelian` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `pengetahuan`
--

DROP TABLE IF EXISTS `pengetahuan`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `pengetahuan` (
  `id_pengetahuan` int(11) NOT NULL AUTO_INCREMENT,
  `judul` varchar(200) NOT NULL,
  `kategori` enum('sop','pemasok','produk','lessons_learned','panduan_pengurus','faq','regulasi') NOT NULL,
  `isi` text NOT NULL,
  `tag` varchar(200) DEFAULT NULL,
  `id_dokumen` int(11) DEFAULT NULL,
  `id_penulis` int(11) NOT NULL,
  `tgl_dibuat` datetime NOT NULL DEFAULT current_timestamp(),
  `tgl_diperbarui` datetime DEFAULT NULL ON UPDATE current_timestamp(),
  PRIMARY KEY (`id_pengetahuan`),
  KEY `id_dokumen` (`id_dokumen`),
  KEY `id_penulis` (`id_penulis`),
  CONSTRAINT `pengetahuan_ibfk_1` FOREIGN KEY (`id_dokumen`) REFERENCES `dokumen` (`id_dokumen`),
  CONSTRAINT `pengetahuan_ibfk_2` FOREIGN KEY (`id_penulis`) REFERENCES `pengguna` (`id_pengguna`)
) ENGINE=InnoDB AUTO_INCREMENT=8 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `pengetahuan`
--

LOCK TABLES `pengetahuan` WRITE;
/*!40000 ALTER TABLE `pengetahuan` DISABLE KEYS */;
INSERT INTO `pengetahuan` VALUES (1,'SOP Alur Pengajuan, Verifikasi, dan Pencairan Pinjaman Mahasiswa','sop','1. Anggota mengisi formulir dan melampirkan KTM aktif.\n2. Staf Simpan Pinjam memverifikasi 4 syarat: lama keanggotaan >= 6 bulan, saldo simpanan >= 20% plafon, tidak ada tunggakan aktif, dan surat persetujuan penjamin bila plafon > Rp 1.000.000.\n3. Ketua & Bendahara menyetujui pengajuan sehingga sistem OAS menerbitkan kontrak otomatis.\n4. Setelah ditandatangani, dana dicairkan dan jadwal angsuran otomatis masuk ke TPS & pengingat OAS.','SOP,Pinjaman,Verifikasi,Kredit',1,5,'2026-02-14 10:00:00',NULL),(2,'Lessons Learned: Penyebab Tunggakan Pinjaman Akhir Semester & Mitigasinya','lessons_learned','Berdasarkan data MIS periode 2025/2026, 70% tunggakan terjadi pada bulan ke-4 dan ke-5 saat mahasiswa sibuk ujian/KKN dan lupa tanggal jatuh tempo.\nMitigasi efektif: kirim pengingat otomatis H-3 via OAS, wajibkan surat penjamin untuk plafon > Rp 1.000.000, dan sediakan opsi pembayaran via QRIS atau potong simpanan sukarela.','Tunggakan,Evaluasi,Kredit Macet,MIS -> KMS',NULL,1,'2026-10-20 16:40:00',NULL),(3,'Pola Permintaan Musiman: Awal Semester, Ujian, dan Wisuda','produk','Awal Semester (Agu-Sep & Feb-Mar): Lonjakan permintaan Buku Tulis, Map F4, Kaos Almamater (+180%).\nMasa UTS/UAS (Nov & Mei): Kertas HVS A4, Pulpen Gel Hitam, dan Kopi Susu Dingin meningkat tajam.\nMasa Wisuda: Totebag Koperasi dan merchandise kampus menjadi penyumbang margin terbesar.','Musiman,Restock,Stok Opname,Pasar',NULL,4,'2026-11-04 09:30:00',NULL),(4,'Daftar Pemasok Terpercaya, Lead Time & Harga Pembanding 2026','pemasok','1. CV Mitra Stationery Jogja (ATK): Lead time 2 hari, ketepatan 97%, diskon grosir 12%.\n2. Sentra UMKM Minuman & Roti Sleman: Pengiriman harian (1 hari), retur H-2.\n3. Konveksi Kampus Sejahtera: Lead time 5 hari untuk Kaos Almamater & Totebag.\n4. PT Nusantara Digital Aksesoris: Garansi tukar baru 1 tahun untuk Flashdisk.','Pemasok,Pengadaan,Lead Time',4,4,'2026-11-12 13:00:00',NULL),(5,'Panduan Serah Terima Kepengurusan & Kalender Kegiatan Tahunan','panduan_pengurus','Checklist Serah Terima:\n- Audit kas tunai & rekening bank koperasi bersama pengawas.\n- Stok opname menyeluruh di gudang & unit toko.\n- Penyerahan akses KoperasiKu, arsip AD/ART, daftar pemasok, dan laporan lessons learned.\n- Kalender wajib: RAT (Desember), Rekrutmen Anggota Baru (Agustus/PKKMB), Evaluasi Tengah Tahun (Juni).','Serah Terima,Pengurus,Kalender RAT',2,6,'2026-03-01 11:00:00',NULL),(6,'FAQ Anggota: Syarat Keanggotaan, Hak Diskon 5%, dan Cara Menghitung SHU','faq','Q: Apa syarat menjadi anggota?\nA: Mahasiswa aktif dengan KTM valid, mengisi biodata, dan menyetor Simpanan Pokok (Rp 50.000-Rp 150.000).\n\nQ: Bagaimana cara menghitung SHU anggota?\nA: SHU Anggota = Jasa Modal (proporsi total simpanan) + Jasa Usaha (proporsi total belanja di toko & partisipasi pinjaman selama 1 tahun buku).','FAQ,SHU,Anggota Baru,Diskon',NULL,7,'2026-08-10 14:20:00',NULL),(7,'Referensi UU No. 25 Tahun 1992 tentang Perkoperasian & Kebijakan Kampus','regulasi','Merujuk UU No. 25 Tahun 1992 tentang Perkoperasian:\n- Rapat Anggota (RAT) adalah pemegang kekuasaan tertinggi.\n- Pembagian SHU dilakukan secara adil sebanding dengan besarnya jasa usaha masing-masing anggota.\n- Kebijakan Kemahasiswaan UNY mensyaratkan pelaporan keuangan transparan kepada Pembina setiap akhir semester.','UU Perkoperasian,Regulasi,RAT',NULL,1,'2026-01-15 08:45:00',NULL);
/*!40000 ALTER TABLE `pengetahuan` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `pengguna`
--

DROP TABLE IF EXISTS `pengguna`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `pengguna` (
  `id_pengguna` int(11) NOT NULL AUTO_INCREMENT,
  `username` varchar(50) NOT NULL,
  `password_hash` varchar(255) NOT NULL,
  `nama` varchar(100) NOT NULL,
  `role` enum('admin','kasir','gudang','simpan_pinjam','sekretaris','bendahara','ketua','pengawas') NOT NULL,
  `status` enum('aktif','nonaktif') NOT NULL DEFAULT 'aktif',
  `created_at` datetime NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id_pengguna`),
  UNIQUE KEY `username` (`username`)
) ENGINE=InnoDB AUTO_INCREMENT=8 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `pengguna`
--

LOCK TABLES `pengguna` WRITE;
/*!40000 ALTER TABLE `pengguna` DISABLE KEYS */;
INSERT INTO `pengguna` VALUES (1,'budi.ketua','$2b$10$demoHashKetuaKoperasiKu2026','Budi Santoso','ketua','aktif','2026-01-10 08:00:00'),(2,'budi.bendahara','$2b$10$demoHashBendaharaKoperasiKu2026','Budi Santoso','bendahara','aktif','2026-01-10 08:05:00'),(3,'siti.kasir','$2b$10$demoHashKasirKoperasiKu2026','Siti Rahmawati','kasir','aktif','2026-01-10 08:10:00'),(4,'dimas.gudang','$2b$10$demoHashGudangKoperasiKu2026','Dimas Pratama','gudang','aktif','2026-01-10 08:15:00'),(5,'rina.kredit','$2b$10$demoHashKreditKoperasiKu2026','Rina Wijayanti','simpan_pinjam','aktif','2026-01-10 08:20:00'),(6,'nadinda.sek','$2b$10$demoHashSekretarisKoperasiKu2026','Nadinda Shakila','sekretaris','aktif','2026-01-10 08:25:00'),(7,'afriza.admin','$2b$10$demoHashAdminKoperasiKu2026','Afriza Rizky Pratama','admin','aktif','2026-01-10 08:30:00');
/*!40000 ALTER TABLE `pengguna` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `penjualan`
--

DROP TABLE IF EXISTS `penjualan`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `penjualan` (
  `id_penjualan` int(11) NOT NULL AUTO_INCREMENT,
  `no_nota` varchar(30) NOT NULL,
  `tanggal` datetime NOT NULL DEFAULT current_timestamp(),
  `id_anggota` int(11) DEFAULT NULL,
  `id_pengguna` int(11) NOT NULL,
  `subtotal` decimal(12,2) NOT NULL DEFAULT 0.00,
  `diskon` decimal(12,2) NOT NULL DEFAULT 0.00,
  `total` decimal(12,2) NOT NULL DEFAULT 0.00,
  `metode_bayar` enum('tunai','qris','potong_simpanan') NOT NULL,
  `status` enum('selesai','batal') NOT NULL DEFAULT 'selesai',
  `alasan_batal` varchar(255) DEFAULT NULL,
  PRIMARY KEY (`id_penjualan`),
  UNIQUE KEY `no_nota` (`no_nota`),
  KEY `id_anggota` (`id_anggota`),
  KEY `id_pengguna` (`id_pengguna`),
  CONSTRAINT `penjualan_ibfk_1` FOREIGN KEY (`id_anggota`) REFERENCES `anggota` (`id_anggota`),
  CONSTRAINT `penjualan_ibfk_2` FOREIGN KEY (`id_pengguna`) REFERENCES `pengguna` (`id_pengguna`)
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `penjualan`
--

LOCK TABLES `penjualan` WRITE;
/*!40000 ALTER TABLE `penjualan` DISABLE KEYS */;
INSERT INTO `penjualan` VALUES (1,'#KOP-20261124-017','2026-11-24 10:15:00',5,3,82000.00,4100.00,77900.00,'qris','selesai',NULL);
/*!40000 ALTER TABLE `penjualan` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `pinjaman`
--

DROP TABLE IF EXISTS `pinjaman`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `pinjaman` (
  `id_pinjaman` int(11) NOT NULL AUTO_INCREMENT,
  `no_pinjaman` varchar(30) NOT NULL,
  `id_anggota` int(11) NOT NULL,
  `jumlah_pokok` decimal(12,2) NOT NULL,
  `tenor_bulan` int(11) NOT NULL,
  `margin_persen` decimal(5,2) NOT NULL DEFAULT 0.00,
  `total_kembali` decimal(12,2) NOT NULL,
  `tujuan` varchar(255) DEFAULT NULL,
  `tgl_pengajuan` date NOT NULL,
  `tgl_cair` date DEFAULT NULL,
  `status` enum('diajukan','diverifikasi','disetujui','ditolak','berjalan','lunas','macet') NOT NULL DEFAULT 'diajukan',
  `id_staf` int(11) NOT NULL,
  `id_penyetuju` int(11) DEFAULT NULL,
  `catatan` varchar(255) DEFAULT NULL,
  PRIMARY KEY (`id_pinjaman`),
  UNIQUE KEY `no_pinjaman` (`no_pinjaman`),
  KEY `id_anggota` (`id_anggota`),
  KEY `id_staf` (`id_staf`),
  KEY `id_penyetuju` (`id_penyetuju`),
  CONSTRAINT `pinjaman_ibfk_1` FOREIGN KEY (`id_anggota`) REFERENCES `anggota` (`id_anggota`),
  CONSTRAINT `pinjaman_ibfk_2` FOREIGN KEY (`id_staf`) REFERENCES `pengguna` (`id_pengguna`),
  CONSTRAINT `pinjaman_ibfk_3` FOREIGN KEY (`id_penyetuju`) REFERENCES `pengguna` (`id_pengguna`)
) ENGINE=InnoDB AUTO_INCREMENT=5 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `pinjaman`
--

LOCK TABLES `pinjaman` WRITE;
/*!40000 ALTER TABLE `pinjaman` DISABLE KEYS */;
INSERT INTO `pinjaman` VALUES (1,'#PIN-2026-084',1,1500000.00,6,1.50,1635000.00,'Biaya penelitian lapangan dan pencetakan naskah tugas akhir semester ganjil.','2026-11-24',NULL,'diverifikasi',5,NULL,'KTM_dan_Surat_Keterangan_Aktif.pdf'),(2,'#PIN-2026-071',2,4500000.00,6,1.50,5100000.00,'Modal usaha kewirausahaan mahasiswa (PMW)','2026-07-05','2026-07-10','berjalan',5,1,'Berkas_Pinjaman_Rizky.pdf'),(3,'#PIN-2026-076',3,3600000.00,6,1.50,4320000.00,'Pembayaran sertifikasi brevet pajak mahasiswa','2026-09-02','2026-09-08','berjalan',5,1,'Berkas_Pinjaman_Fajar.pdf'),(4,'#PIN-2026-065',4,2900000.00,6,1.50,3480000.00,'Upgrade perangkat laptop untuk tugas kuliah','2026-06-14','2026-06-19','berjalan',5,1,'Berkas_Pinjaman_Dewi.pdf');
/*!40000 ALTER TABLE `pinjaman` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `shu`
--

DROP TABLE IF EXISTS `shu`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `shu` (
  `id_shu` int(11) NOT NULL AUTO_INCREMENT,
  `tahun` year(4) NOT NULL,
  `id_anggota` int(11) NOT NULL,
  `jasa_simpanan` decimal(12,2) NOT NULL DEFAULT 0.00,
  `jasa_transaksi` decimal(12,2) NOT NULL DEFAULT 0.00,
  `total_shu` decimal(12,2) NOT NULL DEFAULT 0.00,
  PRIMARY KEY (`id_shu`),
  UNIQUE KEY `tahun` (`tahun`,`id_anggota`),
  KEY `id_anggota` (`id_anggota`),
  CONSTRAINT `shu_ibfk_1` FOREIGN KEY (`id_anggota`) REFERENCES `anggota` (`id_anggota`)
) ENGINE=InnoDB AUTO_INCREMENT=8 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `shu`
--

LOCK TABLES `shu` WRITE;
/*!40000 ALTER TABLE `shu` DISABLE KEYS */;
INSERT INTO `shu` VALUES (1,2026,1,368400.00,412500.00,780900.00),(2,2026,2,390100.00,276500.00,666600.00),(3,2026,3,459400.00,218500.00,677900.00),(4,2026,4,444200.00,347800.00,792000.00),(5,2026,5,496200.00,521800.00,1018000.00),(6,2026,6,426900.00,428100.00,855000.00),(7,2026,7,526500.00,486100.00,1012600.00);
/*!40000 ALTER TABLE `shu` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `simpanan`
--

DROP TABLE IF EXISTS `simpanan`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `simpanan` (
  `id_simpanan` int(11) NOT NULL AUTO_INCREMENT,
  `no_bukti` varchar(30) NOT NULL,
  `id_anggota` int(11) NOT NULL,
  `id_jenis` int(11) NOT NULL,
  `tipe` enum('setor','tarik') NOT NULL,
  `nominal` decimal(12,2) NOT NULL CHECK (`nominal` > 0),
  `tanggal` datetime NOT NULL DEFAULT current_timestamp(),
  `id_pengguna` int(11) NOT NULL,
  `keterangan` varchar(255) DEFAULT NULL,
  `status` enum('sah','batal') NOT NULL DEFAULT 'sah',
  PRIMARY KEY (`id_simpanan`),
  UNIQUE KEY `no_bukti` (`no_bukti`),
  KEY `id_anggota` (`id_anggota`),
  KEY `id_jenis` (`id_jenis`),
  KEY `id_pengguna` (`id_pengguna`),
  CONSTRAINT `simpanan_ibfk_1` FOREIGN KEY (`id_anggota`) REFERENCES `anggota` (`id_anggota`),
  CONSTRAINT `simpanan_ibfk_2` FOREIGN KEY (`id_jenis`) REFERENCES `jenis_simpanan` (`id_jenis`),
  CONSTRAINT `simpanan_ibfk_3` FOREIGN KEY (`id_pengguna`) REFERENCES `pengguna` (`id_pengguna`)
) ENGINE=InnoDB AUTO_INCREMENT=32 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `simpanan`
--

LOCK TABLES `simpanan` WRITE;
/*!40000 ALTER TABLE `simpanan` DISABLE KEYS */;
INSERT INTO `simpanan` VALUES (1,'SMP-20251010-001',1,1,'setor',100000.00,'2025-10-10 09:00:00',2,'Simpanan pokok saat pendaftaran','sah'),(2,'SMP-20260601-002',1,2,'setor',200000.00,'2026-06-01 09:30:00',2,'Akumulasi simpanan wajib 8 bulan (Okt 2025–Jun 2026)','sah'),(3,'SMP-20260615-003',1,3,'setor',300000.00,'2026-06-15 10:15:00',2,'Setoran awal simpanan sukarela','sah'),(4,'SMP-20260705-004',1,2,'setor',25000.00,'2026-07-05 10:00:00',2,'Simpanan wajib Jul 2026','sah'),(5,'SMP-20260715-005',1,3,'tarik',50000.00,'2026-07-15 11:20:00',3,'Penarikan dana ujian','sah'),(6,'SMP-20260803-006',1,2,'setor',25000.00,'2026-08-03 09:45:00',2,'Simpanan wajib Agu 2026','sah'),(7,'SMP-20260812-007',1,3,'setor',50000.00,'2026-08-12 13:10:00',5,'Setoran sukarela','sah'),(8,'SMP-20260906-008',1,2,'setor',25000.00,'2026-09-06 09:05:00',3,'Simpanan wajib Sep 2026','sah'),(9,'SMP-20260918-009',1,3,'setor',150000.00,'2026-09-18 14:00:00',2,'Tabungan sukarela','sah'),(10,'SMP-20261004-010',1,2,'setor',25000.00,'2026-10-04 10:30:00',5,'Simpanan wajib Okt 2026','sah'),(11,'SMP-20261022-011',1,3,'tarik',100000.00,'2026-10-22 15:10:00',2,'Penarikan keperluan praktikum','sah'),(12,'SMP-20261105-012',1,2,'setor',25000.00,'2026-11-05 09:20:00',3,'Simpanan wajib bulanan','sah'),(13,'SMP-20261120-013',1,3,'setor',75000.00,'2026-11-20 11:45:00',2,'Setoran simpanan sukarela','sah'),(14,'SMP-20250215-014',2,1,'setor',100000.00,'2025-02-15 09:00:00',2,'Simpanan pokok','sah'),(15,'SMP-20261101-015',2,2,'setor',525000.00,'2026-11-01 09:00:00',2,'Akumulasi simpanan wajib 21 bulan','sah'),(16,'SMP-20261101-016',2,3,'setor',275000.00,'2026-11-01 09:05:00',2,'Saldo simpanan sukarela','sah'),(17,'SMP-20240901-017',3,1,'setor',100000.00,'2024-09-01 09:00:00',2,'Simpanan pokok','sah'),(18,'SMP-20261102-018',3,2,'setor',650000.00,'2026-11-02 09:00:00',2,'Akumulasi simpanan wajib 26 bulan','sah'),(19,'SMP-20261102-019',3,3,'setor',310000.00,'2026-11-02 09:05:00',2,'Saldo simpanan sukarela','sah'),(20,'SMP-20250412-020',4,1,'setor',100000.00,'2025-04-12 09:00:00',2,'Simpanan pokok','sah'),(21,'SMP-20261103-021',4,2,'setor',475000.00,'2026-11-03 09:00:00',2,'Akumulasi simpanan wajib 19 bulan','sah'),(22,'SMP-20261103-022',4,3,'setor',450000.00,'2026-11-03 09:05:00',2,'Saldo simpanan sukarela','sah'),(23,'SMP-20250820-023',5,1,'setor',150000.00,'2025-08-20 09:00:00',2,'Simpanan pokok','sah'),(24,'SMP-20261104-024',5,2,'setor',375000.00,'2026-11-04 09:00:00',2,'Akumulasi simpanan wajib 15 bulan','sah'),(25,'SMP-20261104-025',5,3,'setor',620000.00,'2026-11-04 09:05:00',2,'Saldo simpanan sukarela','sah'),(26,'SMP-20250822-026',6,1,'setor',100000.00,'2025-08-22 09:00:00',2,'Simpanan pokok','sah'),(27,'SMP-20261105-027',6,2,'setor',375000.00,'2026-11-05 09:00:00',2,'Akumulasi simpanan wajib 15 bulan','sah'),(28,'SMP-20261105-028',6,3,'setor',510000.00,'2026-11-05 09:05:00',2,'Saldo simpanan sukarela','sah'),(29,'SMP-20250825-029',7,1,'setor',100000.00,'2025-08-25 09:00:00',2,'Simpanan pokok','sah'),(30,'SMP-20261106-030',7,2,'setor',375000.00,'2026-11-06 09:00:00',2,'Akumulasi simpanan wajib 15 bulan','sah'),(31,'SMP-20261106-031',7,3,'setor',740000.00,'2026-11-06 09:05:00',2,'Saldo simpanan sukarela','sah');
/*!40000 ALTER TABLE `simpanan` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Temporary table structure for view `v_omzet_bulanan`
--

DROP TABLE IF EXISTS `v_omzet_bulanan`;
/*!50001 DROP VIEW IF EXISTS `v_omzet_bulanan`*/;
SET @saved_cs_client     = @@character_set_client;
SET character_set_client = utf8;
/*!50001 CREATE VIEW `v_omzet_bulanan` AS SELECT
 1 AS `bulan`,
  1 AS `omzet`,
  1 AS `jumlah_transaksi` */;
SET character_set_client = @saved_cs_client;

--
-- Temporary table structure for view `v_saldo_simpanan`
--

DROP TABLE IF EXISTS `v_saldo_simpanan`;
/*!50001 DROP VIEW IF EXISTS `v_saldo_simpanan`*/;
SET @saved_cs_client     = @@character_set_client;
SET character_set_client = utf8;
/*!50001 CREATE VIEW `v_saldo_simpanan` AS SELECT
 1 AS `id_anggota`,
  1 AS `nama_jenis`,
  1 AS `saldo` */;
SET character_set_client = @saved_cs_client;

--
-- Temporary table structure for view `v_stok_menipis`
--

DROP TABLE IF EXISTS `v_stok_menipis`;
/*!50001 DROP VIEW IF EXISTS `v_stok_menipis`*/;
SET @saved_cs_client     = @@character_set_client;
SET character_set_client = utf8;
/*!50001 CREATE VIEW `v_stok_menipis` AS SELECT
 1 AS `id_barang`,
  1 AS `kode_barang`,
  1 AS `nama_barang`,
  1 AS `stok`,
  1 AS `stok_minimum` */;
SET character_set_client = @saved_cs_client;

--
-- Temporary table structure for view `v_tunggakan`
--

DROP TABLE IF EXISTS `v_tunggakan`;
/*!50001 DROP VIEW IF EXISTS `v_tunggakan`*/;
SET @saved_cs_client     = @@character_set_client;
SET character_set_client = utf8;
/*!50001 CREATE VIEW `v_tunggakan` AS SELECT
 1 AS `no_pinjaman`,
  1 AS `nama`,
  1 AS `angsuran_ke`,
  1 AS `tgl_jatuh_tempo`,
  1 AS `hari_terlambat`,
  1 AS `jumlah_tagihan` */;
SET character_set_client = @saved_cs_client;

--
-- Dumping routines for database 'koperasi_mahasiswa'
--

--
-- Final view structure for view `v_omzet_bulanan`
--

/*!50001 DROP VIEW IF EXISTS `v_omzet_bulanan`*/;
/*!50001 SET @saved_cs_client          = @@character_set_client */;
/*!50001 SET @saved_cs_results         = @@character_set_results */;
/*!50001 SET @saved_col_connection     = @@collation_connection */;
/*!50001 SET character_set_client      = utf8mb4 */;
/*!50001 SET character_set_results     = utf8mb4 */;
/*!50001 SET collation_connection      = utf8mb4_unicode_ci */;
/*!50001 CREATE ALGORITHM=UNDEFINED */
/*!50013 DEFINER=`root`@`localhost` SQL SECURITY DEFINER */
/*!50001 VIEW `v_omzet_bulanan` AS select date_format(`penjualan`.`tanggal`,'%Y-%m') AS `bulan`,sum(`penjualan`.`total`) AS `omzet`,count(0) AS `jumlah_transaksi` from `penjualan` where `penjualan`.`status` = 'selesai' group by date_format(`penjualan`.`tanggal`,'%Y-%m') */;
/*!50001 SET character_set_client      = @saved_cs_client */;
/*!50001 SET character_set_results     = @saved_cs_results */;
/*!50001 SET collation_connection      = @saved_col_connection */;

--
-- Final view structure for view `v_saldo_simpanan`
--

/*!50001 DROP VIEW IF EXISTS `v_saldo_simpanan`*/;
/*!50001 SET @saved_cs_client          = @@character_set_client */;
/*!50001 SET @saved_cs_results         = @@character_set_results */;
/*!50001 SET @saved_col_connection     = @@collation_connection */;
/*!50001 SET character_set_client      = utf8mb4 */;
/*!50001 SET character_set_results     = utf8mb4 */;
/*!50001 SET collation_connection      = utf8mb4_unicode_ci */;
/*!50001 CREATE ALGORITHM=UNDEFINED */
/*!50013 DEFINER=`root`@`localhost` SQL SECURITY DEFINER */
/*!50001 VIEW `v_saldo_simpanan` AS select `s`.`id_anggota` AS `id_anggota`,`j`.`nama_jenis` AS `nama_jenis`,sum(case when `s`.`tipe` = 'setor' then `s`.`nominal` else -`s`.`nominal` end) AS `saldo` from (`simpanan` `s` join `jenis_simpanan` `j` on(`j`.`id_jenis` = `s`.`id_jenis`)) where `s`.`status` = 'sah' group by `s`.`id_anggota`,`j`.`nama_jenis` */;
/*!50001 SET character_set_client      = @saved_cs_client */;
/*!50001 SET character_set_results     = @saved_cs_results */;
/*!50001 SET collation_connection      = @saved_col_connection */;

--
-- Final view structure for view `v_stok_menipis`
--

/*!50001 DROP VIEW IF EXISTS `v_stok_menipis`*/;
/*!50001 SET @saved_cs_client          = @@character_set_client */;
/*!50001 SET @saved_cs_results         = @@character_set_results */;
/*!50001 SET @saved_col_connection     = @@collation_connection */;
/*!50001 SET character_set_client      = utf8mb4 */;
/*!50001 SET character_set_results     = utf8mb4 */;
/*!50001 SET collation_connection      = utf8mb4_unicode_ci */;
/*!50001 CREATE ALGORITHM=UNDEFINED */
/*!50013 DEFINER=`root`@`localhost` SQL SECURITY DEFINER */
/*!50001 VIEW `v_stok_menipis` AS select `barang`.`id_barang` AS `id_barang`,`barang`.`kode_barang` AS `kode_barang`,`barang`.`nama_barang` AS `nama_barang`,`barang`.`stok` AS `stok`,`barang`.`stok_minimum` AS `stok_minimum` from `barang` where `barang`.`status` = 'aktif' and `barang`.`stok` <= `barang`.`stok_minimum` */;
/*!50001 SET character_set_client      = @saved_cs_client */;
/*!50001 SET character_set_results     = @saved_cs_results */;
/*!50001 SET collation_connection      = @saved_col_connection */;

--
-- Final view structure for view `v_tunggakan`
--

/*!50001 DROP VIEW IF EXISTS `v_tunggakan`*/;
/*!50001 SET @saved_cs_client          = @@character_set_client */;
/*!50001 SET @saved_cs_results         = @@character_set_results */;
/*!50001 SET @saved_col_connection     = @@collation_connection */;
/*!50001 SET character_set_client      = utf8mb4 */;
/*!50001 SET character_set_results     = utf8mb4 */;
/*!50001 SET collation_connection      = utf8mb4_unicode_ci */;
/*!50001 CREATE ALGORITHM=UNDEFINED */
/*!50013 DEFINER=`root`@`localhost` SQL SECURITY DEFINER */
/*!50001 VIEW `v_tunggakan` AS select `p`.`no_pinjaman` AS `no_pinjaman`,`a`.`nama` AS `nama`,`g`.`angsuran_ke` AS `angsuran_ke`,`g`.`tgl_jatuh_tempo` AS `tgl_jatuh_tempo`,to_days(curdate()) - to_days(`g`.`tgl_jatuh_tempo`) AS `hari_terlambat`,`g`.`jumlah_tagihan` AS `jumlah_tagihan` from ((`angsuran` `g` join `pinjaman` `p` on(`p`.`id_pinjaman` = `g`.`id_pinjaman`)) join `anggota` `a` on(`a`.`id_anggota` = `p`.`id_anggota`)) where `g`.`status` <> 'lunas' and `g`.`tgl_jatuh_tempo` < curdate() */;
/*!50001 SET character_set_client      = @saved_cs_client */;
/*!50001 SET character_set_results     = @saved_cs_results */;
/*!50001 SET collation_connection      = @saved_col_connection */;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2026-12-05 18:55:38
