import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import cors from 'cors';
import express from 'express';
import mysql from 'mysql2/promise';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DB_CONFIG = {
  host: process.env.DB_HOST || '127.0.0.1',
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'koperasi_mahasiswa',
  waitForConnections: true,
  connectionLimit: 10,
  multipleStatements: true,
};

const pool = mysql.createPool(DB_CONFIG);

const app = express();
app.use(cors());
app.use(express.json());

// Static UI presentation metadata mapped by kode_barang (keeps DB normalized per ERD)
const BARANG_UI_META = {
  'BRG-001': { namaPendek: 'Buku Tulis', deskripsi: 'Campus 58 Lembar • Garis', terjualBase: 312, iconKey: 'book' },
  'BRG-002': { namaPendek: 'Pulpen', deskripsi: 'Gel Hitam 0.5mm • Tinta Cepat Kering', terjualBase: 478, iconKey: 'pen' },
  'BRG-003': { namaPendek: 'Kaos Almamater', deskripsi: 'Katun Combed 24s • Ukuran L', terjualBase: 42, iconKey: 'shirt' },
  'BRG-004': { namaPendek: 'Air Mineral', deskripsi: 'Botol Dingin 600 ml', terjualBase: 395, iconKey: 'water' },
  'BRG-005': { namaPendek: 'Kopi Susu Dingin', deskripsi: 'Botol Kaca 250 ml • Gula Aren', terjualBase: 185, iconKey: 'coffee' },
  'BRG-006': { namaPendek: 'Kertas HVS A4 80gr', deskripsi: '500 Lembar • Sinar Dunia', terjualBase: 64, iconKey: 'paper' },
  'BRG-007': { namaPendek: 'Flashdisk 32 GB', deskripsi: 'USB 3.0 • Garansi Resmi', terjualBase: 37, iconKey: 'usb' },
  'BRG-008': { namaPendek: 'Totebag Koperasi', deskripsi: 'Kanvas Tebal • Resleting', terjualBase: 51, iconKey: 'bag' },
  'BRG-009': { namaPendek: 'Map Plastik Kancing', deskripsi: 'Ukuran F4 • Transparan', terjualBase: 124, iconKey: 'folder' },
  'BRG-010': { namaPendek: 'Roti Cokelat Kampus', deskripsi: 'Produk UMKM Mahasiswa • 70g', terjualBase: 168, iconKey: 'bread' },
};

const ROLE_DISPLAY = {
  ketua: 'Ketua Koperasi',
  bendahara: 'Bendahara Umum',
  kasir: 'Kasir Unit Usaha',
  gudang: 'Kepala Gudang & Stok',
  simpan_pinjam: 'Staf Kredit & Pinjaman',
  sekretaris: 'Sekretaris',
  admin: 'Pengurus Keanggotaan',
  pengawas: 'Ketua Koperasi',
};

const KATEGORI_KMS_TO_UI = {
  sop: 'SOP & Prosedur',
  pemasok: 'Pengetahuan Pemasok',
  produk: 'Produk & Pasar',
  lessons_learned: 'Lessons Learned',
  panduan_pengurus: 'Panduan Kepengurusan',
  faq: 'FAQ Anggota',
  regulasi: 'Peraturan & Referensi',
};

const KATEGORI_KMS_TO_DB = Object.fromEntries(
  Object.entries(KATEGORI_KMS_TO_UI).map(([k, v]) => [v, k])
);

const DOK_JENIS_TO_UI = {
  sop: 'Organisasi',
  surat_masuk: 'Surat-Menyurat',
  surat_keluar: 'Surat-Menyurat',
  notulen: 'Rapat (RAT)',
  kontrak_pinjaman: 'Transaksi',
  laporan: 'Pelaporan',
  lainnya: 'Transaksi',
};

const DOK_JENIS_TO_DB = {
  Organisasi: 'sop',
  Keanggotaan: 'lainnya',
  Transaksi: 'lainnya',
  'Surat-Menyurat': 'surat_keluar',
  'Rapat (RAT)': 'notulen',
  Pelaporan: 'laporan',
};

const PINJAMAN_STATUS_TO_UI = {
  diajukan: 'Diajukan',
  diverifikasi: 'Verifikasi Staf',
  disetujui: 'Persetujuan Pengurus',
  berjalan: 'Dicairkan',
  ditolak: 'Ditolak',
  lunas: 'Lunas',
  macet: 'Dicairkan',
};

const MONTHS_ID = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];

function fmtDateIndo(d) {
  if (!d) return '24 Nov 2026';
  const dt = new Date(d);
  if (Number.isNaN(dt.getTime())) return String(d);
  const dd = String(dt.getDate()).padStart(2, '0');
  return `${dd} ${MONTHS_ID[dt.getMonth()]} ${dt.getFullYear()}`;
}

function fmtDateTimeIndo(d) {
  if (!d) return '24 Nov 2026';
  const dt = new Date(d);
  if (Number.isNaN(dt.getTime())) return String(d);
  const hh = String(dt.getHours()).padStart(2, '0');
  const mm = String(dt.getMinutes()).padStart(2, '0');
  return `${fmtDateIndo(dt)} • ${hh}:${mm}`;
}

function parseNumericId(raw) {
  if (typeof raw === 'number') return raw;
  const m = String(raw || '').match(/(\d+)$/);
  return m ? Number(m[1]) : 1;
}

async function addLog(conn, idPengguna, aksi, tabel, idRecord, aliran, pesan) {
  await conn.query(
    'INSERT INTO log_aktivitas (id_pengguna, aksi, tabel, id_record, data_baru, waktu) VALUES (?, ?, ?, ?, ?, NOW())',
    [idPengguna || 1, aksi, tabel, idRecord || 0, JSON.stringify({ aliran, pesan })]
  );
}

