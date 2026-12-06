import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  BASELINE_MIS,
  INITIAL_ANGGOTA,
  INITIAL_BARANG,
  INITIAL_DISKUSI_KMS,
  INITIAL_DOKUMEN,
  INITIAL_JADWAL_RAPAT,
  INITIAL_KMS,
  INITIAL_LOGS,
  INITIAL_MUTASI_STOK,
  INITIAL_PEMASOK,
  INITIAL_PEMBELIAN,
  INITIAL_PENJUALAN,
  INITIAL_PINJAMAN,
  INITIAL_SIMPANAN,
  PENGGUNA_LIST,
  buildJadwalAngsuran,
} from '../data/initialData';
import type {
  Anggota,
  ArtikelKMS,
  Barang,
  DetailPenjualan,
  DiskusiKMS,
  DokumenOAS,
  JadwalRapat,
  JenisDokumen,
  KategoriBarang,
  KategoriKMS,
  LogAktivitas,
  MutasiStok,
  PageId,
  Pemasok,
  Pembelian,
  Pengguna,
  Penjualan,
  Pinjaman,
  TransaksiSimpanan,
} from '../types/koperasi';
import { formatRupiah, nowIndo, todayIndo } from '../utils/format';

interface KoperasiState {
  anggota: Anggota[];
  barang: Barang[];
  pemasok: Pemasok[];
  pembelian: Pembelian[];
  mutasiStok: MutasiStok[];
  penjualan: Penjualan[];
  simpanan: TransaksiSimpanan[];
  pinjaman: Pinjaman[];
  dokumen: DokumenOAS[];
  jadwalRapat: JadwalRapat[];
  kms: ArtikelKMS[];
  diskusiKms: DiskusiKMS[];
  logs: LogAktivitas[];
  deltaOmzet: number;
  deltaHpp: number;
  deltaJasaPinjaman: number;
  deltaSimpananPokok: number;
  deltaSimpananWajib: number;
  deltaSimpananSukarela: number;
  deltaPinjamanBeredar: number;
  deltaAnggota: number;
  deltaKategori: Record<string, number>;
  deltaProdi: Record<string, number>;
  deltaNilaiPersediaan: number;
}

const DEFAULT_STATE: KoperasiState = {
  anggota: INITIAL_ANGGOTA,
  barang: INITIAL_BARANG,
  pemasok: INITIAL_PEMASOK,
  pembelian: INITIAL_PEMBELIAN,
  mutasiStok: INITIAL_MUTASI_STOK,
  penjualan: INITIAL_PENJUALAN,
  simpanan: INITIAL_SIMPANAN,
  pinjaman: INITIAL_PINJAMAN,
  dokumen: INITIAL_DOKUMEN,
  jadwalRapat: INITIAL_JADWAL_RAPAT,
  kms: INITIAL_KMS,
  diskusiKms: INITIAL_DISKUSI_KMS,
  logs: INITIAL_LOGS,
  deltaOmzet: 0,
  deltaHpp: 0,
  deltaJasaPinjaman: 0,
  deltaSimpananPokok: 0,
  deltaSimpananWajib: 0,
  deltaSimpananSukarela: 0,
  deltaPinjamanBeredar: 0,
  deltaAnggota: 0,
  deltaKategori: {},
  deltaProdi: {},
  deltaNilaiPersediaan: 0,
};

export interface MisSummary {
  omzetBulanIni: number;
  labaBersih: number;
  totalPendapatan: number;
  totalBeban: number;
  hppBulanIni: number;
  pendapatanJasaPinjaman: number;
  totalSimpanan: number;
  simpananWajib: number;
  simpananSukarela: number;
  simpananPokok: number;
  pinjamanBeredar: number;
  anggotaAktif: number;
  totalTunggakan: number;
  jumlahPenunggak: number;
  nilaiPersediaan: number;
  totalItemCatalog: number;
  stokMenipisCount: number;
  barangHabisCount: number;
  kategoriOmzet: { kategori: string; nominal: number }[];
  prodiGrowth: { prodi: string; count: number }[];
}

