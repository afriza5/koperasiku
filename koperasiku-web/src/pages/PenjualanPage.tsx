import React, { useMemo, useState } from 'react';
import {
  Banknote,
  BookOpen,
  Coffee,
  Cookie,
  Droplets,
  FileText,
  Folder,
  Minus,
  PenTool,
  Plus,
  Printer,
  QrCode,
  ScanLine,
  Shirt,
  ShoppingBag,
  Usb,
  UserCheck,
  Wallet,
  X,
} from 'lucide-react';
import { useKoperasi } from '../context/KoperasiContext';
import type { Barang, DetailPenjualan, Penjualan } from '../types/koperasi';
import { formatRupiah } from '../utils/format';

function ProductIcon({ iconKey }: { iconKey: Barang['iconKey'] }) {
  const props = { size: 18 };
  switch (iconKey) {
    case 'book':
      return <BookOpen {...props} />;
    case 'pen':
      return <PenTool {...props} />;
    case 'water':
      return <Droplets {...props} />;
    case 'shirt':
      return <Shirt {...props} />;
    case 'folder':
      return <Folder {...props} />;
    case 'bread':
      return <Cookie {...props} />;
    case 'usb':
      return <Usb {...props} />;
    case 'bag':
      return <ShoppingBag {...props} />;
    case 'coffee':
      return <Coffee {...props} />;
    default:
      return <FileText {...props} />;
  }
}

const CATEGORIES = ['Semua barang', 'Alat Tulis', 'Minuman & Camilan', 'Atribut Kampus', 'Elektronik'];

