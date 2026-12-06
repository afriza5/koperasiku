import React, { useMemo, useState } from 'react';
import {
  BookPlus,
  Check,
  CheckCircle2,
  FileText,
  Send,
  X,
  XCircle,
} from 'lucide-react';
import { useKoperasi } from '../context/KoperasiContext';
import { buildJadwalAngsuran } from '../data/initialData';
import type { Pinjaman } from '../types/koperasi';
import { formatRupiah } from '../utils/format';

export const PinjamanPage: React.FC = () => {
  const {
    state,
    ajukanPinjaman,
    setujuiPinjaman,
    tolakPinjaman,
    cairkanPinjaman,
    bayarAngsuran,
    catatTunggakanKeKMS,
  } = useKoperasi();

  const [subTab, setSubTab] = useState<'pengajuan' | 'daftar'>('pengajuan');

  // Form states matching Figma prototype
  const [selectedAnggotaId, setSelectedAnggotaId] = useState('ANG-001');
  const [jumlahPinjaman, setJumlahPinjaman] = useState(1500000);
  const [tenorBulan, setTenorBulan] = useState(6);
  const [tujuan, setTujuan] = useState(
    'Biaya penelitian lapangan dan pencetakan naskah tugas akhir semester ganjil.'
  );
  const [dokumenPendukung, setDokumenPendukung] = useState('KTM_dan_Surat_Keterangan_Aktif.pdf');
  const [adaSuratPenjamin, setAdaSuratPenjamin] = useState(false);

  // Modal for recording overdue loan cause to KMS (MIS → KMS per flowchart)
  const [kmsModalLoan, setKmsModalLoan] = useState<Pinjaman | null>(null);
  const [penyebabTunggakan, setPenyebabTunggakan] = useState(
    'Mahasiswa sedang melaksanakan kegiatan KKN luar daerah sehingga melewati tanggal jatuh tempo 10 Nov.'
  );

  const member = useMemo(
    () => state.anggota.find((a) => a.id === selectedAnggotaId) || state.anggota[0],
    [state.anggota, selectedAnggotaId]
  );

  const totalSimpananMember =
    member.simpananPokok + member.simpananWajib + member.simpananSukarela;
  const minSimpananReq = Math.round(jumlahPinjaman * 0.2);

  // 4 Eligibility Rules matching Figma
  const checks = useMemo(() => {
    const c1 = member.lamaKeanggotaanBulan >= 6;
    const c2 = totalSimpananMember >= minSimpananReq;
    const c3 = !member.adaTunggakan;
    const c4 = jumlahPinjaman <= 1000000 || adaSuratPenjamin;
    return [
      {
        title: 'Lama keanggotaan (minimal 6 bulan)',
        detail: `Terdaftar sejak ${member.tglDaftar.slice(0, 7)} (${member.lamaKeanggotaanBulan} bulan aktif)`,
        passed: c1,
      },
      {
        title: 'Saldo simpanan mencukupi (≥ 20% plafon)',
        detail: `Saldo saat ini ${formatRupiah(totalSimpananMember)} (minimum ${formatRupiah(minSimpananReq)})`,
        passed: c2,
      },
      {
        title: 'Tidak ada tunggakan angsuran aktif',
        detail: c3
          ? 'Riwayat angsuran sebelumnya lancar & lunas'
          : 'Terdapat angsuran jatuh tempo yang belum dilunasi',
        passed: c3,
      },
      {
        title: 'Surat persetujuan penjamin (plafon > Rp 1.000.000)',
        detail:
          jumlahPinjaman <= 1000000
            ? 'Tidak diwajibkan untuk plafon ≤ Rp 1.000.000'
            : adaSuratPenjamin
            ? 'Surat_Penjamin_OrangTua.pdf telah dilampirkan'
            : 'Belum diunggah — wajib dilampirkan',
        passed: c4,
        toggleable: jumlahPinjaman > 1000000,
      },
    ];
  }, [member, totalSimpananMember, minSimpananReq, jumlahPinjaman, adaSuratPenjamin]);

  const passedCount = checks.filter((c) => c.passed).length;

  // Live Loan Simulation (Flat 1.5% / month)
  const jadwal = useMemo(
    () => buildJadwalAngsuran(Math.max(100000, jumlahPinjaman), tenorBulan, 1.5),
    [jumlahPinjaman, tenorBulan]
  );
  const marginPerBulan = Math.round(jumlahPinjaman * 0.015);
  const totalMargin = marginPerBulan * tenorBulan;
  const totalPengembalian = jumlahPinjaman + totalMargin;
  const cicilanPerBulan = jadwal[0]?.jumlahTagihan || 0;

  const handleSubmit = (submitToPengurus: boolean) => {
    ajukanPinjaman({
      idAnggota: member.id,
      jumlahPokok: jumlahPinjaman,
      tenorBulan,
      tujuan,
      dokumenPendukung,
      adaSuratPenjamin,
      submitToPengurus,
    });
    setSubTab('daftar');
  };

  return (
    <div className="main-workspace">
      <header className="top-header">
        <div>
          <h1 className="page-title">Pengajuan Pinjaman</h1>
          <p className="page-subtitle">
            Verifikasi kelayakan, simulasi angsuran, dan persetujuan pinjaman mahasiswa
          </p>
        </div>
        <div className="header-actions">
          <div className="segmented">
            <button
              type="button"
              className={`segmented-btn ${subTab === 'pengajuan' ? 'active' : ''}`}
              onClick={() => setSubTab('pengajuan')}
            >
              Formulir & Simulasi
            </button>
            <button
              type="button"
              className={`segmented-btn ${subTab === 'daftar' ? 'active' : ''}`}
              onClick={() => setSubTab('daftar')}
            >
              Daftar & Angsuran ({state.pinjaman.length})
            </button>
          </div>
          <span className="text-muted" style={{ fontSize: 12.5, fontWeight: 600 }}>
            No. Berkas: #PIN-2026-084
          </span>
          <span className="pill pill-amber">
            <span className="dot dot-amber" /> Verifikasi Staf
          </span>
        </div>
      </header>

      <div className="page-content">
        {subTab === 'pengajuan' ? (
          <>
            {/* 4-Step Approval Stepper matching Figma & Flowchart */}
            <nav className="stepper" aria-label="Status persetujuan pinjaman">
              <div className="step-item">
                <div className="step-circle done">
                  <Check size={15} />
                </div>
                <div>
                  <div className="step-title">Diajukan</div>
                  <div className="step-sub">24 Nov 2026 • 09.10 WIB</div>
                </div>
              </div>
              <div className="step-item">
                <div className="step-circle current">2</div>
                <div>
                  <div className="step-title">Verifikasi Staf</div>
                  <div className="step-sub">Pemeriksaan syarat & berkas</div>
                </div>
              </div>
              <div className="step-item">
                <div className="step-circle">3</div>
                <div>
                  <div className="step-title">Persetujuan Pengurus</div>
                  <div className="step-sub">Menunggu tinjauan ketua</div>
                </div>
              </div>
              <div className="step-item">
                <div className="step-circle">4</div>
                <div>
                  <div className="step-title">Dicairkan</div>
                  <div className="step-sub">Transfer ke rekening anggota</div>
                </div>
              </div>
            </nav>

            <div className="grid-2" style={{ alignItems: 'start' }}>
              {/* Left Column: Form + Eligibility Checklist */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
                <section className="card">
                  <div className="card-header">
                    <div>
                      <h2 className="card-title">Formulir Pengajuan Pinjaman</h2>
                      <p className="card-subtitle">
                        Isi detail pinjaman anggota untuk menghitung simulasi angsuran secara otomatis.
                      </p>
                    </div>
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                    <div className="field">
                      <label className="field-label">Anggota Pemohon</label>
                      <select
                        className="select"
                        value={selectedAnggotaId}
                        onChange={(e) => setSelectedAnggotaId(e.target.value)}
                      >
                        {state.anggota.map((a) => (
                          <option key={a.id} value={a.id}>
                            {a.nim} — {a.nama} ({a.prodi})
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="form-grid-2">
                      <div className="field">
                        <label className="field-label">Jumlah Pinjaman (Rp)</label>
                        <input
                          type="number"
                          min={200000}
                          max={5000000}
                          step={100000}
                          className="input"
                          value={jumlahPinjaman}
                          onChange={(e) => setJumlahPinjaman(Number(e.target.value))}
                        />
                      </div>
                      <div className="field">
                        <label className="field-label">Tenor Pinjaman</label>
                        <select
                          className="select"
                          value={tenorBulan}
                          onChange={(e) => setTenorBulan(Number(e.target.value))}
                        >
                          <option value={3}>3 Bulan</option>
                          <option value={6}>6 Bulan</option>
                          <option value={9}>9 Bulan</option>
                          <option value={12}>12 Bulan</option>
                        </select>
                      </div>
                    </div>

                    <div className="field">
                      <label className="field-label">Tujuan Pinjaman</label>
                      <textarea
                        rows={3}
                        className="textarea"
                        value={tujuan}
                        onChange={(e) => setTujuan(e.target.value)}
                      />
                    </div>

                    <div className="field">
                      <label className="field-label">Upload Dokumen Pendukung</label>
                      <label
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          padding: '12px 14px',
                          borderRadius: 12,
                          border: '1.5px dashed var(--color-primary-border)',
                          background: 'var(--color-bg)',
                          cursor: 'pointer',
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                          <FileText size={18} color="var(--color-primary)" />
                          <div>
                            <div style={{ fontWeight: 600, fontSize: 13 }}>{dokumenPendukung}</div>
                            <div className="text-muted" style={{ fontSize: 11.5 }}>
                              PDF atau JPG, maksimal 5 MB
                            </div>
                          </div>
                        </div>
                        <span className="pill pill-green">Terlampir</span>
                        <input
                          type="file"
                          style={{ display: 'none' }}
                          onChange={(e) => {
                            const f = e.target.files?.[0];
                            if (f) setDokumenPendukung(f.name);
                          }}
                        />
                      </label>
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 4 }}>
                      <button
                        type="button"
                        className="btn btn-outline"
                        onClick={() => handleSubmit(false)}
                      >
                        Simpan Draf
                      </button>
                      <button
                        type="button"
                        className="btn btn-primary"
                        onClick={() => handleSubmit(true)}
                      >
                        <Send size={15} />
                        Kirim ke Persetujuan Pengurus
                      </button>
                    </div>
                  </div>
                </section>

                {/* Eligibility Checklist */}
                <section className="card">
                  <div className="card-header">
                    <h2 className="card-title">Daftar Periksa Kelayakan</h2>
                    <span className={`pill ${passedCount === 4 ? 'pill-green' : 'pill-amber'}`}>
                      {passedCount} dari 4 Terpenuhi
                    </span>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                    {checks.map((chk) => (
                      <div key={chk.title} className={`soft-row ${chk.passed ? '' : 'danger'}`}>
                        <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10 }}>
                          {chk.passed ? (
                            <CheckCircle2
                              size={18}
                              color="var(--color-primary)"
                              style={{ flexShrink: 0, marginTop: 2 }}
                            />
                          ) : (
                            <XCircle
                              size={18}
                              color="var(--color-danger)"
                              style={{ flexShrink: 0, marginTop: 2 }}
                            />
                          )}
                          <div>
                            <div style={{ fontWeight: 600, fontSize: 13 }}>{chk.title}</div>
                            <div
                              style={{
                                fontSize: 11.5,
                                color: chk.passed
                                  ? 'var(--color-text-secondary)'
                                  : 'var(--color-danger)',
                              }}
                            >
                              {chk.detail}
                            </div>
                          </div>
                        </div>
                        {chk.toggleable ? (
                          <button
                            type="button"
                            className={`btn btn-sm ${
                              adaSuratPenjamin ? 'btn-outline-green' : 'btn-outline'
                            }`}
                            onClick={() => setAdaSuratPenjamin((v) => !v)}
                          >
                            {adaSuratPenjamin ? 'Memenuhi ✓' : 'Lampirkan'}
                          </button>
                        ) : (
                          <span className={`pill ${chk.passed ? 'pill-green' : 'pill-red'}`}>
                            {chk.passed ? 'Memenuhi' : 'Belum Memenuhi'}
                          </span>
                        )}
                      </div>
                    ))}
                  </div>
                </section>
              </div>

              {/* Right Column: Live Simulation & Amortization Schedule */}
              <section className="card">
                <div className="card-header">
                  <div>
                    <h2 className="card-title">Simulasi Pinjaman Langsung</h2>
                    <p className="card-subtitle">Perhitungan jasa koperasi flat 1,5% per bulan</p>
                  </div>
                  <span className="pill pill-green">Otomatis</span>
                </div>

                <div
                  style={{
                    padding: '16px 18px',
                    borderRadius: 12,
                    background: 'var(--color-primary-tint)',
                    border: '1px solid var(--color-primary)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    marginBottom: 14,
                  }}
                >
                  <div>
                    <div style={{ fontWeight: 700, fontSize: 13.5, color: 'var(--color-primary-dark)' }}>
                      Cicilan per Bulan
                    </div>
                    <div style={{ fontSize: 12, color: 'var(--color-primary-dark)' }}>
                      Selama {tenorBulan} bulan
                    </div>
                  </div>
                  <div style={{ fontWeight: 700, fontSize: 24, color: 'var(--color-primary-dark)' }}>
                    {formatRupiah(cicilanPerBulan)}
                  </div>
                </div>

                <div className="grid-2" style={{ gap: 12, marginBottom: 20 }}>
                  <div
                    style={{
                      padding: 14,
                      borderRadius: 12,
                      background: 'var(--color-bg)',
                      border: '1px solid var(--color-border)',
                    }}
                  >
                    <div className="text-muted" style={{ fontSize: 12 }}>
                      Margin (1,5%/bln)
                    </div>
                    <div style={{ fontWeight: 700, fontSize: 18, margin: '4px 0 2px' }}>
                      {formatRupiah(totalMargin)}
                    </div>
                    <div className="text-muted" style={{ fontSize: 11.5 }}>
                      {formatRupiah(marginPerBulan)} / bulan
                    </div>
                  </div>

                  <div
                    style={{
                      padding: 14,
                      borderRadius: 12,
                      background: 'var(--color-bg)',
                      border: '1px solid var(--color-border)',
                    }}
                  >
                    <div className="text-muted" style={{ fontSize: 12 }}>
                      Total Pengembalian
                    </div>
                    <div style={{ fontWeight: 700, fontSize: 18, margin: '4px 0 2px' }}>
                      {formatRupiah(totalPengembalian)}
                    </div>
                    <div className="text-muted" style={{ fontSize: 11.5 }}>
                      Pokok + total margin
                    </div>
                  </div>
                </div>

                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    marginBottom: 10,
                  }}
                >
                  <h3 style={{ margin: 0, fontSize: 14.5, fontWeight: 700 }}>
                    Jadwal Angsuran (Amortisasi)
                  </h3>
                  <span className="text-muted" style={{ fontSize: 12 }}>
                    Jatuh tempo setiap tanggal 10
                  </span>
                </div>

                <div className="table-wrap">
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>Bulan</th>
                        <th className="text-right">Pokok</th>
                        <th className="text-right">Margin</th>
                        <th className="text-right">Cicilan</th>
                        <th className="text-right">Sisa</th>
                      </tr>
                    </thead>
                    <tbody>
                      {jadwal.map((row) => (
                        <tr key={row.angsuranKe}>
                          <td style={{ fontWeight: 500 }}>{row.bulanLabel}</td>
                          <td className="text-right">{formatRupiah(row.pokok)}</td>
                          <td className="text-right text-muted">{formatRupiah(row.margin)}</td>
                          <td className="text-right" style={{ fontWeight: 700 }}>
                            {formatRupiah(row.jumlahTagihan)}
                          </td>
                          <td className="text-right text-muted">{formatRupiah(row.sisaPokok)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>
            </div>
          </>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {state.pinjaman.map((loan) => {
              const overdueInst = loan.angsuran.find((a) => a.status === 'Menunggak');
              const nextUnpaid = loan.angsuran.find((a) => a.status !== 'Lunas');
              const paidCount = loan.angsuran.filter((a) => a.status === 'Lunas').length;

              return (
                <section key={loan.id} className="card">
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'flex-start',
                      justifyContent: 'space-between',
                      gap: 16,
                      flexWrap: 'wrap',
                      marginBottom: 14,
                    }}
                  >
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                        <span style={{ fontWeight: 700, fontSize: 15 }}>{loan.noPinjaman}</span>
                        <span
                          className={`pill ${
                            loan.status === 'Lunas' || loan.status === 'Dicairkan'
                              ? overdueInst
                                ? 'pill-red'
                                : 'pill-green'
                              : loan.status === 'Ditolak'
                              ? 'pill-red'
                              : 'pill-amber'
                          }`}
                        >
                          {overdueInst ? `Menunggak (${overdueInst.hariTerlambat} hari)` : loan.status}
                        </span>
                      </div>
                      <div style={{ fontWeight: 600 }}>
                        {loan.namaAnggota} • NIM {loan.nimAnggota} ({loan.prodiAnggota})
                      </div>
                      <div className="text-muted" style={{ fontSize: 12.5, marginTop: 2 }}>
                        Plafon: <strong>{formatRupiah(loan.jumlahPokok)}</strong> • Tenor{' '}
                        {loan.tenorBulan} bulan • Terbayar {paidCount}/{loan.angsuran.length} angsuran
                      </div>
                      <div className="text-muted" style={{ fontSize: 12, marginTop: 2 }}>
                        Tujuan: {loan.tujuan}
                      </div>
                    </div>

                    <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                      {loan.status === 'Verifikasi Staf' && (
                        <>
                          <button
                            type="button"
                            className="btn btn-sm btn-primary"
                            onClick={() => setujuiPinjaman(loan.id)}
                          >
                            Setujui & Buat Kontrak (OAS)
                          </button>
                          <button
                            type="button"
                            className="btn btn-sm btn-outline"
                            onClick={() =>
                              tolakPinjaman(loan.id, 'Berkas surat penjamin belum dilengkapi.')
                            }
                          >
                            Tolak
                          </button>
                        </>
                      )}
                      {loan.status === 'Persetujuan Pengurus' && (
                        <button
                          type="button"
                          className="btn btn-sm btn-primary"
                          onClick={() => cairkanPinjaman(loan.id)}
                        >
                          Cairkan Dana Pinjaman
                        </button>
                      )}
                      {loan.status === 'Dicairkan' && nextUnpaid && (
                        <button
                          type="button"
                          className="btn btn-sm btn-primary"
                          onClick={() => bayarAngsuran(loan.id, nextUnpaid.angsuranKe)}
                        >
                          Catat Bayar Angsuran ke-{nextUnpaid.angsuranKe} (
                          {formatRupiah(nextUnpaid.jumlahTagihan)})
                        </button>
                      )}
                      {overdueInst && (
                        <button
                          type="button"
                          className="btn btn-sm btn-outline-green"
                          onClick={() => setKmsModalLoan(loan)}
                        >
                          <BookPlus size={14} /> Catat Penyebab ke KMS
                        </button>
                      )}
                    </div>
                  </div>

                  <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                    {loan.angsuran.map((a) => (
                      <div
                        key={a.angsuranKe}
                        style={{
                          padding: '7px 11px',
                          borderRadius: 9,
                          fontSize: 12,
                          border: '1px solid var(--color-border)',
                          background:
                            a.status === 'Lunas'
                              ? 'var(--color-primary-tint)'
                              : a.status === 'Menunggak'
                              ? 'var(--color-danger-bg)'
                              : 'var(--color-bg)',
                          color:
                            a.status === 'Lunas'
                              ? 'var(--color-primary-dark)'
                              : a.status === 'Menunggak'
                              ? 'var(--color-danger)'
                              : 'var(--color-text-secondary)',
                          fontWeight: 600,
                        }}
                      >
                        #{a.angsuranKe}: {formatRupiah(a.jumlahTagihan)} ({a.status})
                      </div>
                    ))}
                  </div>
                </section>
              );
            })}
          </div>
        )}
      </div>

      {/* Modal: Record Overdue Loan Cause to KMS (MIS → KMS) */}
      {kmsModalLoan && (
        <div className="modal-backdrop" onClick={() => setKmsModalLoan(null)}>
          <div className="modal-box" onClick={(e) => e.stopPropagation()}>
            <div className="card-header">
              <div>
                <span className="pill pill-amber" style={{ marginBottom: 6 }}>
                  Aliran MIS → KMS
                </span>
                <h3 className="card-title">Catat Penyebab Tunggakan ke Basis Pengetahuan</h3>
                <p className="card-subtitle">
                  {kmsModalLoan.noPinjaman} — {kmsModalLoan.namaAnggota}
                </p>
              </div>
              <button
                type="button"
                className="btn btn-outline btn-icon"
                onClick={() => setKmsModalLoan(null)}
              >
                <X size={16} />
              </button>
            </div>
            <div className="field" style={{ marginBottom: 16 }}>
              <label className="field-label">Analisis Penyebab & Pelajaran (Lessons Learned)</label>
              <textarea
                rows={4}
                className="textarea"
                value={penyebabTunggakan}
                onChange={(e) => setPenyebabTunggakan(e.target.value)}
              />
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
              <button
                type="button"
                className="btn btn-outline"
                onClick={() => setKmsModalLoan(null)}
              >
                Batal
              </button>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => {
                  catatTunggakanKeKMS(kmsModalLoan, penyebabTunggakan);
                  setKmsModalLoan(null);
                }}
              >
                Simpan ke KMS
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