// Health check
app.get('/api/health', async (_req, res) => {
  try {
    const [rows] = await pool.query('SELECT DATABASE() AS db, VERSION() AS version');
    const [tables] = await pool.query(
      "SELECT COUNT(*) AS cnt FROM information_schema.tables WHERE table_schema = DATABASE() AND table_type = 'BASE TABLE'"
    );
    res.json({
      ok: true,
      database: rows[0].db,
      version: rows[0].version,
      tableCount: tables[0].cnt,
    });
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

// Bootstrap entire integrated state directly from MySQL tables & MIS views
app.get('/api/bootstrap', async (_req, res) => {
  try {
    const [
      [penggunaRows],
      [anggotaRows],
      [saldoViewRows],
      [barangRows],
      [detailJualRows],
      [pemasokRows],
      [pembelianRows],
      [mutasiRows],
      [penjualanRows],
      [simpananRows],
      [pinjamanRows],
      [angsuranRows],
      [tunggakanViewRows],
      [dokumenRows],
      [jadwalRows],
      [kmsRows],
      [diskusiRows],
      [jawabanRows],
      [logRows],
      [shuRows],
    ] = await Promise.all([
      pool.query('SELECT * FROM pengguna ORDER BY id_pengguna'),
      pool.query('SELECT * FROM anggota ORDER BY id_anggota DESC'),
      pool.query('SELECT * FROM v_saldo_simpanan'),
      pool.query(
        'SELECT b.*, k.nama_kategori FROM barang b JOIN kategori_barang k ON k.id_kategori = b.id_kategori ORDER BY b.id_barang'
      ),
      pool.query(
        'SELECT dp.*, p.id_anggota, b.nama_barang, b.harga_beli, k.nama_kategori FROM detail_penjualan dp JOIN penjualan p ON p.id_penjualan = dp.id_penjualan JOIN barang b ON b.id_barang = dp.id_barang JOIN kategori_barang k ON k.id_kategori = b.id_kategori WHERE p.status = "selesai"'
      ),
      pool.query('SELECT * FROM pemasok ORDER BY id_pemasok'),
      pool.query(
        'SELECT pb.*, pm.nama_pemasok, dp.id_barang, b.nama_barang, dp.qty, dp.harga_beli FROM pembelian pb JOIN pemasok pm ON pm.id_pemasok = pb.id_pemasok LEFT JOIN detail_pembelian dp ON dp.id_pembelian = pb.id_pembelian LEFT JOIN barang b ON b.id_barang = dp.id_barang ORDER BY pb.id_pembelian DESC'
      ),
      pool.query(
        'SELECT m.*, b.nama_barang FROM mutasi_stok m JOIN barang b ON b.id_barang = m.id_barang ORDER BY m.id_mutasi DESC LIMIT 50'
      ),
      pool.query(
        'SELECT p.*, a.nama AS nama_anggota, u.nama AS nama_petugas FROM penjualan p LEFT JOIN anggota a ON a.id_anggota = p.id_anggota JOIN pengguna u ON u.id_pengguna = p.id_pengguna ORDER BY p.id_penjualan DESC'
      ),
      pool.query(
        'SELECT s.*, a.nama AS nama_anggota, j.nama_jenis, u.nama AS nama_petugas FROM simpanan s JOIN anggota a ON a.id_anggota = s.id_anggota JOIN jenis_simpanan j ON j.id_jenis = s.id_jenis JOIN pengguna u ON u.id_pengguna = s.id_pengguna ORDER BY s.tanggal DESC, s.id_simpanan DESC'
      ),
      pool.query(
        'SELECT p.*, a.nama AS nama_anggota, a.nim, a.prodi FROM pinjaman p JOIN anggota a ON a.id_anggota = p.id_anggota ORDER BY p.id_pinjaman DESC'
      ),
      pool.query('SELECT * FROM angsuran ORDER BY id_pinjaman, angsuran_ke'),
      pool.query('SELECT * FROM v_tunggakan'),
      pool.query(
        'SELECT d.*, u.nama AS nama_pembuat, u.role AS role_pembuat FROM dokumen d JOIN pengguna u ON u.id_pengguna = d.id_pengguna ORDER BY d.id_dokumen DESC'
      ),
      pool.query('SELECT * FROM jadwal_rapat ORDER BY id_rapat DESC'),
      pool.query(
        'SELECT k.*, u.nama AS nama_penulis FROM pengetahuan k JOIN pengguna u ON u.id_pengguna = k.id_penulis ORDER BY k.id_pengetahuan DESC'
      ),
      pool.query(
        'SELECT d.*, u.nama AS nama_penanya, u.role AS role_penanya FROM diskusi_kms d JOIN pengguna u ON u.id_pengguna = d.id_penanya ORDER BY d.id_diskusi DESC'
      ),
      pool.query(
        'SELECT j.*, u.nama AS nama_penjawab, u.role AS role_penjawab FROM jawaban_diskusi_kms j JOIN pengguna u ON u.id_pengguna = j.id_penjawab ORDER BY j.id_jawaban ASC'
      ),
      pool.query(
        'SELECT l.*, u.nama AS nama_pengguna FROM log_aktivitas l JOIN pengguna u ON u.id_pengguna = l.id_pengguna ORDER BY l.id_log DESC LIMIT 40'
      ),
      pool.query('SELECT * FROM shu WHERE tahun = 2026'),
    ]);

    // Map savings balance from v_saldo_simpanan
    const saldoByAnggota = {};
    for (const r of saldoViewRows) {
      if (!saldoByAnggota[r.id_anggota]) {
        saldoByAnggota[r.id_anggota] = { pokok: 0, wajib: 0, sukarela: 0 };
      }
      saldoByAnggota[r.id_anggota][r.nama_jenis] = Number(r.saldo || 0);
    }

    // Overdue lookup
    const overdueAnggotaIds = new Set();
    const overdueMap = {};
    for (const t of tunggakanViewRows) {
      overdueMap[`${t.no_pinjaman}_${t.angsuran_ke}`] = Number(t.hari_terlambat || 0);
    }
    for (const a of angsuranRows) {
      if (a.status === 'terlambat') {
        const pinj = pinjamanRows.find((p) => p.id_pinjaman === a.id_pinjaman);
        if (pinj) overdueAnggotaIds.add(pinj.id_anggota);
      }
    }

    // Member shopping baseline + live penjualan additions
    const BASE_BELANJA = { 1: 1850000, 2: 1240000, 3: 980000, 4: 1560000, 5: 2262100, 6: 1920000, 7: 2180000 };
    const extraBelanjaByAnggota = {};
    for (const p of penjualanRows) {
      if (p.id_anggota && p.status === 'selesai') {
        extraBelanjaByAnggota[p.id_anggota] = (extraBelanjaByAnggota[p.id_anggota] || 0) + Number(p.total);
      }
    }

    // Running saldo per anggota for simpanan history display
    const runningTotals = {};
    const sortedAscSimpanan = [...simpananRows].reverse();
    const saldoAfterById = {};
    for (const s of sortedAscSimpanan) {
      const prev = runningTotals[s.id_anggota] || 0;
      const next = s.tipe === 'setor' ? prev + Number(s.nominal) : prev - Number(s.nominal);
      runningTotals[s.id_anggota] = next;
      saldoAfterById[s.id_simpanan] = next;
    }

    const anggota = anggotaRows.map((a) => {
      const s = saldoByAnggota[a.id_anggota] || { pokok: 0, wajib: 0, sukarela: 0 };
      const daftarDate = new Date(a.tgl_daftar);
      const months = Math.max(
        1,
        (2026 - daftarDate.getFullYear()) * 12 + (11 - daftarDate.getMonth())
      );
      return {
        id: `ANG-${String(a.id_anggota).padStart(3, '0')}`,
        dbId: a.id_anggota,
        noAnggota: a.no_anggota,
        nim: a.nim,
        nama: a.nama,
        prodi: a.prodi || 'Teknik Informatika',
        angkatan: String(a.angkatan || '2024'),
        noHp: a.no_hp || '',
        email: a.email || '',
        alamat: a.alamat || '',
        tglDaftar: new Date(a.tgl_daftar).toISOString().slice(0, 10),
        status: a.status === 'aktif' ? 'Aktif' : a.status === 'keluar' ? 'Keluar' : 'Pasif',
        simpananPokok: s.pokok,
        simpananWajib: s.wajib,
        simpananSukarela: s.sukarela,
        bulanWajibTerbayar: Math.round(s.wajib / 25000),
        lamaKeanggotaanBulan: months,
        adaTunggakan: overdueAnggotaIds.has(a.id_anggota),
        totalBelanjaTahunIni:
          (BASE_BELANJA[a.id_anggota] || 0) + (extraBelanjaByAnggota[a.id_anggota] || 0),
      };
    });

    // Sold quantity from detail_penjualan
    const soldMap = {};
    for (const dp of detailJualRows) {
      soldMap[dp.id_barang] = (soldMap[dp.id_barang] || 0) + Number(dp.qty);
    }

    const barang = barangRows.map((b) => {
      const meta = BARANG_UI_META[b.kode_barang] || {
        namaPendek: b.nama_barang.split(' ').slice(0, 3).join(' '),
        deskripsi: `${b.nama_kategori} • Satuan ${b.satuan}`,
        terjualBase: 0,
        iconKey:
          b.nama_kategori === 'Alat Tulis'
            ? 'book'
            : b.nama_kategori === 'Minuman & Camilan'
            ? 'coffee'
            : b.nama_kategori === 'Elektronik'
            ? 'usb'
            : 'bag',
      };
      return {
        id: `BRG-${String(b.id_barang).padStart(3, '0')}`,
        dbId: b.id_barang,
        kode: b.kode_barang,
        nama: b.nama_barang,
        namaPendek: meta.namaPendek,
        deskripsi: meta.deskripsi,
        kategori: b.nama_kategori,
        hargaBeli: Number(b.harga_beli),
        hargaJual: Number(b.harga_jual),
        stok: Number(b.stok),
        stokMinimum: Number(b.stok_minimum),
        terjualBulanIni: meta.terjualBase + (soldMap[b.id_barang] || 0),
        iconKey: meta.iconKey,
      };
    });

    const pemasok = pemasokRows.map((p) => {
      const parts = String(p.catatan || '').split('|').map((x) => x.trim());
      return {
        id: `SUP-${String(p.id_pemasok).padStart(2, '0')}`,
        dbId: p.id_pemasok,
        nama: p.nama_pemasok,
        kategori: parts[0] || 'Alat Tulis',
        kontak: p.kontak || p.alamat || '',
        leadTimeHari: Number((parts[1] || '2').replace(/\D/g, '')) || 2,
        ketepatanPersen: Number((parts[2] || '95').replace(/\D/g, '')) || 95,
        ratingHarga: parts[3] || 'Kompetitif',
      };
    });

    const pembelian = pembelianRows.map((pb) => ({
      id: `PO-${pb.id_pembelian}`,
      dbId: pb.id_pembelian,
      noFaktur: pb.no_faktur,
      idPemasok: `SUP-${String(pb.id_pemasok).padStart(2, '0')}`,
      namaPemasok: pb.nama_pemasok,
      idBarang: `BRG-${String(pb.id_barang || 1).padStart(3, '0')}`,
      namaBarang: pb.nama_barang || 'Barang Koperasi',
      qty: Number(pb.qty || 0),
      hargaBeli: Number(pb.harga_beli || 0),
      total: Number(pb.total || 0),
      tanggal: fmtDateIndo(pb.tanggal),
      status: pb.status === 'diterima' ? 'Diterima' : 'Dipesan',
    }));

    const mutasiStok = mutasiRows.map((m) => ({
      id: `MUT-${m.id_mutasi}`,
      idBarang: `BRG-${String(m.id_barang).padStart(3, '0')}`,
      namaBarang: m.nama_barang,
      jenis: m.jenis === 'masuk' ? 'Masuk' : m.jenis === 'keluar' ? 'Keluar' : 'Opname',
      qty: Number(m.qty),
      refTipe:
        m.ref_tipe === 'penjualan'
          ? 'Penjualan'
          : m.ref_tipe === 'pembelian'
          ? 'Pembelian'
          : 'Opname',
      refId: m.keterangan || `#${m.ref_id || m.id_mutasi}`,
      tanggal: fmtDateIndo(m.tanggal),
    }));

    const penjualan = penjualanRows.map((p) => {
      const items = detailJualRows
        .filter((d) => d.id_penjualan === p.id_penjualan)
        .map((d) => ({
          idBarang: `BRG-${String(d.id_barang).padStart(3, '0')}`,
          namaBarang: d.nama_barang,
          qty: Number(d.qty),
          hargaSatuan: Number(d.harga_satuan),
          subtotal: Number(d.subtotal),
        }));
      return {
        id: `SL-${p.id_penjualan}`,
        noNota: p.no_nota,
        tanggal: fmtDateTimeIndo(p.tanggal),
        idAnggota: p.id_anggota ? `ANG-${String(p.id_anggota).padStart(3, '0')}` : null,
        namaPembeli: p.nama_anggota || 'Pembeli Umum (Non-Anggota)',
        petugas: p.nama_petugas,
        items,
        subtotal: Number(p.subtotal),
        diskon: Number(p.diskon),
        total: Number(p.total),
        metodeBayar:
          p.metode_bayar === 'qris'
            ? 'QRIS'
            : p.metode_bayar === 'potong_simpanan'
            ? 'Potong Saldo Simpanan'
            : 'Tunai',
        status: 'Lunas',
      };
    });

    const simpanan = simpananRows.map((s) => ({
      id: `SMP-${s.id_simpanan}`,
      noBukti: s.no_bukti,
      idAnggota: `ANG-${String(s.id_anggota).padStart(3, '0')}`,
      namaAnggota: s.nama_anggota,
      jenisSimpanan:
        s.nama_jenis === 'pokok'
          ? 'Simpanan Pokok'
          : s.nama_jenis === 'wajib'
          ? 'Simpanan Wajib'
          : 'Simpanan Sukarela',
      tipe: s.tipe === 'setor' ? 'Setor' : 'Tarik',
      nominal: Number(s.nominal),
      saldoSetelah: saldoAfterById[s.id_simpanan] ?? Number(s.nominal),
      tanggal: fmtDateIndo(s.tanggal),
      keterangan: s.keterangan || '',
      petugas: s.nama_petugas,
      status: s.status === 'sah' ? 'Berhasil' : 'Verifikasi',
    }));

    const pinjaman = pinjamanRows.map((p) => {
      const pokokBulan = Math.round(Number(p.jumlah_pokok) / Number(p.tenor_bulan));
      const angs = angsuranRows
        .filter((a) => a.id_pinjaman === p.id_pinjaman)
        .map((a) => {
          const jt = new Date(a.tgl_jatuh_tempo);
          const lbl = `Ke-${a.angsuran_ke} (${MONTHS_ID[jt.getMonth()]} ${jt.getFullYear()})`;
          const tagihan = Number(a.jumlah_tagihan);
          const margin = Math.max(0, tagihan - pokokBulan);
          const sisa = Math.max(0, Number(p.jumlah_pokok) - pokokBulan * a.angsuran_ke);
          const late = overdueMap[`${p.no_pinjaman}_${a.angsuran_ke}`];
          return {
            angsuranKe: a.angsuran_ke,
            bulanLabel: lbl,
            tglJatuhTempo: fmtDateIndo(a.tgl_jatuh_tempo),
            pokok: pokokBulan,
            margin,
            jumlahTagihan: tagihan,
            sisaPokok: a.angsuran_ke === p.tenor_bulan ? 0 : sisa,
            status:
              a.status === 'lunas'
                ? 'Lunas'
                : a.status === 'terlambat'
                ? 'Menunggak'
                : 'Belum Bayar',
            hariTerlambat: a.status === 'terlambat' ? late || 1 : undefined,
          };
        });

      return {
        id: `PIN-${p.id_pinjaman}`,
        dbId: p.id_pinjaman,
        noPinjaman: p.no_pinjaman,
        idAnggota: `ANG-${String(p.id_anggota).padStart(3, '0')}`,
        namaAnggota: p.nama_anggota,
        nimAnggota: p.nim,
        prodiAnggota: p.prodi || 'Teknik Informatika',
        jumlahPokok: Number(p.jumlah_pokok),
        tenorBulan: Number(p.tenor_bulan),
        marginPersenPerBulan: Number(p.margin_persen),
        tujuan: p.tujuan || '',
        dokumenPendukung: p.catatan || 'KTM_dan_Surat_Keterangan_Aktif.pdf',
        adaSuratPenjamin: p.status !== 'diverifikasi',
        tglPengajuan: fmtDateIndo(p.tgl_pengajuan),
        status: PINJAMAN_STATUS_TO_UI[p.status] || 'Verifikasi Staf',
        angsuran: angs,
      };
    });

    const kmsDocIds = new Set(kmsRows.map((k) => k.id_dokumen).filter(Boolean));
    const dokumen = dokumenRows.map((d) => ({
      id: `DOC-${d.id_dokumen}`,
      dbId: d.id_dokumen,
      nomorDokumen: d.nomor || `DOC-${d.id_dokumen}`,
      jenis:
        d.ref_tipe === 'keanggotaan'
          ? 'Keanggotaan'
          : DOK_JENIS_TO_UI[d.jenis] || 'Transaksi',
      judul: d.judul,
      ringkasan: d.file_path ? `Berkas: ${d.file_path} • Ref: ${d.ref_tipe || 'manual'}` : d.judul,
      kontenDetail: `Nomor: ${d.nomor || '-'}\nJudul: ${d.judul}\nTanggal: ${fmtDateIndo(d.tanggal)}\nBerkas: ${d.file_path || '-'}\nStatus: ${d.status}`,
      tanggal: fmtDateIndo(d.tanggal),
      pembuat: `${d.nama_pembuat} (${ROLE_DISPLAY[d.role_pembuat] || d.role_pembuat})`,
      status:
        d.status === 'draft'
          ? 'Menunggu TTD Digital'
          : 'Disetujui',
      sumberIntegrasi:
        ['penjualan', 'simpanan', 'pinjaman', 'pembelian', 'keanggotaan'].includes(d.ref_tipe)
          ? 'TPS → OAS'
          : d.ref_tipe === 'laporan'
          ? 'MIS → OAS'
          : 'Manual OAS',
      diarsipkanKeKMS: kmsDocIds.has(d.id_dokumen) || d.status === 'arsip',
    }));

    const jadwalRapat = jadwalRows.map((r) => ({
      id: `RPT-${r.id_rapat}`,
      judul: r.judul,
      tanggal: r.tanggal,
      waktu: r.waktu,
      lokasi: r.lokasi,
      peserta: r.peserta,
      tipe: r.tipe,
    }));

    const kms = kmsRows.map((k) => ({
      id: `KMS-${k.id_pengetahuan}`,
      judul: k.judul,
      kategori: KATEGORI_KMS_TO_UI[k.kategori] || 'SOP & Prosedur',
      ringkasan: String(k.isi || '').split('\n')[0].slice(0, 140),
      isi: k.isi,
      tags: String(k.tag || 'Pengetahuan')
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean),
      penulis: k.nama_penulis,
      periode: '2026/2027',
      tanggal: fmtDateIndo(k.tgl_dibuat),
      sumberIntegrasi: k.id_dokumen
        ? 'OAS → KMS'
        : String(k.tag || '').includes('MIS')
        ? 'MIS → KMS'
        : 'Manual KMS',
      idDokumenSumber: k.id_dokumen ? `DOC-${k.id_dokumen}` : undefined,
      views: 65 + (k.id_pengetahuan * 13) % 140,
    }));

    const diskusiKms = diskusiRows.map((d) => ({
      id: `DSK-${d.id_diskusi}`,
      dbId: d.id_diskusi,
      pertanyaan: d.pertanyaan,
      penanya: d.nama_penanya,
      rolePenanya: ROLE_DISPLAY[d.role_penanya] || d.role_penanya,
      tanggal: fmtDateIndo(d.tanggal),
      jawaban: jawabanRows
        .filter((j) => j.id_diskusi === d.id_diskusi)
        .map((j) => ({
          penjawab: j.nama_penjawab,
          role: ROLE_DISPLAY[j.role_penjawab] || j.role_penjawab,
          isi: j.isi,
          tanggal: fmtDateIndo(j.tanggal),
        })),
    }));

    const logs = logRows.map((l) => {
      let parsed = { aliran: 'TPS', pesan: `${l.aksi} pada tabel ${l.tabel}` };
      try {
        if (l.data_baru) parsed = JSON.parse(l.data_baru);
      } catch {
        // fallback
      }
      return {
        id: `LOG-${l.id_log}`,
        waktu: fmtDateTimeIndo(l.waktu),
        pengguna: l.nama_pengguna,
        aliran: (parsed.aliran || 'TPS').replace('->', '→'),
        aksi: parsed.pesan || `${l.aksi} ${l.tabel}`,
        tabel: String(l.tabel || '').toUpperCase(),
      };
    });

    // Compute live deltas beyond initial seed so MIS KPIs start exactly at Figma numbers & react to live DB writes!
    const livePenjualan = penjualanRows.filter((p) => p.id_penjualan > 1 && p.status === 'selesai');
    const deltaOmzet = livePenjualan.reduce((s, p) => s + Number(p.total), 0);

    const liveDetailJual = detailJualRows.filter((d) => d.id_penjualan > 1);
    const deltaHpp = liveDetailJual.reduce((s, d) => s + Number(d.harga_beli) * Number(d.qty), 0);
    const deltaKategori = {};
    for (const d of liveDetailJual) {
      deltaKategori[d.nama_kategori] = (deltaKategori[d.nama_kategori] || 0) + Number(d.subtotal);
    }

    const liveSimp = simpananRows.filter((s) => s.id_simpanan > 31 && s.status === 'sah');
    let deltaSimpananPokok = 0;
    let deltaSimpananWajib = 0;
    let deltaSimpananSukarela = 0;
    for (const s of liveSimp) {
      const sign = s.tipe === 'setor' ? 1 : -1;
      const val = sign * Number(s.nominal);
      if (s.nama_jenis === 'pokok') deltaSimpananPokok += val;
      if (s.nama_jenis === 'wajib') deltaSimpananWajib += val;
      if (s.nama_jenis === 'sukarela') deltaSimpananSukarela += val;
    }

    const liveAnggota = anggotaRows.filter((a) => a.id_anggota > 7);
    const deltaAnggota = liveAnggota.length;
    const deltaProdi = {};
    for (const a of liveAnggota) {
      deltaProdi[a.prodi] = (deltaProdi[a.prodi] || 0) + 1;
    }

    const liveDisbursed = pinjamanRows.filter(
      (p) => (p.id_pinjaman === 1 || p.id_pinjaman > 4) && p.status === 'berjalan'
    );
    const deltaPinjamanBeredar = liveDisbursed.reduce((s, p) => s + Number(p.jumlah_pokok), 0);

    const livePaidInst = angsuranRows.filter(
      (a) => a.status === 'lunas' && a.tgl_bayar && new Date(a.tgl_bayar) >= new Date('2026-11-24')
    );
    const deltaJasaPinjaman = livePaidInst.reduce((s, a) => s + Math.round(Number(a.jumlah_tagihan) * 0.12), 0);

    const livePoReceived = pembelianRows.filter((pb) => pb.id_pembelian > 1 && pb.status === 'diterima');
    const deltaNilaiPersediaan =
      livePoReceived.reduce((s, pb) => s + Number(pb.total), 0) - deltaHpp;

    res.json({
      pengguna: penggunaRows.map((u) => ({
        id: `USR-${String(u.id_pengguna).padStart(2, '0')}`,
        dbId: u.id_pengguna,
        username: u.username,
        nama: u.nama,
        initials: u.nama
          .split(' ')
          .slice(0, 2)
          .map((w) => w[0])
          .join('')
          .toUpperCase(),
        role: ROLE_DISPLAY[u.role] || 'Ketua Koperasi',
      })),
      state: {
        anggota,
        barang,
        pemasok,
        pembelian,
        mutasiStok,
        penjualan,
        simpanan,
        pinjaman,
        dokumen,
        jadwalRapat,
        kms,
        diskusiKms,
        logs,
        shuRows,
        deltaOmzet,
        deltaHpp,
        deltaJasaPinjaman,
        deltaSimpananPokok,
        deltaSimpananWajib,
        deltaSimpananSukarela,
        deltaPinjamanBeredar,
        deltaAnggota,
        deltaKategori,
        deltaProdi,
        deltaNilaiPersediaan,
      },
    });
  } catch (err) {
    console.error('Bootstrap error:', err);
    res.status(500).json({ error: err.message });
  }
});

// ==================== TPS: PENJUALAN ====================
app.post('/api/penjualan', async (req, res) => {
  const conn = await pool.getConnection();
  try {
    const { idAnggota, items, metodeBayar, idPengguna = 3 } = req.body;
    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ error: 'Keranjang belanja kosong' });
    }

    await conn.beginTransaction();
    const anggotaDbId = idAnggota ? parseNumericId(idAnggota) : null;
    const subtotal = items.reduce((s, i) => s + Number(i.subtotal), 0);
    const diskon = anggotaDbId ? Math.round(subtotal * 0.05) : 0;
    const total = subtotal - diskon;

    const metodeDb =
      metodeBayar === 'QRIS'
        ? 'qris'
        : metodeBayar === 'Potong Saldo Simpanan'
        ? 'potong_simpanan'
        : 'tunai';

    const [[cntRow]] = await conn.query('SELECT COUNT(*) AS cnt FROM penjualan');
    const noNota = `#KOP-20261124-${String(cntRow.cnt + 17).padStart(3, '0')}`;

    const [saleRes] = await conn.query(
      'INSERT INTO penjualan (no_nota, tanggal, id_anggota, id_pengguna, subtotal, diskon, total, metode_bayar, status) VALUES (?, NOW(), ?, ?, ?, ?, ?, ?, "selesai")',
      [noNota, anggotaDbId, parseNumericId(idPengguna), subtotal, diskon, total, metodeDb]
    );
    const idPenjualan = saleRes.insertId;

    for (const item of items) {
      const idBarang = parseNumericId(item.idBarang);
      await conn.query(
        'INSERT INTO detail_penjualan (id_penjualan, id_barang, qty, harga_satuan, subtotal) VALUES (?, ?, ?, ?, ?)',
        [idPenjualan, idBarang, item.qty, item.hargaSatuan, item.subtotal]
      );
      await conn.query('UPDATE barang SET stok = GREATEST(0, stok - ?) WHERE id_barang = ?', [
        item.qty,
        idBarang,
      ]);
      const [[bRow]] = await conn.query('SELECT stok FROM barang WHERE id_barang = ?', [idBarang]);
      await conn.query(
        'INSERT INTO mutasi_stok (id_barang, jenis, qty, stok_sesudah, ref_tipe, ref_id, tanggal, id_pengguna, keterangan) VALUES (?, "keluar", ?, ?, "penjualan", ?, NOW(), ?, ?)',
        [idBarang, item.qty, bRow.stok, idPenjualan, parseNumericId(idPengguna), noNota]
      );
    }

    if (metodeDb === 'potong_simpanan' && anggotaDbId) {
      const noBukti = `SMP-POS-${String(idPenjualan).padStart(3, '0')}`;
      await conn.query(
        'INSERT INTO simpanan (no_bukti, id_anggota, id_jenis, tipe, nominal, tanggal, id_pengguna, keterangan, status) VALUES (?, ?, 3, "tarik", ?, NOW(), ?, ?, "sah")',
        [noBukti, anggotaDbId, total, parseNumericId(idPengguna), `Pembayaran belanja ${noNota}`]
      );
    }

    await conn.query(
      'INSERT INTO kas (tanggal, jenis, kategori, nominal, keterangan, ref_tipe, ref_id, id_pengguna) VALUES (NOW(), "masuk", "penjualan", ?, ?, "penjualan", ?, ?)',
      [total, `Penjualan toko ${noNota} (${metodeBayar})`, idPenjualan, parseNumericId(idPengguna)]
    );

    let namaPembeli = 'Pembeli Umum (Non-Anggota)';
    if (anggotaDbId) {
      const [[aRow]] = await conn.query('SELECT nama FROM anggota WHERE id_anggota = ?', [anggotaDbId]);
      if (aRow) namaPembeli = aRow.nama;
    }

    await conn.query(
      'INSERT INTO dokumen (jenis, nomor, judul, tanggal, file_path, ref_tipe, ref_id, id_pengguna, status) VALUES ("lainnya", ?, ?, CURDATE(), ?, "penjualan", ?, ?, "disetujui")',
      [
        noNota,
        `Nota Penjualan Toko — ${namaPembeli} (Rp ${total.toLocaleString('id-ID')})`,
        `/arsip/nota-${idPenjualan}.pdf`,
        idPenjualan,
        parseNumericId(idPengguna),
      ]
    );

    await addLog(
      conn,
      parseNumericId(idPengguna),
      'insert',
      'penjualan',
      idPenjualan,
      'TPS -> OAS',
      `Nota ${noNota} (Rp ${total.toLocaleString('id-ID')}) tersimpan di MySQL, stok & MIS diperbarui otomatis`
    );

    await conn.commit();
    res.json({ ok: true, idPenjualan, noNota, subtotal, diskon, total, namaPembeli });
  } catch (err) {
    await conn.rollback();
    res.status(500).json({ error: err.message });
  } finally {
    conn.release();
  }
});

