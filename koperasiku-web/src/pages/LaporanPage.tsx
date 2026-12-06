import React, { useMemo, useState } from 'react';
import { Download, Printer } from 'lucide-react';
import { useKoperasi } from '../context/KoperasiContext';
import { BASELINE_MIS } from '../data/initialData';
import { downloadCsv, formatRupiah } from '../utils/format';

type ReportTab = 'laba-rugi' | 'neraca' | 'arus-kas' | 'shu';

export const LaporanPage: React.FC = () => {
  const { state, mis, showToast } = useKoperasi();
  const [tab, setTab] = useState<ReportTab>('laba-rugi');
  const [periode, setPeriode] = useState('Periode: November 2026');

  // SHU Allocation Percentages (configurable for RAT simulation)
  const [persenJasaSimpanan, setPersenJasaSimpanan] = useState(40);
  const [persenJasaTransaksi, setPersenJasaTransaksi] = useState(35);
  const persenCadanganDanPengurus = Math.max(0, 100 - persenJasaSimpanan - persenJasaTransaksi);

  const totalPendapatanLalu =
    BASELINE_MIS.omzetBulanLalu +
    BASELINE_MIS.pendapatanJasaPinjamanLalu +
    BASELINE_MIS.pendapatanAdminLalu;
  const totalBebanLalu =
    BASELINE_MIS.hppBulanLalu +
    BASELINE_MIS.bebanInsentifLalu +
    BASELINE_MIS.bebanListrikLalu +
    BASELINE_MIS.bebanPenyusutanLalu;
  const labaBersihLalu = totalPendapatanLalu - totalBebanLalu;

  const pertumbuhanOmzet = (
    ((mis.omzetBulanIni - BASELINE_MIS.omzetBulanLalu) / BASELINE_MIS.omzetBulanLalu) *
    100
  ).toFixed(1);
  const kenaikanLaba = (((mis.labaBersih - labaBersihLalu) / labaBersihLalu) * 100).toFixed(1);
  const marginLaba = ((mis.labaBersih / mis.totalPendapatan) * 100).toFixed(1);

  // Annualized SHU estimate (12x monthly surplus for RAT simulation)
  const shuTahunan = mis.labaBersih * 12;
  const poolJasaSimpanan = Math.round((shuTahunan * persenJasaSimpanan) / 100);
  const poolJasaTransaksi = Math.round((shuTahunan * persenJasaTransaksi) / 100);

  const memberShuRows = useMemo(() => {
    const sumSimpananSample = state.anggota.reduce(
      (s, a) => s + a.simpananPokok + a.simpananWajib + a.simpananSukarela,
      0
    );
    const sumBelanjaSample = state.anggota.reduce((s, a) => s + a.totalBelanjaTahunIni, 0);

    return state.anggota.map((a) => {
      const totalSimp = a.simpananPokok + a.simpananWajib + a.simpananSukarela;
      // Scale sample ratio realistically for demo clarity (representing active subset share)
      const jasaSimp = Math.round((totalSimp / Math.max(1, sumSimpananSample)) * (poolJasaSimpanan * 0.12));
      const jasaTrans = Math.round((a.totalBelanjaTahunIni / Math.max(1, sumBelanjaSample)) * (poolJasaTransaksi * 0.12));
      return {
        anggota: a,
        totalSimp,
        jasaSimp,
        jasaTrans,
        totalShu: jasaSimp + jasaTrans,
      };
    });
  }, [state.anggota, poolJasaSimpanan, poolJasaTransaksi]);

  const handleDownload = () => {
    if (tab === 'shu') {
      downloadCsv(
        'Rekap_SHU_Anggota_KoperasiKu_2026.csv',
        ['No. Anggota', 'NIM', 'Nama', 'Total Simpanan', 'Belanja Thn Ini', 'Jasa Simpanan', 'Jasa Transaksi', 'Total SHU'],
        memberShuRows.map((r) => [
          r.anggota.noAnggota,
          r.anggota.nim,
          r.anggota.nama,
          r.totalSimp,
          r.anggota.totalBelanjaTahunIni,
          r.jasaSimp,
          r.jasaTrans,
          r.totalShu,
        ])
      );
    } else {
      downloadCsv(
        'Laporan_Laba_Rugi_KoperasiKu_Nov2026.csv',
        ['Akun / Pos Keuangan', 'Bulan Ini (Nov 2026)', 'Bulan Lalu (Okt 2026)'],
        [
          ['Penjualan Unit Toko Kampus', mis.omzetBulanIni, BASELINE_MIS.omzetBulanLalu],
          ['Pendapatan Jasa Pinjaman (Margin 1,5%)', mis.pendapatanJasaPinjaman, BASELINE_MIS.pendapatanJasaPinjamanLalu],
          ['Pendapatan Administrasi Anggota', BASELINE_MIS.pendapatanAdmin, BASELINE_MIS.pendapatanAdminLalu],
          ['Subtotal Pendapatan', mis.totalPendapatan, totalPendapatanLalu],
          ['Harga Pokok Penjualan (HPP)', mis.hppBulanIni, BASELINE_MIS.hppBulanLalu],
          ['Beban Insentif Kasir & Pengurus', BASELINE_MIS.bebanInsentif, BASELINE_MIS.bebanInsentifLalu],
          ['Beban Perlengkapan & Listrik Toko', BASELINE_MIS.bebanListrik, BASELINE_MIS.bebanListrikLalu],
          ['Beban Penyusutan Peralatan', BASELINE_MIS.bebanPenyusutan, BASELINE_MIS.bebanPenyusutanLalu],
          ['Subtotal Beban', mis.totalBeban, totalBebanLalu],
          ['Laba Bersih (SHU Bulan Ini)', mis.labaBersih, labaBersihLalu],
        ]
      );
    }
    showToast('File laporan keuangan berhasil diunduh!');
  };

  // Grouped comparison bar heights (max 30Jt)
  const maxBar = 30_000_000;
  const chartGroups = [
    { label: 'Pendapatan', now: mis.totalPendapatan, prev: totalPendapatanLalu },
    { label: 'Beban', now: mis.totalBeban, prev: totalBebanLalu },
    { label: 'Laba Bersih', now: mis.labaBersih, prev: labaBersihLalu },
  ];

  // Neraca calculations
  const kasBank = Math.max(0, mis.totalSimpanan + mis.labaBersih - mis.pinjamanBeredar - mis.nilaiPersediaan + 12_400_000);
  const peralatanInventaris = 14_500_000;
  const totalAktiva = kasBank + mis.pinjamanBeredar + mis.nilaiPersediaan + peralatanInventaris;
  const danaCadangan = Math.max(0, totalAktiva - mis.totalSimpanan - mis.labaBersih);

  return (
    <div className="main-workspace">
      <header className="top-header">
        <div>
          <h1 className="page-title">Laporan Keuangan</h1>
          <p className="page-subtitle">
            Pelaporan akuntansi koperasi mahasiswa dan perhitungan Sisa Hasil Usaha (SHU)
          </p>
        </div>
        <div className="header-actions">
          <select
            className="select"
            style={{ width: 'auto', background: 'var(--color-surface)' }}
            value={periode}
            onChange={(e) => setPeriode(e.target.value)}
            aria-label="Pilih periode laporan"
          >
            <option>Periode: November 2026</option>
            <option>Periode: Oktober 2026</option>
            <option>Tahun Buku 2026 (RAT)</option>
          </select>
          <button type="button" className="btn btn-outline" onClick={() => window.print()}>
            <Printer size={15} /> Cetak
          </button>
          <button type="button" className="btn btn-primary" onClick={handleDownload}>
            <Download size={15} /> Unduh PDF / CSV
          </button>
        </div>
      </header>

      <div className="page-content">
        {/* 4 Financial Statement Tabs */}
        <div className="tab-bar" role="tablist" aria-label="Jenis laporan keuangan">
          {(
            [
              { id: 'laba-rugi', label: 'Laba Rugi' },
              { id: 'neraca', label: 'Neraca' },
              { id: 'arus-kas', label: 'Arus Kas' },
              { id: 'shu', label: 'Rekap SHU' },
            ] as const
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={tab === t.id}
              className={`tab-btn ${tab === t.id ? 'active' : ''}`}
              onClick={() => setTab(t.id)}
            >
              {t.label}
            </button>
          ))}
        </div>

        {tab === 'laba-rugi' && (
          <div className="grid-report">
            {/* Left: Laba Rugi Table matching Figma */}
            <section className="card" style={{ padding: 0, overflow: 'hidden' }}>
              <div
                style={{
                  padding: '20px 24px',
                  display: 'flex',
                  alignItems: 'flex-start',
                  justifyContent: 'space-between',
                }}
              >
                <div>
                  <h2 className="card-title">Laporan Laba Rugi</h2>
                  <p className="card-subtitle">Periode 1 – 30 November 2026 • Dalam Rupiah (Rp)</p>
                </div>
                <span className="pill pill-green">Surplus +{kenaikanLaba.replace('.', ',')}%</span>
              </div>

              <div className="table-wrap">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Akun / Pos Keuangan</th>
                      <th className="text-right">Bulan Ini</th>
                      <th className="text-right">Bulan Lalu</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr className="row-section">
                      <td colSpan={3}>Pendapatan Usaha</td>
                    </tr>
                    <tr>
                      <td style={{ paddingLeft: 28 }}>Penjualan Unit Toko Kampus</td>
                      <td className="text-right">{formatRupiah(mis.omzetBulanIni)}</td>
                      <td className="text-right text-muted">{formatRupiah(BASELINE_MIS.omzetBulanLalu)}</td>
                    </tr>
                    <tr>
                      <td style={{ paddingLeft: 28 }}>Pendapatan Jasa Pinjaman (Margin 1,5%)</td>
                      <td className="text-right">{formatRupiah(mis.pendapatanJasaPinjaman)}</td>
                      <td className="text-right text-muted">
                        {formatRupiah(BASELINE_MIS.pendapatanJasaPinjamanLalu)}
                      </td>
                    </tr>
                    <tr>
                      <td style={{ paddingLeft: 28 }}>Pendapatan Administrasi Anggota</td>
                      <td className="text-right">{formatRupiah(BASELINE_MIS.pendapatanAdmin)}</td>
                      <td className="text-right text-muted">
                        {formatRupiah(BASELINE_MIS.pendapatanAdminLalu)}
                      </td>
                    </tr>
                    <tr className="row-subtotal">
                      <td style={{ paddingLeft: 24 }}>Subtotal Pendapatan</td>
                      <td className="text-right">{formatRupiah(mis.totalPendapatan)}</td>
                      <td className="text-right text-muted">{formatRupiah(totalPendapatanLalu)}</td>
                    </tr>

                    <tr className="row-section">
                      <td colSpan={3}>Harga Pokok &amp; Beban Operasional</td>
                    </tr>
                    <tr>
                      <td style={{ paddingLeft: 28 }}>Harga Pokok Penjualan (HPP)</td>
                      <td className="text-right">{formatRupiah(mis.hppBulanIni)}</td>
                      <td className="text-right text-muted">{formatRupiah(BASELINE_MIS.hppBulanLalu)}</td>
                    </tr>
                    <tr>
                      <td style={{ paddingLeft: 28 }}>Beban Insentif Kasir &amp; Pengurus</td>
                      <td className="text-right">{formatRupiah(BASELINE_MIS.bebanInsentif)}</td>
                      <td className="text-right text-muted">
                        {formatRupiah(BASELINE_MIS.bebanInsentifLalu)}
                      </td>
                    </tr>
                    <tr>
                      <td style={{ paddingLeft: 28 }}>Beban Perlengkapan &amp; Listrik Toko</td>
                      <td className="text-right">{formatRupiah(BASELINE_MIS.bebanListrik)}</td>
                      <td className="text-right text-muted">
                        {formatRupiah(BASELINE_MIS.bebanListrikLalu)}
                      </td>
                    </tr>
                    <tr>
                      <td style={{ paddingLeft: 28 }}>Beban Penyusutan Peralatan</td>
                      <td className="text-right">{formatRupiah(BASELINE_MIS.bebanPenyusutan)}</td>
                      <td className="text-right text-muted">
                        {formatRupiah(BASELINE_MIS.bebanPenyusutanLalu)}
                      </td>
                    </tr>
                    <tr className="row-subtotal">
                      <td style={{ paddingLeft: 24 }}>Subtotal Beban</td>
                      <td className="text-right">{formatRupiah(mis.totalBeban)}</td>
                      <td className="text-right text-muted">{formatRupiah(totalBebanLalu)}</td>
                    </tr>
                    <tr className="row-total">
                      <td style={{ paddingLeft: 24 }}>Laba Bersih (SHU Bulan Ini)</td>
                      <td className="text-right">{formatRupiah(mis.labaBersih)}</td>
                      <td className="text-right">{formatRupiah(labaBersihLalu)}</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </section>

            {/* Right: Monthly Comparison Chart + Key Variance Summary */}
            <aside className="card">
              <div className="card-header">
                <div>
                  <h2 className="card-title">Perbandingan Bulanan</h2>
                  <p className="card-subtitle">Bulan Ini (Nov) vs Bulan Lalu (Okt)</p>
                </div>
              </div>

              <div style={{ display: 'flex', gap: 16, fontSize: 12, marginBottom: 14 }}>
                <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <span className="dot" style={{ background: '#1b7f5c' }} /> Bulan Ini
                </span>
                <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <span className="dot" style={{ background: '#f5a524' }} /> Bulan Lalu
                </span>
              </div>

              <svg viewBox="0 0 320 185" style={{ width: '100%', height: 'auto', marginBottom: 16 }}>
                {[0, 10, 20, 30].map((jt) => {
                  const y = 152 - (jt / 30) * 130;
                  return (
                    <g key={jt}>
                      <line x1="36" x2="306" y1={y} y2={y} stroke="#eff1f0" strokeDasharray="3 3" />
                      <text x="30" y={y + 3} textAnchor="end" fontSize="9.5" fill="#6c7270">
                        {jt === 0 ? '0' : `${jt}Jt`}
                      </text>
                    </g>
                  );
                })}
                {chartGroups.map((g, i) => {
                  const baseX = 62 + i * 88;
                  const hNow = Math.min(130, (g.now / maxBar) * 130);
                  const hPrev = Math.min(130, (g.prev / maxBar) * 130);
                  return (
                    <g key={g.label}>
                      <rect
                        x={baseX}
                        y={152 - hNow}
                        width="22"
                        height={hNow}
                        rx="5"
                        fill="#1b7f5c"
                      />
                      <rect
                        x={baseX + 26}
                        y={152 - hPrev}
                        width="22"
                        height={hPrev}
                        rx="5"
                        fill="#f5a524"
                      />
                      <text x={baseX + 24} y="172" textAnchor="middle" fontSize="10.5" fill="#444747" fontWeight="500">
                        {g.label}
                      </text>
                    </g>
                  );
                })}
              </svg>

              <div
                style={{
                  background: 'var(--color-bg)',
                  border: '1px solid var(--color-border)',
                  borderRadius: 12,
                  padding: 14,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 10,
                  fontSize: 13,
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span className="text-muted">Pertumbuhan Omzet</span>
                  <span className="text-green">+{pertumbuhanOmzet.replace('.', ',')}%</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span className="text-muted">Kenaikan Laba Bersih</span>
                  <span className="text-green">+{kenaikanLaba.replace('.', ',')}%</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span className="text-muted">Margin Laba Bersih</span>
                  <strong>{marginLaba.replace('.', ',')}%</strong>
                </div>
              </div>
            </aside>
          </div>
        )}

        {tab === 'neraca' && (
          <div className="grid-2">
            <section className="card" style={{ padding: 0, overflow: 'hidden' }}>
              <div style={{ padding: '18px 24px' }}>
                <h2 className="card-title">Aktiva (Harta Koperasi)</h2>
                <p className="card-subtitle">Posisi per 30 November 2026</p>
              </div>
              <table className="data-table">
                <tbody>
                  <tr className="row-section">
                    <td colSpan={2}>Aktiva Lancar</td>
                  </tr>
                  <tr>
                    <td style={{ paddingLeft: 24 }}>Kas &amp; Bank Koperasi</td>
                    <td className="text-right">{formatRupiah(kasBank)}</td>
                  </tr>
                  <tr>
                    <td style={{ paddingLeft: 24 }}>Piutang Pinjaman Anggota Beredar</td>
                    <td className="text-right">{formatRupiah(mis.pinjamanBeredar)}</td>
                  </tr>
                  <tr>
                    <td style={{ paddingLeft: 24 }}>Persediaan Barang Dagang Toko</td>
                    <td className="text-right">{formatRupiah(mis.nilaiPersediaan)}</td>
                  </tr>
                  <tr className="row-section">
                    <td colSpan={2}>Aktiva Tetap</td>
                  </tr>
                  <tr>
                    <td style={{ paddingLeft: 24 }}>Peralatan Toko &amp; Inventaris Kantor (Neto)</td>
                    <td className="text-right">{formatRupiah(peralatanInventaris)}</td>
                  </tr>
                  <tr className="row-total">
                    <td>Total Aktiva</td>
                    <td className="text-right">{formatRupiah(totalAktiva)}</td>
                  </tr>
                </tbody>
              </table>
            </section>

            <section className="card" style={{ padding: 0, overflow: 'hidden' }}>
              <div style={{ padding: '18px 24px' }}>
                <h2 className="card-title">Kewajiban &amp; Ekuitas Anggota</h2>
                <p className="card-subtitle">Seimbang dengan Total Aktiva</p>
              </div>
              <table className="data-table">
                <tbody>
                  <tr className="row-section">
                    <td colSpan={2}>Simpanan Anggota</td>
                  </tr>
                  <tr>
                    <td style={{ paddingLeft: 24 }}>Simpanan Pokok Anggota</td>
                    <td className="text-right">{formatRupiah(mis.simpananPokok)}</td>
                  </tr>
                  <tr>
                    <td style={{ paddingLeft: 24 }}>Simpanan Wajib Anggota</td>
                    <td className="text-right">{formatRupiah(mis.simpananWajib)}</td>
                  </tr>
                  <tr>
                    <td style={{ paddingLeft: 24 }}>Simpanan Sukarela (Kewajiban Lancar)</td>
                    <td className="text-right">{formatRupiah(mis.simpananSukarela)}</td>
                  </tr>
                  <tr className="row-section">
                    <td colSpan={2}>Cadangan &amp; SHU Berjalan</td>
                  </tr>
                  <tr>
                    <td style={{ paddingLeft: 24 }}>Dana Cadangan Koperasi</td>
                    <td className="text-right">{formatRupiah(danaCadangan)}</td>
                  </tr>
                  <tr>
                    <td style={{ paddingLeft: 24 }}>SHU Periode Berjalan (Nov 2026)</td>
                    <td className="text-right">{formatRupiah(mis.labaBersih)}</td>
                  </tr>
                  <tr className="row-total">
                    <td>Total Kewajiban &amp; Ekuitas</td>
                    <td className="text-right">{formatRupiah(totalAktiva)}</td>
                  </tr>
                </tbody>
              </table>
            </section>
          </div>
        )}

        {tab === 'arus-kas' && (
          <section className="card" style={{ padding: 0, overflow: 'hidden' }}>
            <div style={{ padding: '20px 24px' }}>
              <h2 className="card-title">Laporan Arus Kas Bulanan</h2>
              <p className="card-subtitle">
                Rekap kas masuk dan kas keluar dari operasional toko, simpan pinjam, dan pengadaan pemasok.
              </p>
            </div>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Aktivitas Arus Kas</th>
                  <th className="text-right">Arus Kas Masuk</th>
                  <th className="text-right">Arus Kas Keluar</th>
                  <th className="text-right">Arus Kas Bersih</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td style={{ fontWeight: 600 }}>Aktivitas Operasional Toko (Penjualan &amp; Beban)</td>
                  <td className="text-right text-green">{formatRupiah(mis.omzetBulanIni + BASELINE_MIS.pendapatanAdmin)}</td>
                  <td className="text-right text-red">{formatRupiah(mis.hppBulanIni + BASELINE_MIS.bebanInsentif + BASELINE_MIS.bebanListrik)}</td>
                  <td className="text-right" style={{ fontWeight: 700 }}>
                    {formatRupiah(mis.omzetBulanIni + BASELINE_MIS.pendapatanAdmin - (mis.hppBulanIni + BASELINE_MIS.bebanInsentif + BASELINE_MIS.bebanListrik))}
                  </td>
                </tr>
                <tr>
                  <td style={{ fontWeight: 600 }}>Aktivitas Simpanan Anggota (Setor &amp; Tarik)</td>
                  <td className="text-right text-green">{formatRupiah(12_450_000 + Math.max(0, state.deltaSimpananWajib + state.deltaSimpananSukarela + state.deltaSimpananPokok))}</td>
                  <td className="text-right text-red">{formatRupiah(3_200_000)}</td>
                  <td className="text-right" style={{ fontWeight: 700 }}>
                    {formatRupiah(9_250_000 + state.deltaSimpananWajib + state.deltaSimpananSukarela + state.deltaSimpananPokok)}
                  </td>
                </tr>
                <tr>
                  <td style={{ fontWeight: 600 }}>Aktivitas Pinjaman &amp; Angsuran (Pokok + Margin)</td>
                  <td className="text-right text-green">{formatRupiah(8_640_000 + state.deltaJasaPinjaman)}</td>
                  <td className="text-right text-red">{formatRupiah(6_000_000 + Math.max(0, state.deltaPinjamanBeredar))}</td>
                  <td className="text-right" style={{ fontWeight: 700 }}>
                    {formatRupiah(2_640_000 + state.deltaJasaPinjaman - Math.max(0, state.deltaPinjamanBeredar))}
                  </td>
                </tr>
                <tr className="row-total">
                  <td>Saldo Kas &amp; Bank Akhir Periode</td>
                  <td colSpan={3} className="text-right">
                    {formatRupiah(kasBank)}
                  </td>
                </tr>
              </tbody>
            </table>
          </section>
        )}

        {tab === 'shu' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            <section className="card">
              <div className="card-header">
                <div>
                  <h2 className="card-title">Simulasi Pembagian Sisa Hasil Usaha (SHU) Tahunan — Bahan RAT</h2>
                  <p className="card-subtitle">
                    Menghitung bagian Jasa Simpanan dan Jasa Transaksi per anggota sesuai UU Perkoperasian &amp; AD/ART.
                  </p>
                </div>
                <span className="pill pill-green">Estimasi SHU 2026: {formatRupiah(shuTahunan)}</span>
              </div>

              <div className="grid-3">
                <div className="kpi-card" style={{ background: 'var(--color-bg)', boxShadow: 'none' }}>
                  <div className="kpi-top">
                    <span className="kpi-label">Alokasi Jasa Simpanan ({persenJasaSimpanan}%)</span>
                  </div>
                  <div className="kpi-value" style={{ fontSize: 20 }}>
                    {formatRupiah(poolJasaSimpanan)}
                  </div>
                  <input
                    type="range"
                    min={20}
                    max={55}
                    value={persenJasaSimpanan}
                    onChange={(e) => setPersenJasaSimpanan(Number(e.target.value))}
                  />
                </div>

                <div className="kpi-card" style={{ background: 'var(--color-bg)', boxShadow: 'none' }}>
                  <div className="kpi-top">
                    <span className="kpi-label">Alokasi Jasa Transaksi ({persenJasaTransaksi}%)</span>
                  </div>
                  <div className="kpi-value" style={{ fontSize: 20 }}>
                    {formatRupiah(poolJasaTransaksi)}
                  </div>
                  <input
                    type="range"
                    min={20}
                    max={50}
                    value={persenJasaTransaksi}
                    onChange={(e) => setPersenJasaTransaksi(Number(e.target.value))}
                  />
                </div>

                <div className="kpi-card" style={{ background: 'var(--color-primary-tint)', boxShadow: 'none' }}>
                  <span className="kpi-label" style={{ color: 'var(--color-primary-dark)' }}>
                    Dana Cadangan, Pendidikan &amp; Pengurus ({persenCadanganDanPengurus}%)
                  </span>
                  <div className="kpi-value" style={{ fontSize: 20, color: 'var(--color-primary-dark)' }}>
                    {formatRupiah(shuTahunan - poolJasaSimpanan - poolJasaTransaksi)}
                  </div>
                  <span className="kpi-sub">Sesuai ketetapan RAT</span>
                </div>
              </div>
            </section>

            <section className="card" style={{ padding: 0, overflow: 'hidden' }}>
              <div style={{ padding: '18px 24px' }}>
                <h2 className="card-title">Rincian Pembagian SHU per Anggota (Entitas SHU)</h2>
                <p className="card-subtitle">
                  Otomatis memperbarui nilai Jasa Simpanan &amp; Jasa Transaksi saat anggota berbelanja di Kasir atau menyetor Simpanan.
                </p>
              </div>
              <div className="table-wrap">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>No. Anggota</th>
                      <th>Nama Anggota</th>
                      <th>Prodi</th>
                      <th className="text-right">Total Simpanan</th>
                      <th className="text-right">Belanja Thn Ini</th>
                      <th className="text-right">Jasa Simpanan</th>
                      <th className="text-right">Jasa Transaksi</th>
                      <th className="text-right">Total SHU Diterima</th>
                    </tr>
                  </thead>
                  <tbody>
                    {memberShuRows.map((r) => (
                      <tr key={r.anggota.id}>
                        <td style={{ fontWeight: 600 }}>{r.anggota.noAnggota}</td>
                        <td style={{ fontWeight: 600 }}>{r.anggota.nama}</td>
                        <td className="text-muted">{r.anggota.prodi}</td>
                        <td className="text-right">{formatRupiah(r.totalSimp)}</td>
                        <td className="text-right">{formatRupiah(r.anggota.totalBelanjaTahunIni)}</td>
                        <td className="text-right">{formatRupiah(r.jasaSimp)}</td>
                        <td className="text-right">{formatRupiah(r.jasaTrans)}</td>
                        <td className="text-right text-green" style={{ fontSize: 14.5 }}>
                          {formatRupiah(r.totalShu)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          </div>
        )}
      </div>
    </div>
  );
};