interface KoperasiContextValue {
  state: KoperasiState;
  mis: MisSummary;
  dbStatus: 'connecting' | 'connected' | 'offline';
  activePage: PageId;
  setActivePage: (p: PageId) => void;
  currentUser: Pengguna;
  setCurrentUser: (u: Pengguna) => void;
  toast: string | null;
  showToast: (msg: string) => void;
  prosesPenjualan: (params: {
    idAnggota: string | null;
    items: DetailPenjualan[];
    metodeBayar: 'Tunai' | 'QRIS' | 'Potong Saldo Simpanan';
  }) => Penjualan | null;
  daftarAnggotaBaru: (params: {
    nim: string;
    nama: string;
    prodi: string;
    angkatan: string;
    noHp: string;
    email: string;
    alamat: string;
    simpananPokok: number;
  }) => Anggota;
  prosesTransaksiSimpanan: (params: {
    idAnggota: string;
    tipe: 'Setor' | 'Tarik';
    jenisSimpanan: 'Simpanan Pokok' | 'Simpanan Wajib' | 'Simpanan Sukarela';
    nominal: number;
    tanggal: string;
    keterangan: string;
  }) => boolean;
  ajukanPinjaman: (params: {
    idAnggota: string;
    jumlahPokok: number;
    tenorBulan: number;
    tujuan: string;
    dokumenPendukung: string;
    adaSuratPenjamin: boolean;
    submitToPengurus: boolean;
  }) => Pinjaman;
  setujuiPinjaman: (idPinjaman: string) => void;
  tolakPinjaman: (idPinjaman: string, catatan: string) => void;
  cairkanPinjaman: (idPinjaman: string) => void;
  bayarAngsuran: (idPinjaman: string, angsuranKe: number) => void;
  buatPesananPemasok: (idBarang: string, idPemasok: string, qty: number) => void;
  terimaBarangMasuk: (idPembelian: string) => void;
  tambahBarangBaru: (params: {
    kode: string;
    nama: string;
    deskripsi: string;
    kategori: KategoriBarang;
    hargaBeli: number;
    hargaJual: number;
    stok: number;
    stokMinimum: number;
  }) => void;
  koreksiStokOpname: (idBarang: string, stokBaru: number, alasan: string) => void;
  buatDokumenOAS: (params: {
    jenis: JenisDokumen;
    judul: string;
    ringkasan: string;
    kontenDetail: string;
    status?: 'Disetujui' | 'Menunggu TTD Digital' | 'Draf';
  }) => void;
  setujuiDokumenOAS: (idDokumen: string) => void;
  arsipkanDokumenKeKMS: (idDokumen: string, kategoriKms: KategoriKMS) => void;
  tambahJadwalRapat: (params: Omit<JadwalRapat, 'id'>) => void;
  tambahArtikelKMS: (params: {
    judul: string;
    kategori: KategoriKMS;
    ringkasan: string;
    isi: string;
    tags: string[];
    sumberIntegrasi?: 'OAS → KMS' | 'MIS → KMS' | 'Manual KMS';
  }) => void;
  catatTunggakanKeKMS: (pinjaman: Pinjaman, penyebab: string) => void;
  tambahPertanyaanKMS: (pertanyaan: string) => void;
  tambahJawabanKMS: (idDiskusi: string, isi: string) => void;
  resetDemoData: () => void;
}

const KoperasiContext = createContext<KoperasiContextValue | null>(null);

async function postApi(url: string, body?: unknown) {
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: body ? JSON.stringify(body) : undefined,
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: res.statusText }));
    throw new Error(err.error || 'Gagal menyimpan ke MySQL');
  }
  return res.json();
}

