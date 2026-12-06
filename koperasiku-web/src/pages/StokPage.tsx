import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Archive,
  CheckCircle2,
  ClipboardEdit,
  Download,
  PackagePlus,
  Plus,
  Search,
  ShoppingCart,
  Truck,
  Wallet,
  X,
} from 'lucide-react';
import { useKoperasi } from '../context/KoperasiContext';
import type { Barang, KategoriBarang } from '../types/koperasi';
import { formatRupiah } from '../utils/format';

export const StokPage: React.FC = () => {
  const {
    state,
    mis,
    buatPesananPemasok,
    terimaBarangMasuk,
    tambahBarangBaru,
    koreksiStokOpname,
  } = useKoperasi();

  const [subTab, setSubTab] = useState<'stok' | 'pembelian' | 'mutasi'>('stok');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'Semua' | 'Aman' | 'Menipis' | 'Habis'>('Semua');

  const [addModalOpen, setAddModalOpen] = useState(false);
  const [restockTarget, setRestockTarget] = useState<Barang | null>(null);
  const [restockQty, setRestockQty] = useState(20);
  const [restockPemasokId, setRestockPemasokId] = useState(state.pemasok[0].id);

  const [opnameTarget, setOpnameTarget] = useState<Barang | null>(null);
  const [opnameStok, setOpnameStok] = useState(0);
  const [opnameAlasan, setOpnameAlasan] = useState('Stok opname mingguan gudang');

  const [newItem, setNewItem] = useState({
    kode: `BRG-0${state.barang.length + 1}`,
    nama: '',
    deskripsi: '',
    kategori: 'Alat Tulis' as KategoriBarang,
    hargaBeli: 5000,
    hargaJual: 7000,
    stok: 25,
    stokMinimum: 10,
  });

  const filteredBarang = useMemo(() => {
    const q = search.trim().toLowerCase();
    return state.barang.filter((b) => {
      const st = b.stok === 0 ? 'Habis' : b.stok < b.stokMinimum ? 'Menipis' : 'Aman';
      const matchStatus = statusFilter === 'Semua' || st === statusFilter;
      const matchSearch =
        !q ||
        b.kode.toLowerCase().includes(q) ||
        b.nama.toLowerCase().includes(q) ||
        b.kategori.toLowerCase().includes(q);
      return matchStatus && matchSearch;
    });
  }, [state.barang, search, statusFilter]);

  const handleOpenRestock = (b: Barang) => {
    setRestockTarget(b);
    setRestockQty(Math.max(15, b.stokMinimum * 2 - b.stok));
    const sup = state.pemasok.find((s) => s.kategori === b.kategori) || state.pemasok[0];
    setRestockPemasokId(sup.id);
  };

  const handleCreatePo = (e: React.FormEvent) => {
    e.preventDefault();
    if (!restockTarget) return;
    buatPesananPemasok(restockTarget.id, restockPemasokId, restockQty);
    setRestockTarget(null);
    setSubTab('pembelian');
  };

  const handleAddBarang = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newItem.nama.trim()) return;
    tambahBarangBaru(newItem);
    setAddModalOpen(false);
    setNewItem({
      kode: `BRG-0${state.barang.length + 2}`,
      nama: '',
      deskripsi: '',
      kategori: 'Alat Tulis',
      hargaBeli: 5000,
      hargaJual: 7000,
      stok: 25,
      stokMinimum: 10,
    });
  };

  const pendingPoCount = state.pembelian.filter((p) => p.status === 'Dipesan').length;

  return (
    <div className="main-workspace">
      <header className="top-header">
        <div>
          <h1 className="page-title">Stok Barang</h1>
          <p className="page-subtitle">
            Pemantauan persediaan barang toko kampus dan pengadaan unit usaha
          </p>
        </div>
        <div className="header-actions">
          <button
            type="button"
            className="btn btn-outline-green"
            onClick={() => setSubTab('pembelian')}
          >
            <Download size={16} />
            Catat Barang Masuk {pendingPoCount > 0 ? `(${pendingPoCount})` : ''}
          </button>
          <button type="button" className="btn btn-primary" onClick={() => setAddModalOpen(true)}>
            <Plus size={16} />
            Tambah Barang
          </button>
        </div>
      </header>

      <div className="page-content">
        {/* 4 Summary KPI Cards */}
        <section className="grid-4" aria-label="Ringkasan persediaan">
          <article className="kpi-card">
            <div className="kpi-top">
              <span className="kpi-label">Total Item</span>
              <div className="kpi-icon-box" style={{ background: 'var(--color-primary-tint)', color: 'var(--color-primary)' }}>
                <Archive size={17} />
              </div>
            </div>
            <div className="kpi-value">{mis.totalItemCatalog} Jenis</div>
            <div className="kpi-sub">Tersebar di 4 kategori</div>
          </article>

          <article className="kpi-card">
            <div className="kpi-top">
              <span className="kpi-label">Stok Menipis</span>
              <div className="kpi-icon-box" style={{ background: 'var(--color-amber-bg)', color: 'var(--color-amber-text)' }}>
                <AlertTriangle size={17} />
              </div>
            </div>
            <div className="kpi-value">{mis.stokMenipisCount} Item</div>
            <div className="kpi-sub text-amber">Perlu segera restok</div>
          </article>

          <article className="kpi-card">
            <div className="kpi-top">
              <span className="kpi-label">Barang Habis</span>
              <div className="kpi-icon-box" style={{ background: 'var(--color-danger-bg)', color: 'var(--color-danger)' }}>
                <ShoppingCart size={17} />
              </div>
            </div>
            <div className="kpi-value danger">{mis.barangHabisCount} Item</div>
            <div className="kpi-sub">Tidak tersedia di kasir</div>
          </article>

          <article className="kpi-card">
            <div className="kpi-top">
              <span className="kpi-label">Nilai Persediaan</span>
              <div className="kpi-icon-box" style={{ background: 'var(--color-primary-tint)', color: 'var(--color-primary)' }}>
                <Wallet size={17} />
              </div>
            </div>
            <div className="kpi-value">{formatRupiah(mis.nilaiPersediaan)}</div>
            <div className="kpi-sub text-green">Berdasarkan harga beli</div>
          </article>
        </section>

        {/* Sub-view Switcher */}
        <div className="tab-bar">
          <button
            type="button"
            className={`tab-btn ${subTab === 'stok' ? 'active' : ''}`}
            onClick={() => setSubTab('stok')}
          >
            Daftar Stok Barang
          </button>
          <button
            type="button"
            className={`tab-btn ${subTab === 'pembelian' ? 'active' : ''}`}
            onClick={() => setSubTab('pembelian')}
          >
            Pembelian & Pemasok ({state.pembelian.length})
          </button>
          <button
            type="button"
            className={`tab-btn ${subTab === 'mutasi' ? 'active' : ''}`}
            onClick={() => setSubTab('mutasi')}
          >
            Riwayat Mutasi Stok ({state.mutasiStok.length})
          </button>
        </div>

        {subTab === 'stok' && (
          <section className="card" style={{ padding: 0, overflow: 'hidden' }}>
            <div
              style={{
                padding: '18px 22px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 14,
                flexWrap: 'wrap',
              }}
            >
              <div className="search-input-wrap" style={{ flex: '1 1 280px', maxWidth: 360 }}>
                <Search size={16} />
                <input
                  type="text"
                  className="input"
                  placeholder="Cari kode atau nama barang..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>
              <div className="chips-row">
                {(['Semua', 'Aman', 'Menipis', 'Habis'] as const).map((st) => (
                  <button
                    key={st}
                    type="button"
                    className={`chip ${statusFilter === st ? 'active' : ''}`}
                    onClick={() => setStatusFilter(st)}
                  >
                    {st}
                  </button>
                ))}
              </div>
            </div>

            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Kode</th>
                    <th>Nama Barang</th>
                    <th>Kategori</th>
                    <th className="text-right">Stok</th>
                    <th className="text-right">Min.</th>
                    <th className="text-right">Harga Beli</th>
                    <th className="text-right">Harga Jual</th>
                    <th>Status</th>
                    <th className="text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredBarang.map((b) => {
                    const isOut = b.stok === 0;
                    const isLow = b.stok > 0 && b.stok < b.stokMinimum;
                    return (
                      <tr
                        key={b.id}
                        className={isOut ? 'row-danger' : isLow ? 'row-warning' : ''}
                      >
                        <td className="text-muted" style={{ fontWeight: 500 }}>
                          {b.kode}
                        </td>
                        <td style={{ fontWeight: 600 }}>{b.nama}</td>
                        <td className="text-muted">{b.kategori}</td>
                        <td
                          className={`text-right ${isOut ? 'text-red' : isLow ? 'text-amber' : ''}`}
                          style={{ fontWeight: 700 }}
                        >
                          {b.stok}
                        </td>
                        <td className="text-right text-muted">{b.stokMinimum}</td>
                        <td className="text-right">{formatRupiah(b.hargaBeli)}</td>
                        <td className="text-right">{formatRupiah(b.hargaJual)}</td>
                        <td>
                          <span
                            className={`pill ${
                              isOut ? 'pill-red' : isLow ? 'pill-amber' : 'pill-green'
                            }`}
                          >
                            {isOut ? 'Habis' : isLow ? 'Menipis' : 'Aman'}
                          </span>
                        </td>
                        <td className="text-right">
                          <div style={{ display: 'inline-flex', gap: 6 }}>
                            <button
                              type="button"
                              className={`btn btn-sm ${isOut || isLow ? 'btn-primary' : 'btn-outline'}`}
                              onClick={() => handleOpenRestock(b)}
                            >
                              Pesan Ulang
                            </button>
                            <button
                              type="button"
                              className="btn btn-sm btn-outline"
                              title="Stok Opname"
                              onClick={() => {
                                setOpnameTarget(b);
                                setOpnameStok(b.stok);
                              }}
                            >
                              <ClipboardEdit size={13} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {subTab === 'pembelian' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            <section className="card">
              <div className="card-header">
                <div>
                  <h2 className="card-title">Daftar Pesanan ke Pemasok (Purchase Order)</h2>
                  <p className="card-subtitle">
                    Alur Staf Gudang: Buat pesanan ke pemasok → Terima barang & update stok otomatis.
                  </p>
                </div>
              </div>
              <div className="table-wrap">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>No. Faktur / PO</th>
                      <th>Tanggal</th>
                      <th>Pemasok</th>
                      <th>Barang</th>
                      <th className="text-right">Qty</th>
                      <th className="text-right">Total</th>
                      <th>Status</th>
                      <th className="text-right">Aksi</th>
                    </tr>
                  </thead>
                  <tbody>
                    {state.pembelian.map((po) => (
                      <tr key={po.id}>
                        <td style={{ fontWeight: 600 }}>{po.noFaktur}</td>
                        <td className="text-muted">{po.tanggal}</td>
                        <td>{po.namaPemasok}</td>
                        <td style={{ fontWeight: 500 }}>{po.namaBarang}</td>
                        <td className="text-right">{po.qty}</td>
                        <td className="text-right" style={{ fontWeight: 600 }}>
                          {formatRupiah(po.total)}
                        </td>
                        <td>
                          <span
                            className={`pill ${
                              po.status === 'Diterima' ? 'pill-green' : 'pill-amber'
                            }`}
                          >
                            {po.status}
                          </span>
                        </td>
                        <td className="text-right">
                          {po.status === 'Dipesan' ? (
                            <button
                              type="button"
                              className="btn btn-sm btn-primary"
                              onClick={() => terimaBarangMasuk(po.id)}
                            >
                              <CheckCircle2 size={14} /> Terima & Update Stok
                            </button>
                          ) : (
                            <span className="text-muted" style={{ fontSize: 12 }}>
                              Sudah masuk gudang
                            </span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            <section className="card">
              <div className="card-header">
                <div>
                  <h2 className="card-title">Evaluasi Kinerja Pemasok (MIS & KMS)</h2>
                  <p className="card-subtitle">
                    Ketepatan pengiriman, lead time, dan daya saing harga pemasok koperasi.
                  </p>
                </div>
              </div>
              <div className="grid-2">
                {state.pemasok.map((sup) => (
                  <div key={sup.id} className="soft-row">
                    <div>
                      <div style={{ fontWeight: 700, fontSize: 14 }}>{sup.nama}</div>
                      <div className="text-muted" style={{ fontSize: 12 }}>
                        {sup.kategori} • {sup.kontak}
                      </div>
                      <div style={{ marginTop: 6, display: 'flex', gap: 8 }}>
                        <span className="pill pill-green">Ketepatan {sup.ketepatanPersen}%</span>
                        <span className="pill pill-neutral">Lead time {sup.leadTimeHari} hari</span>
                        <span className="pill pill-amber">{sup.ratingHarga}</span>
                      </div>
                    </div>
                    <Truck size={20} color="var(--color-primary)" />
                  </div>
                ))}
              </div>
            </section>
          </div>
        )}

        {subTab === 'mutasi' && (
          <section className="card">
            <div className="card-header">
              <div>
                <h2 className="card-title">Riwayat Mutasi Stok (Entitas MUTASI_STOK)</h2>
                <p className="card-subtitle">
                  Tercatat otomatis setiap transaksi penjualan kasir, barang masuk pemasok, dan stok opname.
                </p>
              </div>
            </div>
            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Tanggal</th>
                    <th>Barang</th>
                    <th>Jenis Mutasi</th>
                    <th className="text-right">Jumlah</th>
                    <th>Referensi</th>
                  </tr>
                </thead>
                <tbody>
                  {state.mutasiStok.map((m) => (
                    <tr key={m.id}>
                      <td className="text-muted">{m.tanggal}</td>
                      <td style={{ fontWeight: 600 }}>{m.namaBarang}</td>
                      <td>
                        <span
                          className={`pill ${
                            m.jenis === 'Masuk'
                              ? 'pill-green'
                              : m.jenis === 'Keluar'
                              ? 'pill-red'
                              : 'pill-amber'
                          }`}
                        >
                          {m.jenis}
                        </span>
                      </td>
                      <td className="text-right" style={{ fontWeight: 700 }}>
                        {m.jenis === 'Masuk' ? `+${m.qty}` : m.jenis === 'Keluar' ? `-${m.qty}` : m.qty}
                      </td>
                      <td className="text-muted">
                        {m.refTipe} • {m.refId}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}
      </div>

      {/* Modal: Restock PO */}
      {restockTarget && (
        <div className="modal-backdrop" onClick={() => setRestockTarget(null)}>
          <div className="modal-box" onClick={(e) => e.stopPropagation()}>
            <div className="card-header">
              <div>
                <h3 className="card-title">Buat Pesanan Restock ke Pemasok</h3>
                <p className="card-subtitle">
                  {restockTarget.nama} (Stok saat ini: {restockTarget.stok}, Min: {restockTarget.stokMinimum})
                </p>
              </div>
              <button
                type="button"
                className="btn btn-outline btn-icon"
                onClick={() => setRestockTarget(null)}
              >
                <X size={16} />
              </button>
            </div>
            <form onSubmit={handleCreatePo} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div className="field">
                <label className="field-label">Pilih Pemasok</label>
                <select
                  className="select"
                  value={restockPemasokId}
                  onChange={(e) => setRestockPemasokId(e.target.value)}
                >
                  {state.pemasok.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.nama} ({s.kategori} • Lead time {s.leadTimeHari} hari)
                    </option>
                  ))}
                </select>
              </div>
              <div className="field">
                <label className="field-label">Jumlah Pesanan (Qty)</label>
                <input
                  type="number"
                  min={1}
                  className="input"
                  value={restockQty}
                  onChange={(e) => setRestockQty(Number(e.target.value))}
                />
                <span className="field-hint">
                  Estimasi total pembelian: {formatRupiah(restockTarget.hargaBeli * restockQty)}
                </span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
                <button
                  type="button"
                  className="btn btn-outline"
                  onClick={() => setRestockTarget(null)}
                >
                  Batal
                </button>
                <button type="submit" className="btn btn-primary">
                  <PackagePlus size={16} /> Kirim Pesanan (PO)
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Tambah Barang */}
      {addModalOpen && (
        <div className="modal-backdrop" onClick={() => setAddModalOpen(false)}>
          <div className="modal-box" onClick={(e) => e.stopPropagation()}>
            <div className="card-header">
              <div>
                <h3 className="card-title">Tambah Barang Baru ke Katalog</h3>
                <p className="card-subtitle">Barang otomatis tampil di Kasir / Penjualan dan Gudang.</p>
              </div>
              <button
                type="button"
                className="btn btn-outline btn-icon"
                onClick={() => setAddModalOpen(false)}
              >
                <X size={16} />
              </button>
            </div>
            <form onSubmit={handleAddBarang} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div className="form-grid-2">
                <div className="field">
                  <label className="field-label">Kode Barang</label>
                  <input
                    className="input"
                    value={newItem.kode}
                    onChange={(e) => setNewItem({ ...newItem, kode: e.target.value })}
                    required
                  />
                </div>
                <div className="field">
                  <label className="field-label">Kategori</label>
                  <select
                    className="select"
                    value={newItem.kategori}
                    onChange={(e) =>
                      setNewItem({ ...newItem, kategori: e.target.value as KategoriBarang })
                    }
                  >
                    <option value="Alat Tulis">Alat Tulis</option>
                    <option value="Minuman & Camilan">Minuman & Camilan</option>
                    <option value="Atribut Kampus">Atribut Kampus</option>
                    <option value="Elektronik">Elektronik</option>
                  </select>
                </div>
              </div>
              <div className="field">
                <label className="field-label">Nama Barang</label>
                <input
                  className="input"
                  placeholder="contoh: Penggaris Besi 30cm"
                  value={newItem.nama}
                  onChange={(e) => setNewItem({ ...newItem, nama: e.target.value })}
                  required
                />
              </div>
              <div className="field">
                <label className="field-label">Deskripsi Singkat</label>
                <input
                  className="input"
                  placeholder="contoh: Stainless Steel • Anti Karat"
                  value={newItem.deskripsi}
                  onChange={(e) => setNewItem({ ...newItem, deskripsi: e.target.value })}
                />
              </div>
              <div className="form-grid-2">
                <div className="field">
                  <label className="field-label">Harga Beli (Rp)</label>
                  <input
                    type="number"
                    className="input"
                    value={newItem.hargaBeli}
                    onChange={(e) => setNewItem({ ...newItem, hargaBeli: Number(e.target.value) })}
                    required
                  />
                </div>
                <div className="field">
                  <label className="field-label">Harga Jual (Rp)</label>
                  <input
                    type="number"
                    className="input"
                    value={newItem.hargaJual}
                    onChange={(e) => setNewItem({ ...newItem, hargaJual: Number(e.target.value) })}
                    required
                  />
                </div>
              </div>
              <div className="form-grid-2">
                <div className="field">
                  <label className="field-label">Stok Awal</label>
                  <input
                    type="number"
                    className="input"
                    value={newItem.stok}
                    onChange={(e) => setNewItem({ ...newItem, stok: Number(e.target.value) })}
                    required
                  />
                </div>
                <div className="field">
                  <label className="field-label">Stok Minimum</label>
                  <input
                    type="number"
                    className="input"
                    value={newItem.stokMinimum}
                    onChange={(e) => setNewItem({ ...newItem, stokMinimum: Number(e.target.value) })}
                    required
                  />
                </div>
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
                <button
                  type="button"
                  className="btn btn-outline"
                  onClick={() => setAddModalOpen(false)}
                >
                  Batal
                </button>
                <button type="submit" className="btn btn-primary">
                  Simpan Barang
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Stok Opname */}
      {opnameTarget && (
        <div className="modal-backdrop" onClick={() => setOpnameTarget(null)}>
          <div className="modal-box" onClick={(e) => e.stopPropagation()}>
            <div className="card-header">
              <div>
                <h3 className="card-title">Stok Opname / Penyesuaian Fisik</h3>
                <p className="card-subtitle">
                  {opnameTarget.nama} (Stok tercatat: {opnameTarget.stok})
                </p>
              </div>
              <button
                type="button"
                className="btn btn-outline btn-icon"
                onClick={() => setOpnameTarget(null)}
              >
                <X size={16} />
              </button>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div className="field">
                <label className="field-label">Jumlah Stok Fisik Hasil Opname</label>
                <input
                  type="number"
                  min={0}
                  className="input"
                  value={opnameStok}
                  onChange={(e) => setOpnameStok(Number(e.target.value))}
                />
              </div>
              <div className="field">
                <label className="field-label">Keterangan / Alasan Selisih</label>
                <input
                  className="input"
                  value={opnameAlasan}
                  onChange={(e) => setOpnameAlasan(e.target.value)}
                />
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
                <button
                  type="button"
                  className="btn btn-outline"
                  onClick={() => setOpnameTarget(null)}
                >
                  Batal
                </button>
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => {
                    koreksiStokOpname(opnameTarget.id, opnameStok, opnameAlasan);
                    setOpnameTarget(null);
                  }}
                >
                  Simpan Opname
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