// ==================== TPS: ANGGOTA BARU ====================
app.post('/api/anggota', async (req, res) => {
  const conn = await pool.getConnection();
  try {
    const { nim, nama, prodi, angkatan, noHp, email, alamat, simpananPokok, idPengguna = 7 } = req.body;
    await conn.beginTransaction();

    const [[cntRow]] = await conn.query('SELECT COUNT(*) AS cnt FROM anggota');
    const noAnggota = `KOP-2026-${String(336 + cntRow.cnt).padStart(4, '0')}`;

    const [angRes] = await conn.query(
      'INSERT INTO anggota (no_anggota, nim, nama, prodi, angkatan, no_hp, email, alamat, tgl_daftar, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?, CURDATE(), "aktif")',
      [noAnggota, nim, nama, prodi, Number(angkatan || 2024), noHp, email, alamat]
    );
    const idAnggota = angRes.insertId;

    const noBukti = `SMP-REG-${String(idAnggota).padStart(4, '0')}`;
    await conn.query(
      'INSERT INTO simpanan (no_bukti, id_anggota, id_jenis, tipe, nominal, tanggal, id_pengguna, keterangan, status) VALUES (?, ?, 1, "setor", ?, NOW(), ?, "Setoran Simpanan Pokok pendaftaran anggota baru", "sah")',
      [noBukti, idAnggota, simpananPokok, parseNumericId(idPengguna)]
    );

    await conn.query(
      'INSERT INTO kas (tanggal, jenis, kategori, nominal, keterangan, ref_tipe, ref_id, id_pengguna) VALUES (NOW(), "masuk", "simpanan", ?, ?, "simpanan", ?, ?)',
      [simpananPokok, `Simpanan pokok anggota baru ${nama}`, idAnggota, parseNumericId(idPengguna)]
    );

    await conn.query(
      'INSERT INTO shu (tahun, id_anggota, jasa_simpanan, jasa_transaksi, total_shu) VALUES (2026, ?, 0, 0, 0)',
      [idAnggota]
    );

    await conn.query(
      'INSERT INTO dokumen (jenis, nomor, judul, tanggal, file_path, ref_tipe, ref_id, id_pengguna, status) VALUES ("lainnya", ?, ?, CURDATE(), ?, "keanggotaan", ?, ?, "disetujui")',
      [
        noAnggota,
        `Kartu Anggota & Formulir — ${nama} (${nim})`,
        `/arsip/kartu-${noAnggota}.pdf`,
        idAnggota,
        parseNumericId(idPengguna),
      ]
    );

    await addLog(
      conn,
      parseNumericId(idPengguna),
      'insert',
      'anggota',
      idAnggota,
      'TPS -> OAS',
      `Anggota baru ${nama} (${noAnggota}) disimpan ke MySQL & Kartu Anggota diterbitkan di OAS`
    );

    await conn.commit();
    res.json({ ok: true, idAnggota, noAnggota });
  } catch (err) {
    await conn.rollback();
    res.status(500).json({ error: err.message });
  } finally {
    conn.release();
  }
});