export const KoperasiProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<KoperasiState>(DEFAULT_STATE);
  const [dbStatus, setDbStatus] = useState<'connecting' | 'connected' | 'offline'>('connecting');
  const [activePage, setActivePage] = useState<PageId>('dashboard');
  const [currentUser, setCurrentUser] = useState<Pengguna>(PENGGUNA_LIST[0]);
  const [toast, setToast] = useState<string | null>(null);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    window.setTimeout(() => {
      setToast((prev) => (prev === msg ? null : prev));
    }, 4000);
  }, []);

  const refreshFromDb = useCallback(async () => {
    try {
      const res = await fetch('/api/bootstrap');
      if (!res.ok) throw new Error('API unreachable');
      const data = await res.json();
      if (data?.state) {
        setState((prev) => ({ ...prev, ...data.state }));
        setDbStatus('connected');
      }
    } catch {
      setDbStatus('offline');
    }
  }, []);

  useEffect(() => {
    void refreshFromDb();
  }, [refreshFromDb]);

  const syncWrite = useCallback(
    (url: string, body: unknown, successMsg?: string) => {
      void postApi(url, body)
        .then(async () => {
          await refreshFromDb();
          if (successMsg) showToast(successMsg);
        })
        .catch((err: Error) => {
          showToast(`Catatan DB: ${err.message}`);
        });
    },
    [refreshFromDb, showToast]
  );

  const mis: MisSummary = useMemo(() => {
    const omzetBulanIni = BASELINE_MIS.omzetBulanIni + state.deltaOmzet;
    const pendapatanJasaPinjaman = BASELINE_MIS.pendapatanJasaPinjaman + state.deltaJasaPinjaman;
    const totalPendapatan = omzetBulanIni + pendapatanJasaPinjaman + BASELINE_MIS.pendapatanAdmin;
    const hppBulanIni = BASELINE_MIS.hppBulanIni + state.deltaHpp;
    const totalBeban =
      hppBulanIni + BASELINE_MIS.bebanInsentif + BASELINE_MIS.bebanListrik + BASELINE_MIS.bebanPenyusutan;
    const labaBersih = totalPendapatan - totalBeban;

    const simpananWajib = BASELINE_MIS.simpananWajibBase + state.deltaSimpananWajib;
    const simpananSukarela = BASELINE_MIS.simpananSukarelaBase + state.deltaSimpananSukarela;
    const simpananPokok = BASELINE_MIS.simpananPokokBase + state.deltaSimpananPokok;
    const totalSimpanan = simpananWajib + simpananSukarela + simpananPokok;

    const pinjamanBeredar = Math.max(0, BASELINE_MIS.pinjamanBeredarBase + state.deltaPinjamanBeredar);
    const anggotaAktif = BASELINE_MIS.anggotaAktifBase + state.deltaAnggota;

    const overdueLoans = state.pinjaman.filter((p) =>
      p.angsuran.some((a) => a.status === 'Menunggak')
    );
    const totalTunggakan = overdueLoans.reduce(
      (sum, p) =>
        sum +
        p.angsuran
          .filter((a) => a.status === 'Menunggak')
          .reduce((s, a) => s + a.jumlahTagihan, 0),
      0
    );

    const lowStockItems = state.barang.filter((b) => b.stok > 0 && b.stok < b.stokMinimum);
    const outStockItems = state.barang.filter((b) => b.stok === 0);

    const baseLow = INITIAL_BARANG.filter((b) => b.stok > 0 && b.stok < b.stokMinimum).length;
    const baseOut = INITIAL_BARANG.filter((b) => b.stok === 0).length;
    const stokMenipisCount = Math.max(0, 6 + (lowStockItems.length - baseLow));
    const barangHabisCount = Math.max(0, 2 + (outStockItems.length - baseOut));
    const totalItemCatalog =
      BASELINE_MIS.totalItemCatalogBase + (state.barang.length - INITIAL_BARANG.length);
    const nilaiPersediaan = Math.max(0, BASELINE_MIS.nilaiPersediaanBase + state.deltaNilaiPersediaan);

    const kategoriOmzet = Object.entries(BASELINE_MIS.kategoriBase).map(([kategori, base]) => ({
      kategori,
      nominal: base + (state.deltaKategori[kategori] || 0),
    }));

    const prodiGrowth = BASELINE_MIS.prodiBase.map((item) => ({
      prodi: item.prodi,
      count: item.count + (state.deltaProdi[item.prodi] || 0),
    }));

    return {
      omzetBulanIni,
      labaBersih,
      totalPendapatan,
      totalBeban,
      hppBulanIni,
      pendapatanJasaPinjaman,
      totalSimpanan,
      simpananWajib,
      simpananSukarela,
      simpananPokok,
      pinjamanBeredar,
      anggotaAktif,
      totalTunggakan,
      jumlahPenunggak: overdueLoans.length,
      nilaiPersediaan,
      totalItemCatalog,
      stokMenipisCount,
      barangHabisCount,
      kategoriOmzet,
      prodiGrowth,
    };
  }, [state]);

  const prosesPenjualan: KoperasiContextValue['prosesPenjualan'] = ({
    idAnggota,
    items,
    metodeBayar,
  }) => {
    if (items.length === 0) return null;
    const member = idAnggota ? state.anggota.find((a) => a.id === idAnggota) || null : null;
    const subtotal = items.reduce((sum, i) => sum + i.subtotal, 0);
    const diskon = member ? Math.round(subtotal * 0.05) : 0;
    const total = subtotal - diskon;

    if (metodeBayar === 'Potong Saldo Simpanan') {
      if (!member) {
        showToast('Pilih anggota aktif terlebih dahulu untuk pembayaran Potong Saldo Simpanan.');
        return null;
      }
      if (member.simpananSukarela < total) {
        showToast(
          `Saldo Simpanan Sukarela ${member.nama} (${formatRupiah(member.simpananSukarela)}) tidak mencukupi.`
        );
        return null;
      }
    }

    const nextNum = String(state.penjualan.length + 17).padStart(3, '0');
    const noNota = `#KOP-20261124-${nextNum}`;
    const sale: Penjualan = {
      id: `SL-${Date.now()}`,
      noNota,
      tanggal: nowIndo(),
      idAnggota: member ? member.id : null,
      namaPembeli: member ? member.nama : 'Pembeli Umum (Non-Anggota)',
      petugas: currentUser.nama,
      items,
      subtotal,
      diskon,
      total,
      metodeBayar,
      status: 'Lunas',
    };

    syncWrite(
      '/api/penjualan',
      { idAnggota, items, metodeBayar, idPengguna: currentUser.id },
      `Transaksi ${noNota} tersimpan ke MySQL XAMPP! Stok, Kas, Nota OAS & MIS diperbarui.`
    );
    return sale;
  };

  const daftarAnggotaBaru: KoperasiContextValue['daftarAnggotaBaru'] = (params) => {
    const num = 343 + state.deltaAnggota;
    const noAnggota = `KOP-2026-${String(num).padStart(4, '0')}`;
    const newMember: Anggota = {
      id: `ANG-${Date.now()}`,
      noAnggota,
      nim: params.nim,
      nama: params.nama,
      prodi: params.prodi,
      angkatan: params.angkatan,
      noHp: params.noHp,
      email: params.email,
      alamat: params.alamat,
      tglDaftar: '2026-11-24',
      status: 'Aktif',
      simpananPokok: params.simpananPokok,
      simpananWajib: 0,
      simpananSukarela: 0,
      bulanWajibTerbayar: 0,
      lamaKeanggotaanBulan: 1,
      adaTunggakan: false,
      totalBelanjaTahunIni: 0,
    };

    syncWrite(
      '/api/anggota',
      { ...params, idPengguna: currentUser.id },
      `Anggota ${newMember.nama} (${noAnggota}) tersimpan di MySQL XAMPP & Kartu Anggota masuk OAS!`
    );
    return newMember;
  };

  const prosesTransaksiSimpanan: KoperasiContextValue['prosesTransaksiSimpanan'] = (params) => {
    const member = state.anggota.find((a) => a.id === params.idAnggota);
    if (!member || params.nominal <= 0) return false;
    if (params.tipe === 'Tarik') {
      if (params.jenisSimpanan !== 'Simpanan Sukarela') {
        showToast('Penarikan hanya diperbolehkan untuk Simpanan Sukarela sesuai AD/ART.');
        return false;
      }
      if (member.simpananSukarela < params.nominal) {
        showToast(`Saldo Simpanan Sukarela tidak mencukupi (${formatRupiah(member.simpananSukarela)}).`);
        return false;
      }
    }

    syncWrite(
      '/api/simpanan',
      { ...params, idPengguna: currentUser.id },
      `Transaksi ${params.tipe} ${formatRupiah(params.nominal)} tersimpan di MySQL XAMPP & Bukti masuk OAS!`
    );
    return true;
  };

  const ajukanPinjaman: KoperasiContextValue['ajukanPinjaman'] = (params) => {
    const member = state.anggota.find((a) => a.id === params.idAnggota) || state.anggota[0];
    const nextNo = 85 + state.pinjaman.length;
    const loan: Pinjaman = {
      id: `PIN-${Date.now()}`,
      noPinjaman: `#PIN-2026-0${nextNo}`,
      idAnggota: member.id,
      namaAnggota: member.nama,
      nimAnggota: member.nim,
      prodiAnggota: member.prodi,
      jumlahPokok: params.jumlahPokok,
      tenorBulan: params.tenorBulan,
      marginPersenPerBulan: 1.5,
      tujuan: params.tujuan,
      dokumenPendukung: params.dokumenPendukung,
      adaSuratPenjamin: params.adaSuratPenjamin,
      tglPengajuan: nowIndo(),
      status: params.submitToPengurus ? 'Persetujuan Pengurus' : 'Verifikasi Staf',
      angsuran: buildJadwalAngsuran(params.jumlahPokok, params.tenorBulan, 1.5),
    };

    syncWrite(
      '/api/pinjaman',
      { ...params, idPengguna: currentUser.id },
      `Pengajuan pinjaman ${member.nama} tersimpan ke tabel PINJAMAN & ANGSURAN di MySQL XAMPP!`
    );
    return loan;
  };

  const setujuiPinjaman = (idPinjaman: string) => {
    syncWrite(
      `/api/pinjaman/${idPinjaman}/setujui`,
      { idPengguna: currentUser.id },
      'Pinjaman disetujui di MySQL! Kontrak pinjaman otomatis diterbitkan ke OAS.'
    );
  };

  const tolakPinjaman = (idPinjaman: string, catatan: string) => {
    syncWrite(
      `/api/pinjaman/${idPinjaman}/tolak`,
      { catatan, idPengguna: currentUser.id },
      'Pengajuan pinjaman ditolak dan diperbarui di MySQL.'
    );
  };

  const cairkanPinjaman = (idPinjaman: string) => {
    syncWrite(
      `/api/pinjaman/${idPinjaman}/cairkan`,
      { idPengguna: currentUser.id },
      'Pinjaman dicairkan! Tabel PINJAMAN & KAS di MySQL diperbarui.'
    );
  };

  const bayarAngsuran = (idPinjaman: string, angsuranKe: number) => {
    syncWrite(
      `/api/pinjaman/${idPinjaman}/angsuran/${angsuranKe}/bayar`,
      { idPengguna: currentUser.id },
      `Angsuran ke-${angsuranKe} dicatat lunas di MySQL XAMPP!`
    );
  };

  const buatPesananPemasok = (idBarang: string, idPemasok: string, qty: number) => {
    syncWrite(
      '/api/pembelian',
      { idBarang, idPemasok, qty, idPengguna: currentUser.id },
      'Pesanan restock (PO) tersimpan ke tabel PEMBELIAN & DOKUMEN di MySQL!'
    );
  };

  const terimaBarangMasuk = (idPembelian: string) => {
    syncWrite(
      `/api/pembelian/${idPembelian}/terima`,
      { idPengguna: currentUser.id },
      'Barang masuk diterima! Stok BARANG, MUTASI_STOK & KAS di MySQL diperbarui.'
    );
  };

  const tambahBarangBaru: KoperasiContextValue['tambahBarangBaru'] = (params) => {
    syncWrite(
      '/api/barang',
      { ...params, idPengguna: currentUser.id },
      `Barang ${params.nama} tersimpan di tabel BARANG MySQL XAMPP!`
    );
  };

  const koreksiStokOpname = (idBarang: string, stokBaru: number, alasan: string) => {
    syncWrite(
      `/api/barang/${idBarang}/opname`,
      { stokBaru, alasan, idPengguna: currentUser.id },
      `Stok opname tersimpan ke BARANG & MUTASI_STOK di MySQL!`
    );
  };

  const buatDokumenOAS: KoperasiContextValue['buatDokumenOAS'] = (params) => {
    syncWrite(
      '/api/dokumen',
      { ...params, idPengguna: currentUser.id },
      `Dokumen "${params.judul}" tersimpan ke tabel DOKUMEN di MySQL XAMPP!`
    );
  };

  const setujuiDokumenOAS = (idDokumen: string) => {
    syncWrite(
      `/api/dokumen/${idDokumen}/setujui`,
      { idPengguna: currentUser.id },
      'Tanda tangan digital dokumen diperbarui di MySQL!'
    );
  };

  const arsipkanDokumenKeKMS = (idDokumen: string, kategoriKms: KategoriKMS) => {
    syncWrite(
      `/api/dokumen/${idDokumen}/arsip-kms`,
      { kategoriKms, idPengguna: currentUser.id },
      'Aliran OAS → KMS berhasil disimpan ke tabel PENGETAHUAN di MySQL!'
    );
  };

  const tambahJadwalRapat: KoperasiContextValue['tambahJadwalRapat'] = (params) => {
    syncWrite(
      '/api/jadwal-rapat',
      params,
      `Jadwal "${params.judul}" tersimpan di tabel JADWAL_RAPAT MySQL!`
    );
  };

  const tambahArtikelKMS: KoperasiContextValue['tambahArtikelKMS'] = (params) => {
    syncWrite(
      '/api/pengetahuan',
      { ...params, idPengguna: currentUser.id },
      `Artikel "${params.judul}" tersimpan ke tabel PENGETAHUAN MySQL!`
    );
  };

  const catatTunggakanKeKMS = (pinjaman: Pinjaman, penyebab: string) => {
    const overdue = pinjaman.angsuran.find((a) => a.status === 'Menunggak');
    tambahArtikelKMS({
      judul: `Lessons Learned Tunggakan: ${pinjaman.namaAnggota} (${pinjaman.noPinjaman})`,
      kategori: 'Lessons Learned',
      ringkasan: `Evaluasi keterlambatan angsuran ke-${overdue?.angsuranKe ?? '-'} (${overdue?.hariTerlambat ?? 0} hari).`,
      isi: `Kasus Pinjaman: ${pinjaman.noPinjaman} — ${pinjaman.namaAnggota} (${pinjaman.prodiAnggota})\nNominal Tagihan: ${formatRupiah(overdue?.jumlahTagihan ?? 0)}\nTanggal Catat: ${todayIndo()}\n\nPenyebab & Evaluasi:\n${penyebab}`,
      tags: ['Tunggakan', 'MIS → KMS', 'Lessons Learned', pinjaman.prodiAnggota],
      sumberIntegrasi: 'MIS → KMS',
    });
  };

  const tambahPertanyaanKMS = (pertanyaan: string) => {
    if (!pertanyaan.trim()) return;
    syncWrite(
      '/api/diskusi',
      { pertanyaan: pertanyaan.trim(), idPengguna: currentUser.id },
      'Pertanyaan tersimpan ke tabel DISKUSI_KMS di MySQL!'
    );
  };

  const tambahJawabanKMS = (idDiskusi: string, isi: string) => {
    if (!isi.trim()) return;
    syncWrite(
      `/api/diskusi/${idDiskusi}/jawaban`,
      { isi: isi.trim(), idPengguna: currentUser.id },
      'Jawaban tersimpan ke tabel JAWABAN_DISKUSI_KMS di MySQL!'
    );
  };

  const resetDemoData = () => {
    syncWrite(
      '/api/reset',
      {},
      'Database koperasi_mahasiswa di MySQL XAMPP berhasil direset ke data awal!'
    );
  };

  return (
    <KoperasiContext.Provider
      value={{
        state,
        mis,
        dbStatus,
        activePage,
        setActivePage,
        currentUser,
        setCurrentUser,
        toast,
        showToast,
        prosesPenjualan,
        daftarAnggotaBaru,
        prosesTransaksiSimpanan,
        ajukanPinjaman,
        setujuiPinjaman,
        tolakPinjaman,
        cairkanPinjaman,
        bayarAngsuran,
        buatPesananPemasok,
        terimaBarangMasuk,
        tambahBarangBaru,
        koreksiStokOpname,
        buatDokumenOAS,
        setujuiDokumenOAS,
        arsipkanDokumenKeKMS,
        tambahJadwalRapat,
        tambahArtikelKMS,
        catatTunggakanKeKMS,
        tambahPertanyaanKMS,
        tambahJawabanKMS,
        resetDemoData,
      }}
    >
      {children}
    </KoperasiContext.Provider>
  );
};

export function useKoperasi() {
  const ctx = useContext(KoperasiContext);
  if (!ctx) throw new Error('useKoperasi must be used within KoperasiProvider');
  return ctx;
}
