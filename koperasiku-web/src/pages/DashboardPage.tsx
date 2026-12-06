import React, { useMemo, useState } from 'react';
import { Bell, Download } from 'lucide-react';
import { useKoperasi } from '../context/KoperasiContext';
import { BASELINE_MIS } from '../data/initialData';
import { downloadCsv, formatJuta, formatRupiah } from '../utils/format';

export const DashboardPage: React.FC = () => {
  const { state, mis, setActivePage, buatPesananPemasok, showToast } = useKoperasi();
  const [period, setPeriod] = useState('Bulan Ini (Nov 2026)');
  const [notifOpen, setNotifOpen] = useState(false);

  const periodFactor = period.includes('Okt') ? 0.88 : period.includes('Kuartal') ? 2.85 : 1;

  const omzetDisplay = Math.round(mis.omzetBulanIni * periodFactor);
  const labaDisplay = Math.round(mis.labaBersih * periodFactor);

  // Top 5 products live from barang
  const topProducts = useMemo(() => {
    return [...state.barang]
      .sort((a, b) => b.terjualBulanIni * b.hargaJual - a.terjualBulanIni * a.hargaJual)
      .slice(0, 5);
  }, [state.barang]);

  const lowStockList = useMemo(() => {
    return state.barang
      .filter((b) => b.stok < b.stokMinimum)
      .sort((a, b) => a.stok - b.stok)
      .slice(0, 4);
  }, [state.barang]);

  const overdueLoans = useMemo(() => {
    return state.pinjaman
      .map((p) => {
        const overdue = p.angsuran.find((a) => a.status === 'Menunggak');
        return overdue ? { pinjaman: p, overdue } : null;
      })
      .filter(Boolean) as { pinjaman: (typeof state.pinjaman)[number]; overdue: (typeof state.pinjaman)[number]['angsuran'][number] }[];
  }, [state.pinjaman]);

  // 12-Month Sales Trend points (updating Nov live!)
  const trendData = useMemo(() => {
    return BASELINE_MIS.tren12Bulan.map((d, idx) =>
      idx === BASELINE_MIS.tren12Bulan.length - 1
        ? { ...d, nilai: Number((mis.omzetBulanIni / 1_000_000).toFixed(2)) }
        : d
    );
  }, [mis.omzetBulanIni]);

  // SVG Line Chart coordinate helper
  const chartW = 390;
  const chartH = 148;
  const padL = 32;
  const padR = 14;
  const padT = 14;
  const padB = 26;
  const minVal = 10;
  const maxVal = Math.max(26, Math.ceil(Math.max(...trendData.map((d) => d.nilai)) + 1));

  const points = trendData.map((d, i) => {
    const x = padL + (i / (trendData.length - 1)) * (chartW - padL - padR);
    const y = padT + ((maxVal - d.nilai) / (maxVal - minVal)) * (chartH - padT - padB);
    return { ...d, x, y };
  });

  const linePath = points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' ');
  const areaPath = `${linePath} L ${points[points.length - 1].x.toFixed(1)} ${(chartH - padB).toFixed(1)} L ${points[0].x.toFixed(1)} ${(chartH - padB).toFixed(1)} Z`;

  // Category horizontal bar max
  const maxCatVal = Math.max(...mis.kategoriOmzet.map((c) => c.nominal), 1);

  // Donut Chart (Wajib, Sukarela, Pokok)
  const totalSimp = Math.max(1, mis.totalSimpanan);
  const wajibPct = Math.round((mis.simpananWajib / totalSimp) * 100);
  const sukarelaPct = Math.round((mis.simpananSukarela / totalSimp) * 100);
  const pokokPct = Math.max(0, 100 - wajibPct - sukarelaPct);

  const radius = 44;
  const circ = 2 * Math.PI * radius;
  const wajibLen = (wajibPct / 100) * circ;
  const sukarelaLen = (sukarelaPct / 100) * circ;
  const pokokLen = (pokokPct / 100) * circ;

  const totalProdiMembers = mis.prodiGrowth.reduce((s, p) => s + p.count, 0);

  const handleExportDashboard = () => {
    downloadCsv(
      'Dashboard_Manajerial_KoperasiKu_Nov2026.csv',
      ['Indikator', 'Nilai'],
      [
        ['Omzet Bulan Ini', omzetDisplay],
        ['Laba Bersih', labaDisplay],
        ['Total Simpanan', mis.totalSimpanan],
        ['Pinjaman Beredar', mis.pinjamanBeredar],
        ['Anggota Aktif', mis.anggotaAktif],
        ['Pinjaman Menunggak', mis.totalTunggakan],
      ]
    );
    showToast('Ringkasan Dashboard Manajerial diekspor ke CSV (Excel).');
  };

  return (
    <div className="main-workspace">
      <header className="top-header">
        <div>
          <h1 className="page-title">Dashboard Manajerial</h1>
          <p className="page-subtitle">
            Ringkasan kinerja keuangan dan operasional untuk Ketua &amp; Bendahara
          </p>
        </div>
        <div className="header-actions">
          <select
            className="select"
            style={{ width: 'auto', background: 'var(--color-surface)' }}
            value={period}
            onChange={(e) => setPeriod(e.target.value)}
            aria-label="Filter rentang waktu"
          >
            <option>Bulan Ini (Nov 2026)</option>
            <option>Bulan Lalu (Okt 2026)</option>
            <option>Kuartal 4 (Sep–Nov 2026)</option>
          </select>

          <button
            type="button"
            className="btn btn-outline-green"
            onClick={handleExportDashboard}
          >
            <Download size={15} />
            Ekspor Laporan (PDF/Excel)
          </button>

          <button
            type="button"
            className="btn btn-outline btn-icon"
            aria-label="Notifikasi peringatan"
            onClick={() => setNotifOpen((v) => !v)}
          >
            <Bell size={17} />
            <span
              style={{
                position: 'absolute',
                top: -4,
                right: -4,
                minWidth: 18,
                height: 18,
                borderRadius: 99,
                background: 'var(--color-amber)',
                color: '#2a1800',
                fontSize: 10.5,
                fontWeight: 700,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              {overdueLoans.length}
            </span>
          </button>
        </div>
      </header>

      <div className="page-content">
        {/* Alert Strip */}
        <div className="alert-strip" role="status">
          <div className="alert-strip-left">
            <Bell size={17} style={{ flexShrink: 0 }} />
            <div>
              <strong>Peringatan Operasional:</strong> {mis.stokMenipisCount + mis.barangHabisCount}{' '}
              barang di bawah stok minimum dan {overdueLoans.length} anggota memiliki angsuran
              pinjaman jatuh tempo.
            </div>
          </div>
          <button
            type="button"
            className="alert-link"
            onClick={() => setActivePage('stok')}
          >
            Tinjau sekarang
          </button>
        </div>

        {notifOpen && (
          <div className="card card-compact" style={{ borderColor: 'var(--color-amber-border)' }}>
            <div className="card-header" style={{ marginBottom: 10 }}>
              <h3 className="card-title" style={{ fontSize: 14 }}>
                Pusat Notifikasi &amp; Pengingat Otomatis (OAS + MIS)
              </h3>
              <button
                type="button"
                className="btn btn-sm btn-outline"
                onClick={() => setNotifOpen(false)}
              >
                Tutup
              </button>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <div className="soft-row amber">
                <span>
                  <strong>Stok Habis:</strong> Kertas HVS A4 80gr (Rim) stok 0 — perlu segera PO ke CV Mitra Stationery.
                </span>
                <button type="button" className="btn btn-sm btn-primary" onClick={() => setActivePage('stok')}>
                  Buka Stok
                </button>
              </div>
              <div className="soft-row danger">
                <span>
                  <strong>Jatuh Tempo Pinjaman:</strong> {overdueLoans.length} anggota melewati tanggal 10 Nov 2026 (Total {formatRupiah(mis.totalTunggakan)}).
                </span>
                <button type="button" className="btn btn-sm btn-outline" onClick={() => setActivePage('pinjaman')}>
                  Kelola Pinjaman
                </button>
              </div>
              <div className="soft-row">
                <span>
                  <strong>Agenda RAT 2026:</strong> Rapat Anggota Tahunan dijadwalkan 15 Des 2026 di Auditorium FT UNY.
                </span>
                <button type="button" className="btn btn-sm btn-outline" onClick={() => setActivePage('dokumen')}>
                  Buka OAS
                </button>
              </div>
            </div>
          </div>
        )}

        {/* 6 Primary KPI Cards */}
        <section className="grid-3" aria-label="Indikator kinerja utama">
          <article className="kpi-card">
            <div className="kpi-top">
              <span className="kpi-label">Omzet Bulan Ini</span>
              <span className="pill pill-green">+14,2%</span>
            </div>
            <div className="kpi-value">{formatRupiah(omzetDisplay)}</div>
          </article>

          <article className="kpi-card">
            <div className="kpi-top">
              <span className="kpi-label">Laba Bersih</span>
              <span className="pill pill-green">+8,6%</span>
            </div>
            <div className="kpi-value">{formatRupiah(labaDisplay)}</div>
          </article>

          <article className="kpi-card">
            <div className="kpi-top">
              <span className="kpi-label">Total Simpanan</span>
              <span className="pill pill-green">+12,4%</span>
            </div>
            <div className="kpi-value">{formatRupiah(mis.totalSimpanan)}</div>
          </article>

          <article className="kpi-card">
            <div className="kpi-top">
              <span className="kpi-label">Pinjaman Beredar</span>
              <span className="pill pill-amber">+3,1%</span>
            </div>
            <div className="kpi-value">{formatRupiah(mis.pinjamanBeredar)}</div>
          </article>

          <article className="kpi-card">
            <div className="kpi-top">
              <span className="kpi-label">Anggota Aktif</span>
              <span className="pill pill-green">+{18 + state.deltaAnggota} baru</span>
            </div>
            <div className="kpi-value">{mis.anggotaAktif} Mahasiswa</div>
          </article>

          <article className="kpi-card">
            <div className="kpi-top">
              <span className="kpi-label">Pinjaman Menunggak</span>
              <span className="pill pill-red">{overdueLoans.length} anggota</span>
            </div>
            <div className="kpi-value danger">{formatRupiah(mis.totalTunggakan)}</div>
          </article>
        </section>

        {/* 3 Performance Charts */}
        <section className="grid-charts" aria-label="Grafik kinerja koperasi">
          {/* 1. Line Chart: Tren Penjualan 12 Bulan */}
          <article className="card">
            <div className="card-header">
              <div>
                <h2 className="card-title">Tren Penjualan 12 Bulan</h2>
                <p className="card-subtitle">Des 2025 – Nov 2026 (dalam jutaan Rp)</p>
              </div>
              <span className="pill pill-green">Puncak: Nov</span>
            </div>
            <svg viewBox={`0 0 ${chartW} ${chartH}`} style={{ width: '100%', height: 'auto', display: 'block' }}>
              <defs>
                <linearGradient id="trendGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#1b7f5c" stopOpacity="0.24" />
                  <stop offset="100%" stopColor="#1b7f5c" stopOpacity="0.02" />
                </linearGradient>
              </defs>
              {[10, 15, 20, 25].map((tick) => {
                const y = padT + ((maxVal - tick) / (maxVal - minVal)) * (chartH - padT - padB);
                return (
                  <g key={tick}>
                    <line
                      x1={padL}
                      x2={chartW - padR}
                      y1={y}
                      y2={y}
                      stroke="#eff1f0"
                      strokeDasharray="3 3"
                    />
                    <text x={padL - 8} y={y + 3} textAnchor="end" fontSize="9.5" fill="#6c7270">
                      {tick}
                    </text>
                  </g>
                );
              })}
              <path d={areaPath} fill="url(#trendGrad)" />
              <path d={linePath} fill="none" stroke="#1b7f5c" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
              {points.map((p, i) => {
                const showLabel = i === 0 || i === 3 || i === 6 || i === 9 || i === 11;
                const isLast = i === points.length - 1;
                return (
                  <g key={p.bulan}>
                    {isLast && (
                      <circle cx={p.x} cy={p.y} r="4.5" fill="#1b7f5c" stroke="#ffffff" strokeWidth="2" />
                    )}
                    {showLabel && (
                      <text
                        x={p.x}
                        y={chartH - 6}
                        textAnchor="middle"
                        fontSize="10"
                        fontWeight={isLast ? 700 : 500}
                        fill={isLast ? '#1b7f5c' : '#6c7270'}
                      >
                        {p.bulan}
                      </text>
                    )}
                  </g>
                );
              })}
            </svg>
          </article>

          {/* 2. Bar Chart: Penjualan per Kategori */}
          <article className="card">
            <div className="card-header">
              <div>
                <h2 className="card-title">Penjualan per Kategori</h2>
                <p className="card-subtitle">Kontribusi omzet bulan November 2026</p>
              </div>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              {mis.kategoriOmzet.map((c, idx) => {
                const pct = Math.round((c.nominal / maxCatVal) * 100);
                return (
                  <div key={c.kategori}>
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        fontSize: 13,
                        fontWeight: 600,
                        marginBottom: 6,
                      }}
                    >
                      <span>{c.kategori}</span>
                      <span>{formatRupiah(c.nominal)}</span>
                    </div>
                    <div className="bar-track">
                      <div
                        className={`bar-fill ${idx < 2 ? 'green' : 'amber'}`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </article>

          {/* 3. Donut Chart: Komposisi Simpanan */}
          <article className="card">
            <div className="card-header">
              <div>
                <h2 className="card-title">Komposisi Simpanan</h2>
                <p className="card-subtitle">Pokok, Wajib &amp; Sukarela</p>
              </div>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14 }}>
              <svg width="128" height="128" viewBox="0 0 120 120">
                <g transform="rotate(-90 60 60)">
                  <circle
                    cx="60"
                    cy="60"
                    r={radius}
                    fill="none"
                    stroke="#1b7f5c"
                    strokeWidth="15"
                    strokeDasharray={`${wajibLen} ${circ}`}
                    strokeDashoffset={0}
                  />
                  <circle
                    cx="60"
                    cy="60"
                    r={radius}
                    fill="none"
                    stroke="#f5a524"
                    strokeWidth="15"
                    strokeDasharray={`${sukarelaLen} ${circ}`}
                    strokeDashoffset={-wajibLen}
                  />
                  <circle
                    cx="60"
                    cy="60"
                    r={radius}
                    fill="none"
                    stroke="#86c5a3"
                    strokeWidth="15"
                    strokeDasharray={`${pokokLen} ${circ}`}
                    strokeDashoffset={-(wajibLen + sukarelaLen)}
                  />
                </g>
                <text x="60" y="57" textAnchor="middle" fontSize="13.5" fontWeight="700" fill="#191c1c">
                  {formatJuta(mis.totalSimpanan)}
                </text>
                <text x="60" y="71" textAnchor="middle" fontSize="9.5" fill="#6c7270">
                  Total Saldo
                </text>
              </svg>

              <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: 7, fontSize: 12.5 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
                    <span className="dot" style={{ background: '#1b7f5c' }} /> Wajib ({wajibPct}%)
                  </span>
                  <strong>Rp {formatJuta(mis.simpananWajib)}</strong>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
                    <span className="dot" style={{ background: '#f5a524' }} /> Sukarela ({sukarelaPct}%)
                  </span>
                  <strong>Rp {formatJuta(mis.simpananSukarela)}</strong>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
                    <span className="dot" style={{ background: '#86c5a3' }} /> Pokok ({pokokPct}%)
                  </span>
                  <strong>Rp {formatJuta(mis.simpananPokok)}</strong>
                </div>
              </div>
            </div>
          </article>
        </section>

        {/* Bottom 4 Operational Summary Cards */}
        <section className="grid-2" aria-label="Ringkasan operasional dan pertumbuhan">
          {/* 1. Barang Terlaris (Top 5) */}
          <article className="card">
            <div className="card-header">
              <h2 className="card-title">Barang Terlaris (Top 5)</h2>
              <span className="text-muted" style={{ fontSize: 12.5 }}>
                Bulan November 2026
              </span>
            </div>
            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Produk</th>
                    <th className="text-right">Terjual</th>
                    <th className="text-right">Omzet</th>
                  </tr>
                </thead>
                <tbody>
                  {topProducts.map((p, idx) => (
                    <tr key={p.id}>
                      <td style={{ fontWeight: 500 }}>
                        {idx + 1}. {p.nama}
                      </td>
                      <td className="text-right text-muted">{p.terjualBulanIni} pcs</td>
                      <td className="text-right" style={{ fontWeight: 600 }}>
                        {formatRupiah(p.terjualBulanIni * p.hargaJual)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </article>

          {/* 2. Stok Menipis with Reorder Buttons */}
          <article className="card">
            <div className="card-header">
              <h2 className="card-title">Stok Menipis</h2>
              <span className="pill pill-amber">Perlu Pengadaan</span>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {lowStockList.length === 0 ? (
                <div className="soft-row">Semua stok barang berada di atas batas minimum.</div>
              ) : (
                lowStockList.map((b) => {
                  const isOut = b.stok === 0;
                  const sup = state.pemasok.find((s) => s.kategori === b.kategori) || state.pemasok[0];
                  return (
                    <div key={b.id} className={`soft-row ${isOut ? 'danger' : 'amber'}`}>
                      <div>
                        <div style={{ fontWeight: 600, fontSize: 13.5 }}>{b.nama}</div>
                        <div
                          style={{
                            fontSize: 12,
                            color: isOut ? 'var(--color-danger)' : 'var(--color-amber-text)',
                          }}
                        >
                          Sisa {b.stok} • Minimum {b.stokMinimum}
                        </div>
                      </div>
                      <button
                        type="button"
                        className={`btn btn-sm ${isOut ? 'btn-primary' : 'btn-outline-green'}`}
                        onClick={() => buatPesananPemasok(b.id, sup.id, b.stokMinimum * 2)}
                      >
                        Pesan Ulang
                      </button>
                    </div>
                  );
                })
              )}
            </div>
          </article>

          {/* 3. Tunggakan Pinjaman */}
          <article className="card">
            <div className="card-header">
              <h2 className="card-title">Tunggakan Pinjaman</h2>
              <span className="pill pill-red">{overdueLoans.length} Jatuh Tempo</span>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {overdueLoans.length === 0 ? (
                <div className="soft-row">Tidak ada tunggakan pinjaman saat ini.</div>
              ) : (
                overdueLoans.map(({ pinjaman, overdue }) => (
                  <div
                    key={pinjaman.id}
                    className="soft-row"
                    style={{ cursor: 'pointer' }}
                    onClick={() => setActivePage('pinjaman')}
                    title="Klik untuk tindak lanjut penagihan atau catat ke KMS"
                  >
                    <div>
                      <div style={{ fontWeight: 600, fontSize: 13.5 }}>
                        {pinjaman.namaAnggota} • NIM {pinjaman.nimAnggota}
                      </div>
                      <div className="text-muted" style={{ fontSize: 12 }}>
                        Angsuran ke-{overdue.angsuranKe}: {formatRupiah(overdue.jumlahTagihan)}
                      </div>
                    </div>
                    <span
                      className={`pill ${
                        (overdue.hariTerlambat || 0) >= 8 ? 'pill-red' : 'pill-amber'
                      }`}
                    >
                      {overdue.hariTerlambat} hari terlambat
                    </span>
                  </div>
                ))
              )}
            </div>
          </article>

          {/* 4. Pertumbuhan Anggota per Prodi */}
          <article className="card">
            <div className="card-header">
              <h2 className="card-title">Pertumbuhan Anggota per Prodi</h2>
              <span className="text-muted" style={{ fontSize: 12.5 }}>
                Total {totalProdiMembers} Anggota
              </span>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 13 }}>
              {mis.prodiGrowth.map((p, idx) => {
                const pct = Math.round((p.count / Math.max(1, totalProdiMembers)) * 100);
                const maxCount = Math.max(...mis.prodiGrowth.map((x) => x.count), 1);
                return (
                  <div key={p.prodi}>
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        fontSize: 13,
                        fontWeight: 600,
                        marginBottom: 5,
                      }}
                    >
                      <span>{p.prodi}</span>
                      <span className="text-muted">
                        {p.count} anggota ({pct}%)
                      </span>
                    </div>
                    <div className="bar-track">
                      <div
                        className={`bar-fill ${idx < 3 ? 'green' : 'amber'}`}
                        style={{ width: `${Math.round((p.count / maxCount) * 100)}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </article>
        </section>
      </div>
    </div>
  );
};