// ==================== TPS: SIMPANAN ====================
app.post('/api/simpanan', async (req, res) => {
  const conn = await pool.getConnection();
  try {
    const { idAnggota, tipe, jenisSimpanan, nominal, keterangan, idPengguna = 2 } = req.body;
    const anggotaDbId = parseNumericId(idAnggota);
    const idJenis = jenisSimpanan === 'Simpanan Pokok' ? 1 : jenisSimpanan === 'Simpanan Wajib' ? 2 : 3;
    const tipeDb = tipe === 'Tarik' ? 'tarik' : 'setor';
    const noBukti = `SMP-${Date.now().toString().slice(-8)}`;

    await conn.beginTransaction();
    const [smpRes] = await conn.query(
      'INSERT INTO simpanan (no_bukti, id_anggota, id_jenis, tipe, nominal, tanggal, id_pengguna, keterangan, status) VALUES (?, ?, ?, ?, ?, NOW(), ?, ?, "sah")',
      [noBukti, anggotaDbId, idJenis, tipeDb, nominal, parseNumericId(idPengguna), keterangan || '']
    );
    const idSimpanan = smpRes.insertId;

    await conn.query(
      'INSERT INTO kas (tanggal, jenis, kategori, nominal, keterangan, ref_tipe, ref_id, id_pengguna) VALUES (NOW(), ?, "simpanan", ?, ?, "simpanan", ?, ?)',
      [tipeDb === 'setor' ? 'masuk' : 'keluar', nominal, `${tipe} ${jenisSimpanan} (${noBukti})`, idSimpanan, parseNumericId(idPengguna)]
    );

    const [[aRow]] = await conn.query('SELECT nama FROM anggota WHERE id_anggota = ?', [anggotaDbId]);
    await conn.query(
      'INSERT INTO dokumen (jenis, nomor, judul, tanggal, file_path, ref_tipe, ref_id, id_pengguna, status) VALUES ("lainnya", ?, ?, CURDATE(), ?, "simpanan", ?, ?, "disetujui")',
      [
        noBukti,
        `Bukti ${tipe} ${jenisSimpanan} — ${aRow?.nama || 'Anggota'}`,
        `/arsip/${noBukti}.pdf`,
        idSimpanan,
        parseNumericId(idPengguna),
      ]
    );

    await addLog(
      conn,
      parseNumericId(idPengguna),
      'insert',
      'simpanan',
      idSimpanan,
      'TPS -> OAS',
      `${tipe} ${jenisSimpanan} Rp ${Number(nominal).toLocaleString('id-ID')} (${aRow?.nama || ''}) tersimpan ke MySQL`
    );

    await conn.commit();
    res.json({ ok: true, idSimpanan, noBukti });
  } catch (err) {
    await conn.rollback();
    res.status(500).json({ error: err.message });
  } finally {
    conn.release();
  }
});

