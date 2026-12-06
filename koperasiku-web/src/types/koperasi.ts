export type PageId =
  | 'dashboard'
  | 'penjualan'
  | 'stok'
  | 'anggota'
  | 'simpanan'
  | 'pinjaman'
  | 'dokumen'
  | 'pengetahuan'
  | 'laporan';

export type StakeholderRole =
  | 'Ketua Koperasi'
  | 'Bendahara Umum'
  | 'Kasir Unit Usaha'
  | 'Kepala Gudang & Stok'
  | 'Staf Kredit & Pinjaman'
  | 'Pengurus Keanggotaan'
  | 'Sekretaris';

export interface Pengguna {
  id: string;
  username: string;
  nama: string;
  initials: string;
  role: StakeholderRole;
}

export interface Anggota {
  id: string;
  noAnggota: string;
  nim: string;
  nama: string;
  prodi: string;
  angkatan: string;
  noHp: string;
  email: string;
  alamat: string;
  tglDaftar: string;
  status: 'Aktif' | 'Pasif' | 'Keluar';
  simpananPokok: number;
  simpananWajib: number;
  simpananSukarela: number;
  bulanWajibTerbayar: number;
  lamaKeanggotaanBulan: number;
  adaTunggakan: boolean;
  totalBelanjaTahunIni: number;
}

export type KategoriBarang =
  | 'Alat Tulis'
  | 'Minuman & Camilan'
  | 'Atribut Kampus'
  | 'Elektronik';

export interface Barang {
  id: string;
  kode: string;
  nama: string;
  namaPendek: string;
  deskripsi: string;
  kategori: KategoriBarang;
  hargaBeli: number;
  hargaJual: number;
  stok: number;
  stokMinimum: number;
  terjualBulanIni: number;
  iconKey:
    | 'book'
    | 'pen'
    | 'water'
    | 'shirt'
    | 'folder'
    | 'bread'
    | 'usb'
    | 'bag'
    | 'coffee'
    | 'paper';
}

export interface Pemasok {
  id: string;
  nama: string;
  kategori: string;
  kontak: string;
  leadTimeHari: number;
  ketepatanPersen: number;
  ratingHarga: 'Sangat Kompetitif' | 'Kompetitif' | 'Standar';
}

export interface Pembelian {
  id: string;
  noFaktur: string;
  idPemasok: string;
  namaPemasok: string;
  idBarang: string;
  namaBarang: string;
  qty: number;
  hargaBeli: number;
  total: number;
  tanggal: string;
  status: 'Dipesan' | 'Diterima';
}

export interface MutasiStok {
  id: string;
  idBarang: string;
  namaBarang: string;
  jenis: 'Masuk' | 'Keluar' | 'Opname';
  qty: number;
  refTipe: 'Penjualan' | 'Pembelian' | 'Opname';
  refId: string;
  tanggal: string;
}

export interface DetailPenjualan {
  idBarang: string;
  namaBarang: string;
  qty: number;
  hargaSatuan: number;
  subtotal: number;
}

export interface Penjualan {
  id: string;
  noNota: string;
  tanggal: string;
  idAnggota: string | null;
  namaPembeli: string;
  petugas: string;
  items: DetailPenjualan[];
  subtotal: number;
  diskon: number;
  total: number;
  metodeBayar: 'Tunai' | 'QRIS' | 'Potong Saldo Simpanan';
  status: 'Lunas';
}

export interface TransaksiSimpanan {
  id: string;
  noBukti: string;
  idAnggota: string;
  namaAnggota: string;
  jenisSimpanan: 'Simpanan Pokok' | 'Simpanan Wajib' | 'Simpanan Sukarela';
  tipe: 'Setor' | 'Tarik';
  nominal: number;
  saldoSetelah: number;
  tanggal: string;
  keterangan: string;
  petugas: string;
  status: 'Berhasil' | 'Verifikasi';
}

export type StatusPinjaman =
  | 'Diajukan'
  | 'Verifikasi Staf'
  | 'Persetujuan Pengurus'
  | 'Dicairkan'
  | 'Ditolak'
  | 'Lunas';

export interface Angsuran {
  angsuranKe: number;
  bulanLabel: string;
  tglJatuhTempo: string;
  pokok: number;
  margin: number;
  jumlahTagihan: number;
  sisaPokok: number;
  status: 'Belum Bayar' | 'Lunas' | 'Menunggak';
  hariTerlambat?: number;
}

export interface Pinjaman {
  id: string;
  noPinjaman: string;
  idAnggota: string;
  namaAnggota: string;
  nimAnggota: string;
  prodiAnggota: string;
  jumlahPokok: number;
  tenorBulan: number;
  marginPersenPerBulan: number;
  tujuan: string;
  dokumenPendukung: string;
  adaSuratPenjamin: boolean;
  tglPengajuan: string;
  status: StatusPinjaman;
  catatanPenolakan?: string;
  angsuran: Angsuran[];
}

export type JenisDokumen =
  | 'Organisasi'
  | 'Keanggotaan'
  | 'Transaksi'
  | 'Surat-Menyurat'
  | 'Rapat (RAT)'
  | 'Pelaporan';

export interface DokumenOAS {
  id: string;
  nomorDokumen: string;
  jenis: JenisDokumen;
  judul: string;
  ringkasan: string;
  tanggal: string;
  pembuat: string;
  status: 'Disetujui' | 'Menunggu TTD Digital' | 'Draf';
  sumberIntegrasi?: 'TPS → OAS' | 'Manual OAS' | 'MIS → OAS';
  diarsipkanKeKMS?: boolean;
  kontenDetail?: string;
}

export interface JadwalRapat {
  id: string;
  judul: string;
  tanggal: string;
  waktu: string;
  lokasi: string;
  peserta: string;
  tipe: 'Rapat Pengurus' | 'RAT' | 'Pengingat Jatuh Tempo';
}

export type KategoriKMS =
  | 'SOP & Prosedur'
  | 'Pengetahuan Pemasok'
  | 'Produk & Pasar'
  | 'Lessons Learned'
  | 'Panduan Kepengurusan'
  | 'FAQ Anggota'
  | 'Peraturan & Referensi';

export interface ArtikelKMS {
  id: string;
  judul: string;
  kategori: KategoriKMS;
  ringkasan: string;
  isi: string;
  tags: string[];
  penulis: string;
  periode: string;
  tanggal: string;
  sumberIntegrasi?: 'OAS → KMS' | 'MIS → KMS' | 'Manual KMS';
  idDokumenSumber?: string;
  views: number;
}

export interface DiskusiKMS {
  id: string;
  pertanyaan: string;
  penanya: string;
  rolePenanya: string;
  tanggal: string;
  jawaban: {
    penjawab: string;
    role: string;
    isi: string;
    tanggal: string;
  }[];
}

export interface LogAktivitas {
  id: string;
  waktu: string;
  pengguna: string;
  aliran: 'TPS → MIS' | 'TPS → OAS' | 'OAS → KMS' | 'MIS → KMS' | 'KMS → MIS' | 'TPS';
  aksi: string;
  tabel: string;
}