export const PenjualanPage: React.FC = () => {
  const { state, prosesPenjualan } = useKoperasi();
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('Semua barang');
  const [selectedAnggotaId, setSelectedAnggotaId] = useState<string>('ANG-001');
  const [metodeBayar, setMetodeBayar] = useState<'Tunai' | 'QRIS' | 'Potong Saldo Simpanan'>('Tunai');
  const [receiptModal, setReceiptModal] = useState<Penjualan | null>(null);

  // Default cart matching Figma prototype (Buku Tulis x2, Pulpen x3, Kaos Almamater x1, Air Mineral x1)
  const [cart, setCart] = useState<Record<string, number>>({
    'BRG-001': 2,
    'BRG-002': 3,
    'BRG-003': 1,
    'BRG-004': 1,
  });

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return state.barang.filter((b) => {
      const matchCat = selectedCategory === 'Semua barang' || b.kategori === selectedCategory;
      const matchSearch =
        !q ||
        b.nama.toLowerCase().includes(q) ||
        b.namaPendek.toLowerCase().includes(q) ||
        b.kode.toLowerCase().includes(q) ||
        b.deskripsi.toLowerCase().includes(q);
      return matchCat && matchSearch;
    });
  }, [state.barang, search, selectedCategory]);

  const selectedMember = useMemo(
    () => state.anggota.find((a) => a.id === selectedAnggotaId) || null,
    [state.anggota, selectedAnggotaId]
  );

  const cartItems: DetailPenjualan[] = useMemo(() => {
    return Object.entries(cart)
      .filter(([, qty]) => qty > 0)
      .map(([idBarang, qty]) => {
        const b = state.barang.find((x) => x.id === idBarang);
        if (!b) return null;
        return {
          idBarang: b.id,
          namaBarang: b.nama,
          qty,
          hargaSatuan: b.hargaJual,
          subtotal: b.hargaJual * qty,
        };
      })
      .filter(Boolean) as DetailPenjualan[];
  }, [cart, state.barang]);

  const subtotal = cartItems.reduce((s, i) => s + i.subtotal, 0);
  const diskon = selectedMember ? Math.round(subtotal * 0.05) : 0;
  const totalBayar = subtotal - diskon;
  const nextNotaNum = `#KOP-20261124-${String(state.penjualan.length + 18).padStart(3, '0')}`;

  const addToCart = (barang: Barang) => {
    const currentQty = cart[barang.id] || 0;
    if (currentQty >= barang.stok) return;
    setCart((prev) => ({ ...prev, [barang.id]: currentQty + 1 }));
  };

  const updateQty = (idBarang: string, delta: number) => {
    const item = state.barang.find((b) => b.id === idBarang);
    const maxStok = item ? item.stok : 99;
    setCart((prev) => {
      const next = (prev[idBarang] || 0) + delta;
      if (next <= 0) {
        const copy = { ...prev };
        delete copy[idBarang];
        return copy;
      }
      return { ...prev, [idBarang]: Math.min(maxStok, next) };
    });
  };

  const handleCheckout = () => {
    const sale = prosesPenjualan({
      idAnggota: selectedMember ? selectedMember.id : null,
      items: cartItems,
      metodeBayar,
    });
    if (sale) {
      setCart({});
      setReceiptModal(sale);
    }
  };

  return (
    <div className="main-workspace">
      <header className="top-header">
        <div>
          <h1 className="page-title">Kasir / Penjualan</h1>
          <p className="page-subtitle">Unit Usaha Toko Kampus • Gedung Student Center Lt. 1</p>
        </div>
        <div className="header-actions">
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 10,
              padding: '8px 14px',
              borderRadius: 12,
              background: 'var(--color-bg)',
              border: '1px solid var(--color-border)',
            }}
          >
            <div className="avatar-circle" style={{ width: 30, height: 30, fontSize: 11 }}>
              SR
            </div>
            <div>
              <div style={{ fontSize: 12.5, fontWeight: 600 }}>Kasir: Siti Rahmawati</div>
              <div style={{ fontSize: 11, color: 'var(--color-text-secondary)' }}>
                Shift Pagi (08.00–14.00 WIB) • 24 Nov 2026
              </div>
            </div>
          </div>
          <span className="pill pill-green">
            <span className="dot dot-green" /> Kasir Aktif
          </span>
        </div>
      </header>

      <div className="page-content">
        <div className="grid-pos">
          {/* Left: Product Catalog */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div className="card card-compact">
              <div className="search-input-wrap" style={{ marginBottom: 14 }}>
                <ScanLine size={17} />
                <input
                  type="text"
                  className="input"
                  placeholder="Cari atau scan barcode barang (contoh: BRG-001, Buku Tulis...)"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>
              <div className="chips-row">
                {CATEGORIES.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    className={`chip ${selectedCategory === cat ? 'active' : ''}`}
                    onClick={() => setSelectedCategory(cat)}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            <div className="product-grid">
              {filteredProducts.map((b) => {
                const isOut = b.stok === 0;
                const isLow = b.stok > 0 && b.stok < b.stokMinimum;
                const inCart = cart[b.id] || 0;
                return (
                  <button
                    key={b.id}
                    type="button"
                    className="product-card"
                    disabled={isOut}
                    onClick={() => addToCart(b)}
                  >
                    <div className="product-card-top">
                      <div className="product-icon-box">
                        <ProductIcon iconKey={b.iconKey} />
                      </div>
                      <span
                        className={`pill ${isOut ? 'pill-red' : isLow ? 'pill-amber' : 'pill-green'}`}
                      >
                        {isOut ? 'Habis' : `Stok: ${b.stok}`}
                      </span>
                    </div>
                    <div>
                      <div className="product-name">{b.namaPendek}</div>
                      <div className="product-desc">{b.deskripsi}</div>
                    </div>
                    <div className="product-footer">
                      <span className="product-price">{formatRupiah(b.hargaJual)}</span>
                      <span
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: 4,
                          color: 'var(--color-primary)',
                          fontWeight: 600,
                          fontSize: 12.5,
                        }}
                      >
                        {inCart > 0 && <span className="pill pill-green">{inCart}x</span>}
                        <Plus size={18} />
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right: Transaksi Saat Ini */}
          <aside className="card cart-panel">
            <div className="card-header" style={{ marginBottom: 14 }}>
              <div>
                <h2 className="card-title">Transaksi Saat Ini</h2>
                <p className="card-subtitle">No. Nota: {nextNotaNum}</p>
              </div>
              <button
                type="button"
                className="btn-ghost-danger"
                onClick={() => setCart({})}
                disabled={cartItems.length === 0}
              >
                Kosongkan
              </button>
            </div>

            <div className="field" style={{ marginBottom: 10 }}>
              <label className="field-label">NIM / No. Anggota</label>
              <div className="search-input-wrap">
                <UserCheck size={16} />
                <select
                  className="select"
                  style={{ paddingLeft: 36 }}
                  value={selectedAnggotaId}
                  onChange={(e) => setSelectedAnggotaId(e.target.value)}
                >
                  <option value="">Non-Anggota / Pembeli Umum (Harga Normal)</option>
                  {state.anggota.map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.nim} — {a.nama}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginBottom: 16,
                paddingBottom: 14,
                borderBottom: '1px solid var(--color-border)',
              }}
            >
              {selectedMember ? (
                <>
                  <span className="pill pill-green">
                    <span className="dot dot-green" /> Anggota Aktif - Diskon 5%
                  </span>
                  <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--color-text-secondary)' }}>
                    Saldo: {formatRupiah(selectedMember.simpananSukarela)}
                  </span>
                </>
              ) : (
                <span className="pill pill-neutral">Pembeli Umum — Harga Normal</span>
              )}
            </div>

            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginBottom: 10,
              }}
            >
              <span style={{ fontSize: 12.5, fontWeight: 600, color: 'var(--color-text-secondary)' }}>
                Daftar barang
              </span>
              <span style={{ fontSize: 12, color: 'var(--color-text-secondary)' }}>
                {cartItems.length} jenis barang
              </span>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 16 }}>
              {cartItems.length === 0 ? (
                <div
                  style={{
                    padding: '24px 12px',
                    textAlign: 'center',
                    borderRadius: 10,
                    background: 'var(--color-bg)',
                    color: 'var(--color-text-secondary)',
                    fontSize: 13,
                  }}
                >
                  Klik produk di katalog untuk menambahkan ke keranjang belanja.
                </div>
              ) : (
                cartItems.map((item) => (
                  <div key={item.idBarang} className="cart-item">
                    <div style={{ minWidth: 0 }}>
                      <div style={{ fontSize: 13, fontWeight: 600 }}>{item.namaBarang}</div>
                      <div style={{ fontSize: 11.5, color: 'var(--color-text-secondary)' }}>
                        {formatRupiah(item.hargaSatuan)} × {item.qty} = {formatRupiah(item.subtotal)}
                      </div>
                    </div>
                    <div className="qty-controls">
                      <button
                        type="button"
                        className="qty-btn"
                        aria-label={`Kurangi ${item.namaBarang}`}
                        onClick={() => updateQty(item.idBarang, -1)}
                      >
                        <Minus size={13} />
                      </button>
                      <span style={{ minWidth: 18, textAlign: 'center', fontWeight: 600 }}>
                        {item.qty}
                      </span>
                      <button
                        type="button"
                        className="qty-btn"
                        aria-label={`Tambah ${item.namaBarang}`}
                        onClick={() => updateQty(item.idBarang, 1)}
                      >
                        <Plus size={13} />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>

            <div
              style={{
                borderTop: '1px solid var(--color-border)',
                paddingTop: 14,
                display: 'flex',
                flexDirection: 'column',
                gap: 8,
                marginBottom: 16,
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13.5 }}>
                <span className="text-muted">Subtotal</span>
                <span style={{ fontWeight: 600 }}>{formatRupiah(subtotal)}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13.5 }}>
                <span className="text-green">Diskon anggota (5%)</span>
                <span className="text-green">{diskon > 0 ? `- ${formatRupiah(diskon)}` : 'Rp 0'}</span>
              </div>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'baseline',
                  paddingTop: 8,
                  borderTop: '1px dashed var(--color-border)',
                }}
              >
                <span style={{ fontWeight: 700, fontSize: 15 }}>Total bayar</span>
                <span style={{ fontWeight: 700, fontSize: 22 }}>{formatRupiah(totalBayar)}</span>
              </div>
            </div>

            <div style={{ marginBottom: 16 }}>
              <div className="field-label" style={{ marginBottom: 8 }}>
                Metode pembayaran
              </div>
              <div className="pay-methods">
                {(
                  [
                    { id: 'Tunai', label: 'Tunai', icon: Banknote },
                    { id: 'QRIS', label: 'QRIS', icon: QrCode },
                    { id: 'Potong Saldo Simpanan', label: 'Potong Saldo Simpanan', icon: Wallet },
                  ] as const
                ).map((m) => {
                  const Icon = m.icon;
                  return (
                    <button
                      key={m.id}
                      type="button"
                      className={`pay-method-btn ${metodeBayar === m.id ? 'active' : ''}`}
                      onClick={() => setMetodeBayar(m.id)}
                    >
                      <Icon size={17} />
                      <span>{m.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <button
              type="button"
              className="btn btn-primary"
              style={{ width: '100%', padding: '12px 16px' }}
              disabled={cartItems.length === 0}
              onClick={handleCheckout}
            >
              <Printer size={17} />
              Bayar dan Cetak Nota
            </button>
          </aside>
        </div>
      </div>

      {/* Receipt Modal (TPS → OAS preview) */}
      {receiptModal && (
        <div className="modal-backdrop" onClick={() => setReceiptModal(null)}>
          <div className="modal-box" style={{ maxWidth: 460 }} onClick={(e) => e.stopPropagation()}>
            <div className="card-header">
              <div>
                <span className="pill pill-green" style={{ marginBottom: 6 }}>
                  TPS → OAS Otomatis
                </span>
                <h3 className="card-title">Nota Penjualan KoperasiKu</h3>
                <p className="card-subtitle">
                  {receiptModal.noNota} • {receiptModal.tanggal}
                </p>
              </div>
              <button
                type="button"
                className="btn btn-outline btn-icon"
                onClick={() => setReceiptModal(null)}
              >
                <X size={16} />
              </button>
            </div>
            <div
              style={{
                background: 'var(--color-bg)',
                borderRadius: 12,
                padding: 16,
                border: '1px dashed var(--color-border-strong)',
                marginBottom: 16,
                fontSize: 13,
              }}
            >
              <div style={{ marginBottom: 10 }}>
                <strong>Pembeli:</strong> {receiptModal.namaPembeli}
                <br />
                <strong>Kasir:</strong> {receiptModal.petugas}
                <br />
                <strong>Metode:</strong> {receiptModal.metodeBayar}
              </div>
              <div style={{ borderTop: '1px solid var(--color-border)', paddingTop: 10 }}>
                {receiptModal.items.map((i) => (
                  <div
                    key={i.idBarang}
                    style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 5 }}
                  >
                    <span>
                      {i.namaBarang} ×{i.qty}
                    </span>
                    <span>{formatRupiah(i.subtotal)}</span>
                  </div>
                ))}
              </div>
              <div
                style={{
                  borderTop: '1px solid var(--color-border)',
                  paddingTop: 10,
                  marginTop: 8,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 4,
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span>Subtotal</span>
                  <span>{formatRupiah(receiptModal.subtotal)}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }} className="text-green">
                  <span>Diskon Anggota (5%)</span>
                  <span>{formatRupiah(-receiptModal.diskon)}</span>
                </div>
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    fontWeight: 700,
                    fontSize: 15,
                    marginTop: 4,
                  }}
                >
                  <span>TOTAL LUNAS</span>
                  <span>{formatRupiah(receiptModal.total)}</span>
                </div>
              </div>
            </div>
            <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
              <button type="button" className="btn btn-outline" onClick={() => window.print()}>
                <Printer size={15} /> Cetak Nota
              </button>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => setReceiptModal(null)}
              >
                Selesai
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