// ==================== TPS: PINJAMAN & ANGSURAN ====================
app.post('/api/pinjaman', async (req, res) => {
  const conn = await pool.getConnection();
  try {
    const { idAnggota, jumlahPokok, tenorBulan, tujuan, dokumenPendukung, submitToPengurus, idPengguna = 5 } =
      req.body;
    await conn.beginTransaction();

    const [[cntRow]] = await conn.query('SELECT COUNT(*) AS cnt FROM pinjaman');
    const noPinjaman = `#PIN-2026-0${85 + cntRow.cnt}`;
    const marginPersen = 1.5;
    const totalMargin = Math.round(((jumlahPokok * marginPersen) / 100) * tenorBulan);
    const totalKembali = jumlahPokok + totalMargin;
    const statusDb = submitToPengurus ? 'disetujui' : 'diverifikasi';

    const [pinRes] = await conn.query(
      'INSERT INTO pinjaman (no_pinjaman, id_anggota, jumlah_pokok, tenor_bulan, margin_persen, total_kembali, tujuan, tgl_pengajuan, status, id_staf, catatan) VALUES (?, ?, ?, ?, ?, ?, ?, CURDATE(), ?, ?, ?)',
      [
        noPinjaman,
        parseNumericId(idAnggota),
        jumlahPokok,
        tenorBulan,
        marginPersen,
        totalKembali,
        tujuan,
        statusDb,
        parseNumericId(idPengguna),
        dokumenPendukung || 'Berkas_Pinjaman.pdf',
      ]
    );
    const idPinjaman = pinRes.insertId;

    const cicilan = Math.round(totalKembali / tenorBulan);
    for (let i = 1; i <= tenorBulan; i++) {
      await conn.query(
        'INSERT INTO angsuran (id_pinjaman, angsuran_ke, tgl_jatuh_tempo, jumlah_tagihan, jumlah_bayar, status) VALUES (?, ?, DATE_ADD(CURDATE(), INTERVAL ? MONTH), ?, 0, "belum")',
        [idPinjaman, i, i, cicilan]
      );
    }

    await addLog(
      conn,
      parseNumericId(idPengguna),
      'insert',
      'pinjaman',
      idPinjaman,
      'TPS',
      `Pengajuan pinjaman ${noPinjaman} (Rp ${Number(jumlahPokok).toLocaleString('id-ID')}) tersimpan di MySQL`
    );

    await conn.commit();
    res.json({ ok: true, idPinjaman, noPinjaman });
  } catch (err) {
    await conn.rollback();
    res.status(500).json({ error: err.message });
  } finally {
    conn.release();
  }
});

