import React, { useMemo, useState } from 'react';
import { Calendar, CheckCircle2, User } from 'lucide-react';
import { useKoperasi } from '../context/KoperasiContext';
import { formatRupiah, getInitials } from '../utils/format';

export const SimpananPage: React.FC = () => {
  const { state, prosesTransaksiSimpanan } = useKoperasi();
  const [selectedId, setSelectedId] = useState(state.anggota[0]?.id || 'ANG-001');
  const [tipe, setTipe] = useState<'Setor' | 'Tarik'>('Setor');
  const [jenisSimpanan, setJenisSimpanan] = useState<
    'Simpanan Pokok' | 'Simpanan Wajib' | 'Simpanan Sukarela'
  >('Simpanan Wajib');
  const [nominal, setNominal] = useState(25000);
  const [tanggal, setTanggal] = useState('2026-11-24');
  const [keterangan, setKeterangan] = useState('Setoran simpanan wajib Nov 2026');

  const member = useMemo(
    () => state.anggota.find((a) => a.id === selectedId) || state.anggota[0],
    [state.anggota, selectedId]
  );

  const memberHistory = useMemo(
    () => state.simpanan.filter((s) => s.idAnggota === member.id).slice(0, 10),
    [state.simpanan, member.id]
  );

  const totalSaldo = member.simpananPokok + member.simpananWajib + member.simpananSukarela;

  const handleSwitchTipe = (nextTipe: 'Setor' | 'Tarik') => {
    setTipe(nextTipe);
    if (nextTipe === 'Tarik') {
      setJenisSimpanan('Simpanan Sukarela');
      setNominal(50000);
      setKeterangan('Penarikan simpanan sukarela');
    } else {
      setJenisSimpanan('Simpanan Wajib');
      setNominal(25000);
      setKeterangan('Setoran simpanan wajib Nov 2026');
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const formattedDate = '24 Nov 2026';
    const ok = prosesTransaksiSimpanan({
      idAnggota: member.id,
      tipe,
      jenisSimpanan,
      nominal,
      tanggal: formattedDate,
      keterangan,
    });
    if (ok) {
      setKeterangan(
        tipe === 'Setor' ? `Setoran ${jenisSimpanan.toLowerCase()} Nov 2026` : 'Penarikan simpanan sukarela'
      );
    }
  };

  return (
    <div className="main-workspace">
      <header className="top-header">
        <div>
          <h1 className="page-title">Transaksi Simpanan</h1>
          <p className="page-subtitle">
            Pencatatan setoran dan penarikan simpanan anggota koperasi mahasiswa
          </p>
        </div>
        <div className="header-actions">
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 8,
              padding: '8px 14px',
              borderRadius: 10,
              background: 'var(--color-bg)',
              border: '1px solid var(--color-border)',
              fontWeight: 600,
              fontSize: 13,
            }}
          >
            <Calendar size={15} color="var(--color-primary)" />
            Selasa, 24 Nov 2026
          </div>
        </div>
      </header>

      <div className="page-content">
        {/* Member Search + 4 Summary Cards */}
        <section className="card">
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 16,
              flexWrap: 'wrap',
              marginBottom: 18,
            }}
          >
            <div className="search-input-wrap" style={{ flex: '1 1 360px', maxWidth: 640 }}>
              <User size={16} />
              <select
                className="select"
                style={{ paddingLeft: 36 }}
                value={member.id}
                onChange={(e) => setSelectedId(e.target.value)}
              >
                {state.anggota.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.nim} — {a.nama} ({a.prodi})
                  </option>
                ))}
              </select>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <div className="avatar-circle solid">{getInitials(member.nama)}</div>
                <div>
                  <div style={{ fontWeight: 700, fontSize: 14.5 }}>{member.nama}</div>
                  <div className="text-muted" style={{ fontSize: 12 }}>
                    NIM {member.nim} • {member.prodi}
                  </div>
                </div>
              </div>
              <span className="pill pill-green">
                <span className="dot dot-green" /> Anggota Aktif
              </span>
            </div>
          </div>

          <div className="grid-4">
            <div className="kpi-card" style={{ background: 'var(--color-bg)', boxShadow: 'none' }}>
              <span className="kpi-label">Simpanan Pokok</span>
              <div className="kpi-value" style={{ fontSize: 21 }}>
                {formatRupiah(member.simpananPokok)}
              </div>
              <span className="kpi-sub">Lunas saat pendaftaran</span>
            </div>

            <div className="kpi-card" style={{ background: 'var(--color-bg)', boxShadow: 'none' }}>
              <span className="kpi-label">Simpanan Wajib</span>
              <div className="kpi-value" style={{ fontSize: 21 }}>
                {formatRupiah(member.simpananWajib)}
              </div>
              <span className="kpi-sub text-green">Terbayar {member.bulanWajibTerbayar} bulan</span>
            </div>

            <div className="kpi-card" style={{ background: 'var(--color-bg)', boxShadow: 'none' }}>
              <span className="kpi-label">Simpanan Sukarela</span>
              <div className="kpi-value" style={{ fontSize: 21 }}>
                {formatRupiah(member.simpananSukarela)}
              </div>
              <span className="kpi-sub">Dapat ditarik sewaktu-waktu</span>
            </div>

            <div
              className="kpi-card"
              style={{
                background: 'var(--color-primary-tint)',
                borderColor: 'var(--color-primary)',
                boxShadow: 'none',
              }}
            >
              <span className="kpi-label" style={{ color: 'var(--color-primary-dark)', fontWeight: 600 }}>
                Total Saldo Simpanan
              </span>
              <div className="kpi-value" style={{ fontSize: 21, color: 'var(--color-primary-dark)' }}>
                {formatRupiah(totalSaldo)}
              </div>
              <span className="kpi-sub" style={{ color: 'var(--color-primary-dark)' }}>
                Per 24 Nov 2026
              </span>
            </div>
          </div>
        </section>

        {/* Formulir Transaksi Simpanan */}
        <section className="card">
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 12,
              flexWrap: 'wrap',
              marginBottom: 18,
            }}
          >
            <div className="segmented" role="tablist" aria-label="Jenis transaksi">
              <button
                type="button"
                role="tab"
                aria-selected={tipe === 'Setor'}
                className={`segmented-btn ${tipe === 'Setor' ? 'active' : ''}`}
                onClick={() => handleSwitchTipe('Setor')}
              >
                Setor
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={tipe === 'Tarik'}
                className={`segmented-btn ${tipe === 'Tarik' ? 'active' : ''}`}
                onClick={() => handleSwitchTipe('Tarik')}
              >
                Tarik
              </button>
            </div>
            <span className="text-muted" style={{ fontSize: 12.5 }}>
              {tipe === 'Setor'
                ? 'Menambahkan saldo simpanan anggota ke kas koperasi.'
                : 'Menarik saldo dari Simpanan Sukarela anggota (otomatis terbit Bukti Tarik di OAS).'}
            </span>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="form-grid-4" style={{ marginBottom: 16 }}>
              <div className="field">
                <label className="field-label">Jenis Simpanan</label>
                <select
                  className="select"
                  value={jenisSimpanan}
                  onChange={(e) =>
                    setJenisSimpanan(
                      e.target.value as 'Simpanan Pokok' | 'Simpanan Wajib' | 'Simpanan Sukarela'
                    )
                  }
                >
                  {tipe === 'Setor' && <option value="Simpanan Wajib">Simpanan Wajib</option>}
                  <option value="Simpanan Sukarela">Simpanan Sukarela</option>
                  {tipe === 'Setor' && <option value="Simpanan Pokok">Simpanan Pokok</option>}
                </select>
              </div>

              <div className="field">
                <label className="field-label">Nominal (Rp)</label>
                <input
                  type="number"
                  min={5000}
                  step={5000}
                  className="input"
                  value={nominal}
                  onChange={(e) => setNominal(Number(e.target.value))}
                  required
                />
              </div>

              <div className="field">
                <label className="field-label">Tanggal</label>
                <input
                  type="date"
                  className="input"
                  value={tanggal}
                  onChange={(e) => setTanggal(e.target.value)}
                />
              </div>

              <div className="field">
                <label className="field-label">Keterangan</label>
                <input
                  className="input"
                  value={keterangan}
                  onChange={(e) => setKeterangan(e.target.value)}
                  placeholder="Keterangan transaksi"
                />
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <button type="submit" className="btn btn-primary">
                <CheckCircle2 size={16} />
                Proses Transaksi
              </button>
            </div>
          </form>
        </section>

        {/* 10 Transaksi Terakhir Anggota */}
        <section className="card" style={{ padding: 0, overflow: 'hidden' }}>
          <div
            style={{
              padding: '18px 24px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 12,
            }}
          >
            <h2 className="card-title">10 Transaksi Terakhir Anggota</h2>
            <span className="text-muted" style={{ fontSize: 12.5 }}>
              Menampilkan {memberHistory.length} mutasi terbaru • {member.nama}
            </span>
          </div>
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Tanggal</th>
                  <th>Jenis</th>
                  <th className="text-right">Nominal</th>
                  <th className="text-right">Saldo</th>
                  <th>Petugas</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {memberHistory.length === 0 ? (
                  <tr>
                    <td colSpan={6} style={{ textAlign: 'center', padding: 24 }} className="text-muted">
                      Belum ada riwayat transaksi simpanan untuk anggota ini.
                    </td>
                  </tr>
                ) : (
                  memberHistory.map((tx) => (
                    <tr key={tx.id}>
                      <td className="text-muted">{tx.tanggal}</td>
                      <td style={{ fontWeight: 600 }}>
                        {tx.tipe} — {tx.jenisSimpanan}
                      </td>
                      <td
                        className={`text-right ${tx.tipe === 'Setor' ? 'text-green' : 'text-red'}`}
                      >
                        {tx.tipe === 'Setor'
                          ? `+ ${formatRupiah(tx.nominal)}`
                          : `- ${formatRupiah(tx.nominal)}`}
                      </td>
                      <td className="text-right" style={{ fontWeight: 600 }}>
                        {formatRupiah(tx.saldoSetelah)}
                      </td>
                      <td className="text-muted">{tx.petugas}</td>
                      <td>
                        <span
                          className={`pill ${
                            tx.status === 'Berhasil' ? 'pill-green' : 'pill-amber'
                          }`}
                        >
                          {tx.status}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </div>
  );
};