app.post('/api/pinjaman/:id/setujui', async (req, res) => {
  const conn = await pool.getConnection();
  try {
    const idPinjaman = parseNumericId(req.params.id);
    const idPengguna = parseNumericId(req.body.idPengguna || 1);
    await conn.beginTransaction();

    await conn.query(
      'UPDATE pinjaman SET status = "disetujui", id_penyetuju = ? WHERE id_pinjaman = ?',
      [idPengguna, idPinjaman]
    );
    const [[pRow]] = await conn.query(
      'SELECT p.*, a.nama FROM pinjaman p JOIN anggota a ON a.id_anggota = p.id_anggota WHERE p.id_pinjaman = ?',
      [idPinjaman]
    );

    await conn.query(
      'INSERT INTO dokumen (jenis, nomor, judul, tanggal, file_path, ref_tipe, ref_id, id_pengguna, status) VALUES ("kontrak_pinjaman", ?, ?, CURDATE(), ?, "pinjaman", ?, ?, "draft")',
      [
        `KTR/${String(pRow.no_pinjaman).replace('#', '')}`,
        `Kontrak Perjanjian Pinjaman — ${pRow.nama} (Rp ${Number(pRow.jumlah_pokok).toLocaleString('id-ID')})`,
        `/arsip/kontrak-${idPinjaman}.pdf`,
        idPinjaman,
        idPengguna,
      ]
    );

    await addLog(
      conn,
      idPengguna,
      'update',
      'pinjaman',
      idPinjaman,
      'TPS -> OAS',
      `Pinjaman ${pRow.no_pinjaman} disetujui Pengurus • Kontrak pinjaman dibuat otomatis di OAS`
    );

    await conn.commit();
    res.json({ ok: true });
  } catch (err) {
    await conn.rollback();
    res.status(500).json({ error: err.message });
  } finally {
    conn.release();
  }
});

app.post('/api/pinjaman/:id/tolak', async (req, res) => {
  const conn = await pool.getConnection();
  try {
    const idPinjaman = parseNumericId(req.params.id);
    const { catatan = 'Tidak memenuhi syarat', idPengguna = 1 } = req.body;
    await conn.query(
      'UPDATE pinjaman SET status = "ditolak", catatan = ? WHERE id_pinjaman = ?',
      [catatan, idPinjaman]
    );
    await addLog(conn, parseNumericId(idPengguna), 'update', 'pinjaman', idPinjaman, 'TPS', `Pinjaman #${idPinjaman} ditolak: ${catatan}`);
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  } finally {
    conn.release();
  }
});

app.post('/api/pinjaman/:id/cairkan', async (req, res) => {
  const conn = await pool.getConnection();
  try {
    const idPinjaman = parseNumericId(req.params.id);
    const idPengguna = parseNumericId(req.body.idPengguna || 5);
    await conn.beginTransaction();

    await conn.query(
      'UPDATE pinjaman SET status = "berjalan", tgl_cair = CURDATE() WHERE id_pinjaman = ?',
      [idPinjaman]
    );
    const [[pRow]] = await conn.query('SELECT * FROM pinjaman WHERE id_pinjaman = ?', [idPinjaman]);

    await conn.query(
      'INSERT INTO kas (tanggal, jenis, kategori, nominal, keterangan, ref_tipe, ref_id, id_pengguna) VALUES (NOW(), "keluar", "pinjaman", ?, ?, "pinjaman", ?, ?)',
      [pRow.jumlah_pokok, `Pencairan pinjaman ${pRow.no_pinjaman}`, idPinjaman, idPengguna]
    );

    await addLog(
      conn,
      idPengguna,
      'update',
      'pinjaman',
      idPinjaman,
      'TPS -> MIS',
      `Pinjaman ${pRow.no_pinjaman} dicairkan • Kas & Pinjaman Beredar diperbarui di MySQL`
    );

    await conn.commit();
    res.json({ ok: true });
  } catch (err) {
    await conn.rollback();
    res.status(500).json({ error: err.message });
  } finally {
    conn.release();
  }
});

app.post('/api/pinjaman/:id/angsuran/:ke/bayar', async (req, res) => {
  const conn = await pool.getConnection();
  try {
    const idPinjaman = parseNumericId(req.params.id);
    const angsuranKe = Number(req.params.ke);
    const idPengguna = parseNumericId(req.body.idPengguna || 5);
    await conn.beginTransaction();

    const [[aRow]] = await conn.query(
      'SELECT * FROM angsuran WHERE id_pinjaman = ? AND angsuran_ke = ?',
      [idPinjaman, angsuranKe]
    );
    if (!aRow) return res.status(404).json({ error: 'Angsuran tidak ditemukan' });

    await conn.query(
      'UPDATE angsuran SET status = "lunas", tgl_bayar = CURDATE(), jumlah_bayar = jumlah_tagihan, id_pengguna = ? WHERE id_angsuran = ?',
      [idPengguna, aRow.id_angsuran]
    );

    await conn.query(
      'INSERT INTO kas (tanggal, jenis, kategori, nominal, keterangan, ref_tipe, ref_id, id_pengguna) VALUES (NOW(), "masuk", "angsuran", ?, ?, "angsuran", ?, ?)',
      [aRow.jumlah_tagihan, `Pembayaran angsuran ke-${angsuranKe} pinjaman #${idPinjaman}`, aRow.id_angsuran, idPengguna]
    );

    const [[rem]] = await conn.query(
      'SELECT COUNT(*) AS cnt FROM angsuran WHERE id_pinjaman = ? AND status <> "lunas"',
      [idPinjaman]
    );
    if (rem.cnt === 0) {
      await conn.query('UPDATE pinjaman SET status = "lunas" WHERE id_pinjaman = ?', [idPinjaman]);
    }

    await addLog(
      conn,
      idPengguna,
      'update',
      'angsuran',
      aRow.id_angsuran,
      'TPS -> MIS',
      `Angsuran ke-${angsuranKe} (Rp ${Number(aRow.jumlah_tagihan).toLocaleString('id-ID')}) dicatat lunas di MySQL`
    );

    await conn.commit();
    res.json({ ok: true });
  } catch (err) {
    await conn.rollback();
    res.status(500).json({ error: err.message });
  } finally {
    conn.release();
  }
});

// ==================== TPS: BARANG, OPNAME & PEMBELIAN ====================
app.post('/api/barang', async (req, res) => {
  const conn = await pool.getConnection();
  try {
    const { kode, nama, kategori, hargaBeli, hargaJual, stok, stokMinimum, idPengguna = 4 } = req.body;
    const [[katRow]] = await conn.query('SELECT id_kategori FROM kategori_barang WHERE nama_kategori = ?', [kategori]);
    const idKategori = katRow ? katRow.id_kategori : 1;

    const [bRes] = await conn.query(
      'INSERT INTO barang (kode_barang, nama_barang, id_kategori, satuan, harga_beli, harga_jual, stok, stok_minimum, status) VALUES (?, ?, ?, "pcs", ?, ?, ?, ?, "aktif")',
      [kode, nama, idKategori, hargaBeli, hargaJual, stok, stokMinimum]
    );
    await addLog(conn, parseNumericId(idPengguna), 'insert', 'barang', bRes.insertId, 'TPS', `Barang baru ${kode} (${nama}) ditambahkan ke MySQL`);
    res.json({ ok: true, idBarang: bRes.insertId });
  } catch (err) {
    res.status(500).json({ error: err.message });
  } finally {
    conn.release();
  }
});

app.post('/api/barang/:id/opname', async (req, res) => {
  const conn = await pool.getConnection();
  try {
    const idBarang = parseNumericId(req.params.id);
    const { stokBaru, alasan, idPengguna = 4 } = req.body;
    await conn.beginTransaction();
    const [[bRow]] = await conn.query('SELECT stok, nama_barang FROM barang WHERE id_barang = ?', [idBarang]);
    const diff = Number(stokBaru) - Number(bRow.stok);
    await conn.query('UPDATE barang SET stok = ? WHERE id_barang = ?', [stokBaru, idBarang]);
    await conn.query(
      'INSERT INTO mutasi_stok (id_barang, jenis, qty, stok_sesudah, ref_tipe, tanggal, id_pengguna, keterangan) VALUES (?, "opname", ?, ?, "manual", NOW(), ?, ?)',
      [idBarang, Math.abs(diff), stokBaru, parseNumericId(idPengguna), alasan || 'Stok opname']
    );
    await addLog(conn, parseNumericId(idPengguna), 'update', 'mutasi_stok', idBarang, 'TPS', `Stok opname ${bRow.nama_barang}: ${bRow.stok} -> ${stokBaru}`);
    await conn.commit();
    res.json({ ok: true });
  } catch (err) {
    await conn.rollback();
    res.status(500).json({ error: err.message });
  } finally {
    conn.release();
  }
});

app.post('/api/pembelian', async (req, res) => {
  const conn = await pool.getConnection();
  try {
    const { idBarang, idPemasok, qty, idPengguna = 4 } = req.body;
    await conn.beginTransaction();
    const bId = parseNumericId(idBarang);
    const supId = parseNumericId(idPemasok);
    const [[bRow]] = await conn.query('SELECT * FROM barang WHERE id_barang = ?', [bId]);
    const total = Number(bRow.harga_beli) * Number(qty);
    const noFaktur = `PO-20261124-${Date.now().toString().slice(-4)}`;

    const [poRes] = await conn.query(
      'INSERT INTO pembelian (no_faktur, tanggal, id_pemasok, id_pengguna, total, status) VALUES (?, CURDATE(), ?, ?, ?, "dipesan")',
      [noFaktur, supId, parseNumericId(idPengguna), total]
    );
    const idPembelian = poRes.insertId;
    await conn.query(
      'INSERT INTO detail_pembelian (id_pembelian, id_barang, qty, harga_beli, subtotal) VALUES (?, ?, ?, ?, ?)',
      [idPembelian, bId, qty, bRow.harga_beli, total]
    );
    await conn.query(
      'INSERT INTO dokumen (jenis, nomor, judul, tanggal, file_path, ref_tipe, ref_id, id_pengguna, status) VALUES ("surat_keluar", ?, ?, CURDATE(), ?, "pembelian", ?, ?, "disetujui")',
      [noFaktur, `Purchase Order Pemasok — ${bRow.nama_barang} (${qty} unit)`, `/arsip/${noFaktur}.pdf`, idPembelian, parseNumericId(idPengguna)]
    );
    await addLog(conn, parseNumericId(idPengguna), 'insert', 'pembelian', idPembelian, 'TPS -> OAS', `Pesanan restock ${noFaktur} (${bRow.nama_barang} x${qty}) disimpan di MySQL`);

    await conn.commit();
    res.json({ ok: true, idPembelian, noFaktur });
  } catch (err) {
    await conn.rollback();
    res.status(500).json({ error: err.message });
  } finally {
    conn.release();
  }
});

app.post('/api/pembelian/:id/terima', async (req, res) => {
  const conn = await pool.getConnection();
  try {
    const idPembelian = parseNumericId(req.params.id);
    const idPengguna = parseNumericId(req.body.idPengguna || 4);
    await conn.beginTransaction();

    const [[poRow]] = await conn.query('SELECT * FROM pembelian WHERE id_pembelian = ?', [idPembelian]);
    const [details] = await conn.query('SELECT * FROM detail_pembelian WHERE id_pembelian = ?', [idPembelian]);
    await conn.query('UPDATE pembelian SET status = "diterima" WHERE id_pembelian = ?', [idPembelian]);

    for (const d of details) {
      await conn.query('UPDATE barang SET stok = stok + ? WHERE id_barang = ?', [d.qty, d.id_barang]);
      const [[bRow]] = await conn.query('SELECT stok FROM barang WHERE id_barang = ?', [d.id_barang]);
      await conn.query(
        'INSERT INTO mutasi_stok (id_barang, jenis, qty, stok_sesudah, ref_tipe, ref_id, tanggal, id_pengguna, keterangan) VALUES (?, "masuk", ?, ?, "pembelian", ?, NOW(), ?, ?)',
        [d.id_barang, d.qty, bRow.stok, idPembelian, idPengguna, poRow.no_faktur]
      );
    }

    await conn.query(
      'INSERT INTO kas (tanggal, jenis, kategori, nominal, keterangan, ref_tipe, ref_id, id_pengguna) VALUES (NOW(), "keluar", "pembelian", ?, ?, "pembelian", ?, ?)',
      [poRow.total, `Penerimaan stok ${poRow.no_faktur}`, idPembelian, idPengguna]
    );
    await addLog(conn, idPengguna, 'update', 'pembelian', idPembelian, 'TPS -> MIS', `Barang masuk ${poRow.no_faktur} diterima • Stok & Kas diperbarui di MySQL`);

    await conn.commit();
    res.json({ ok: true });
  } catch (err) {
    await conn.rollback();
    res.status(500).json({ error: err.message });
  } finally {
    conn.release();
  }
});

// ==================== OAS: DOKUMEN & JADWAL RAPAT ====================
app.post('/api/dokumen', async (req, res) => {
  const conn = await pool.getConnection();
  try {
    const { jenis, judul, idPengguna = 6 } = req.body;
    const jenisDb = DOK_JENIS_TO_DB[jenis] || 'lainnya';
    const nomor = `OAS/2026/${Date.now().toString().slice(-4)}`;
    const [dRes] = await conn.query(
      'INSERT INTO dokumen (jenis, nomor, judul, tanggal, file_path, ref_tipe, id_pengguna, status) VALUES (?, ?, ?, CURDATE(), ?, "manual", ?, "draft")',
      [jenisDb, nomor, judul, `/arsip/${nomor.replace(/\//g, '-')}.pdf`, parseNumericId(idPengguna)]
    );
    await addLog(conn, parseNumericId(idPengguna), 'insert', 'dokumen', dRes.insertId, 'TPS -> OAS', `Dokumen OAS ${nomor} (${judul}) disimpan ke MySQL`);
    res.json({ ok: true, idDokumen: dRes.insertId, nomor });
  } catch (err) {
    res.status(500).json({ error: err.message });
  } finally {
    conn.release();
  }
});

app.post('/api/dokumen/:id/setujui', async (req, res) => {
  const conn = await pool.getConnection();
  try {
    const idDokumen = parseNumericId(req.params.id);
    const idPengguna = parseNumericId(req.body.idPengguna || 1);
    await conn.query('UPDATE dokumen SET status = "disetujui" WHERE id_dokumen = ?', [idDokumen]);
    await addLog(conn, idPengguna, 'update', 'dokumen', idDokumen, 'TPS -> OAS', `TTD Digital disetujui untuk dokumen #${idDokumen}`);
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  } finally {
    conn.release();
  }
});

app.post('/api/dokumen/:id/arsip-kms', async (req, res) => {
  const conn = await pool.getConnection();
  try {
    const idDokumen = parseNumericId(req.params.id);
    const { kategoriKms = 'SOP & Prosedur', idPengguna = 6 } = req.body;
    await conn.beginTransaction();
    const [[dRow]] = await conn.query('SELECT * FROM dokumen WHERE id_dokumen = ?', [idDokumen]);
    await conn.query('UPDATE dokumen SET status = "arsip" WHERE id_dokumen = ?', [idDokumen]);
    const katDb = KATEGORI_KMS_TO_DB[kategoriKms] || 'sop';
    const [kRes] = await conn.query(
      'INSERT INTO pengetahuan (judul, kategori, isi, tag, id_dokumen, id_penulis, tgl_dibuat) VALUES (?, ?, ?, ?, ?, ?, NOW())',
      [
        dRow.judul,
        katDb,
        `Diarsipkan dari dokumen resmi OAS (${dRow.nomor || '-'}).\nBerkas: ${dRow.file_path || '-'}`,
        `Arsip OAS,${kategoriKms}`,
        idDokumen,
        parseNumericId(idPengguna),
      ]
    );
    await addLog(conn, parseNumericId(idPengguna), 'insert', 'pengetahuan', kRes.insertId, 'OAS -> KMS', `Dokumen ${dRow.nomor} diarsipkan ke KMS (${kategoriKms})`);
    await conn.commit();
    res.json({ ok: true });
  } catch (err) {
    await conn.rollback();
    res.status(500).json({ error: err.message });
  } finally {
    conn.release();
  }
});

app.post('/api/jadwal-rapat', async (req, res) => {
  try {
    const { judul, tanggal, waktu, lokasi, peserta, tipe } = req.body;
    const [r] = await pool.query(
      'INSERT INTO jadwal_rapat (judul, tanggal, waktu, lokasi, peserta, tipe) VALUES (?, ?, ?, ?, ?, ?)',
      [judul, tanggal, waktu, lokasi, peserta, tipe]
    );
    res.json({ ok: true, idRapat: r.insertId });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ==================== KMS: PENGETAHUAN & FORUM ====================
app.post('/api/pengetahuan', async (req, res) => {
  const conn = await pool.getConnection();
  try {
    const { judul, kategori, isi, tags = [], sumberIntegrasi = 'Manual KMS', idPengguna = 1 } = req.body;
    const katDb = KATEGORI_KMS_TO_DB[kategori] || 'lessons_learned';
    const tagStr = Array.isArray(tags) ? tags.join(',') : String(tags);
    const [kRes] = await conn.query(
      'INSERT INTO pengetahuan (judul, kategori, isi, tag, id_penulis, tgl_dibuat) VALUES (?, ?, ?, ?, ?, NOW())',
      [judul, katDb, isi, tagStr, parseNumericId(idPengguna)]
    );
    await addLog(
      conn,
      parseNumericId(idPengguna),
      'insert',
      'pengetahuan',
      kRes.insertId,
      sumberIntegrasi === 'MIS → KMS' ? 'MIS -> KMS' : 'KMS -> MIS',
      `Artikel KMS "${judul}" disimpan ke MySQL`
    );
    res.json({ ok: true, idPengetahuan: kRes.insertId });
  } catch (err) {
    res.status(500).json({ error: err.message });
  } finally {
    conn.release();
  }
});

app.post('/api/diskusi', async (req, res) => {
  try {
    const { pertanyaan, idPengguna = 3 } = req.body;
    const [r] = await pool.query(
      'INSERT INTO diskusi_kms (pertanyaan, id_penanya, tanggal) VALUES (?, ?, NOW())',
      [pertanyaan, parseNumericId(idPengguna)]
    );
    res.json({ ok: true, idDiskusi: r.insertId });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/diskusi/:id/jawaban', async (req, res) => {
  try {
    const idDiskusi = parseNumericId(req.params.id);
    const { isi, idPengguna = 1 } = req.body;
    await pool.query(
      'INSERT INTO jawaban_diskusi_kms (id_diskusi, id_penjawab, isi, tanggal) VALUES (?, ?, ?, NOW())',
      [idDiskusi, parseNumericId(idPengguna), isi]
    );
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ==================== RESET DEMO DATABASE ====================
app.post('/api/reset', async (_req, res) => {
  try {
    const sqlPath = path.resolve(__dirname, '../database/seed_koperasi_mahasiswa.sql');
    const sql = fs.readFileSync(sqlPath, 'utf8');
    await pool.query(sql);
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

const PORT = Number(process.env.API_PORT || 3001);
app.listen(PORT, () => {
  console.log(`KoperasiKu API running at http://localhost:${PORT} (MySQL DB: ${DB_CONFIG.database})`);
});
