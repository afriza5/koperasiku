import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  FileImage,
  Info,
  Printer,
  Search,
  Store,
  UserPlus,
} from 'lucide-react';
import { useKoperasi } from '../context/KoperasiContext';
import { formatRupiah, getInitials } from '../utils/format';

const PRODI_LIST = [
  'Teknik Informatika',
  'Teknologi Informasi',
  'Manajemen',
  'Akuntansi',
  'Sistem Informasi',
  'Ilmu Komunikasi',
];

const ANGKATAN_LIST = ['2026', '2025', '2024', '2023', '2022', '2021'];

const SIMPANAN_OPTIONS = [
  { nominal: 50000, label: 'Setoran minimum', tag: '' },
  { nominal: 100000, label: 'Standar anggota aktif', tag: 'Umum' },
  { nominal: 150000, label: 'Saldo awal lebih besar', tag: '' },
];

export const AnggotaPage: React.FC = () => {
  const { state, daftarAnggotaBaru, setActivePage } = useKoperasi();
  const [viewMode, setViewMode] = useState<'form' | 'daftar'>('form');
  const [searchList, setSearchList] = useState('');

  // Pre-filled matching Figma prototype so reviewers see live inline states immediately
  const [nim, setNim] = useState('230411042');
  const [nama, setNama] = useState('Anisa Putri Maharani');
  const [prodi, setProdi] = useState('Teknik Informatika');
  const [angkatan, setAngkatan] = useState('2023');
  const [noHp, setNoHp] = useState('0812-8745-3310');
  const [email, setEmail] = useState('anisa.putri@gmail.com');
  const [alamat, setAlamat] = useState('Jl. Kaliurang Km 5,5 Gg. Megatruh No. 14, Sleman, Yogyakarta');
  const [ktmFile, setKtmFile] = useState('KTM_Anisa_Putri_230411042.jpg');
  const [simpananPokok, setSimpananPokok] = useState(100000);
  const [registeredSuccess, setRegisteredSuccess] = useState<string | null>(null);

  const nimExists = useMemo(
    () => state.anggota.some((a) => a.nim.trim() === nim.trim()),
    [state.anggota, nim]
  );
  const nimValid = nim.trim().length >= 8 && /^\d+$/.test(nim.trim()) && !nimExists;
  const emailValid = /@(mahasiswa\.ac\.id|student\.uny\.ac\.id)$/i.test(email.trim());

  const nextNoAnggota = `KOP-2026-${String(343 + state.deltaAnggota).padStart(4, '0')}`;

  const currentStep = registeredSuccess ? 3 : simpananPokok ? 2 : 1;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!nimValid || !nama.trim() || !emailValid) return;
    const created = daftarAnggotaBaru({
      nim: nim.trim(),
      nama: nama.trim(),
      prodi,
      angkatan,
      noHp: noHp.trim(),
      email: email.trim(),
      alamat: alamat.trim(),
      simpananPokok,
    });
    setRegisteredSuccess(created.noAnggota);
  };

  const handleReset = () => {
    setNim('');
    setNama('');
    setNoHp('');
    setEmail('');
    setAlamat('');
    setRegisteredSuccess(null);
  };

  const filteredMembers = useMemo(() => {
    const q = searchList.trim().toLowerCase();
    return state.anggota.filter(
      (a) =>
        !q ||
        a.nama.toLowerCase().includes(q) ||
        a.nim.toLowerCase().includes(q) ||
        a.noAnggota.toLowerCase().includes(q) ||
        a.prodi.toLowerCase().includes(q)
    );
  }, [state.anggota, searchList]);

  return (
    <div className="main-workspace">
      <header className="top-header">
        <div>
          <h1 className="page-title">Pendaftaran Anggota Baru</h1>
          <p className="page-subtitle">
            Keanggotaan Koperasi Mahasiswa • Tahun Akademik 2026/2027
          </p>
        </div>
        <div className="header-actions">
          <div className="segmented">
            <button
              type="button"
              className={`segmented-btn ${viewMode === 'form' ? 'active' : ''}`}
              onClick={() => setViewMode('form')}
            >
              Formulir Baru
            </button>
            <button
              type="button"
              className={`segmented-btn ${viewMode === 'daftar' ? 'active' : ''}`}
              onClick={() => setViewMode('daftar')}
            >
              Daftar Anggota ({state.anggota.length})
            </button>
          </div>
          <span className={`pill ${registeredSuccess ? 'pill-green' : 'pill-amber'}`}>
            <span className={`dot ${registeredSuccess ? 'dot-green' : 'dot-amber'}`} />
            {registeredSuccess ? `Terdaftar (${registeredSuccess})` : 'Draf Pendaftaran'}
          </span>
        </div>
      </header>

      <div className="page-content">
        {viewMode === 'form' ? (
          <>
            {/* 3-Step Registration Stepper */}
            <nav className="stepper" aria-label="Tahapan pendaftaran anggota">
              <div className="step-item">
                <div className="step-circle done">1</div>
                <div>
                  <div className="step-title">Data Diri</div>
                  <div className="step-sub">Identitas mahasiswa & KTM</div>
                </div>
              </div>
              <div className="step-item">
                <div className={`step-circle ${currentStep >= 2 ? 'done' : ''}`}>2</div>
                <div>
                  <div className="step-title">Simpanan Awal</div>
                  <div className="step-sub">Pilih nominal simpanan pokok</div>
                </div>
              </div>
              <div className="step-item">
                <div className={`step-circle ${currentStep === 3 ? 'done' : ''}`}>3</div>
                <div>
                  <div className="step-title">Konfirmasi</div>
                  <div className="step-sub">Cetak kartu anggota digital</div>
                </div>
              </div>
            </nav>

            <div className="grid-member-form">
              {/* Left: Single Card Form with Two Columns */}
              <form className="card" onSubmit={handleSubmit}>
                <div className="card-header">
                  <div>
                    <h2 className="card-title">Formulir Biodata & Simpanan Pokok</h2>
                    <p className="card-subtitle">
                      Lengkapi data mahasiswa sesuai Kartu Tanda Mahasiswa (KTM) yang masih berlaku.
                    </p>
                  </div>
                </div>

                <div className="form-grid-2" style={{ marginBottom: 16 }}>
                  <div className="field">
                    <label className="field-label">NIM</label>
                    <div style={{ position: 'relative' }}>
                      <input
                        className={`input ${nim ? (nimValid ? 'valid' : 'invalid') : ''}`}
                        value={nim}
                        onChange={(e) => {
                          setNim(e.target.value);
                          setRegisteredSuccess(null);
                        }}
                        placeholder="Masukkan NIM mahasiswa"
                        style={{ paddingRight: 36 }}
                      />
                      {nim && (
                        <span
                          style={{
                            position: 'absolute',
                            right: 12,
                            top: '50%',
                            transform: 'translateY(-50%)',
                            color: nimValid ? 'var(--color-primary)' : 'var(--color-danger)',
                            display: 'flex',
                          }}
                        >
                          {nimValid ? <CheckCircle2 size={17} /> : <AlertCircle size={17} />}
                        </span>
                      )}
                    </div>
                    <span className={`field-hint ${nim ? (nimValid ? 'valid' : 'invalid') : ''}`}>
                      {!nim
                        ? 'Minimal 8 digit angka.'
                        : nimExists
                        ? 'NIM sudah terdaftar sebagai anggota koperasi.'
                        : nimValid
                        ? 'NIM valid dan belum terdaftar di koperasi.'
                        : 'NIM harus berupa angka minimal 8 digit.'}
                    </span>
                  </div>

                  <div className="field">
                    <label className="field-label">Nama Lengkap</label>
                    <input
                      className="input"
                      value={nama}
                      onChange={(e) => setNama(e.target.value)}
                      placeholder="Nama sesuai KTM"
                      required
                    />
                    <span className="field-hint">Nama akan tercetak pada kartu anggota.</span>
                  </div>

                  <div className="field">
                    <label className="field-label">Program Studi</label>
                    <select
                      className="select"
                      value={prodi}
                      onChange={(e) => setProdi(e.target.value)}
                    >
                      {PRODI_LIST.map((p) => (
                        <option key={p} value={p}>
                          {p}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="field">
                    <label className="field-label">Angkatan</label>
                    <select
                      className="select"
                      value={angkatan}
                      onChange={(e) => setAngkatan(e.target.value)}
                    >
                      {ANGKATAN_LIST.map((a) => (
                        <option key={a} value={a}>
                          {a}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="field">
                    <label className="field-label">No. HP (WhatsApp)</label>
                    <input
                      className="input"
                      value={noHp}
                      onChange={(e) => setNoHp(e.target.value)}
                      placeholder="08xx-xxxx-xxxx"
                      required
                    />
                  </div>

                  <div className="field">
                    <label className="field-label">Email Kampus</label>
                    <div style={{ position: 'relative' }}>
                      <input
                        className={`input ${email ? (emailValid ? 'valid' : 'invalid') : ''}`}
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="nama@mahasiswa.ac.id"
                        style={{ paddingRight: 36 }}
                      />
                      {email && (
                        <span
                          style={{
                            position: 'absolute',
                            right: 12,
                            top: '50%',
                            transform: 'translateY(-50%)',
                            color: emailValid ? 'var(--color-primary)' : 'var(--color-danger)',
                            display: 'flex',
                          }}
                        >
                          {emailValid ? <CheckCircle2 size={17} /> : <AlertCircle size={17} />}
                        </span>
                      )}
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
                      <span className={`field-hint ${email ? (emailValid ? 'valid' : 'invalid') : ''}`}>
                        {!email
                          ? 'Wajib menggunakan domain kampus.'
                          : emailValid
                          ? 'Domain email kampus terverifikasi.'
                          : 'Gunakan domain email resmi kampus (@mahasiswa.ac.id).'}
                      </span>
                      {!emailValid && email && (
                        <button
                          type="button"
                          onClick={() =>
                            setEmail(`${email.split('@')[0] || 'mahasiswa'}@mahasiswa.ac.id`)
                          }
                          style={{
                            border: 'none',
                            background: 'none',
                            color: 'var(--color-primary)',
                            fontSize: 11.5,
                            fontWeight: 600,
                            textDecoration: 'underline',
                            padding: 0,
                          }}
                        >
                          Perbaiki otomatis
                        </button>
                      )}
                    </div>
                  </div>
                </div>

                <div className="field" style={{ marginBottom: 16 }}>
                  <label className="field-label">Alamat Domisili</label>
                  <input
                    className="input"
                    value={alamat}
                    onChange={(e) => setAlamat(e.target.value)}
                    placeholder="Alamat kos / domisili di Yogyakarta"
                  />
                </div>

                <div className="field" style={{ marginBottom: 20 }}>
                  <label className="field-label">Upload Foto KTM</label>
                  <label
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: 12,
                      padding: '14px 16px',
                      borderRadius: 12,
                      border: '1.5px dashed var(--color-primary-border)',
                      background: 'var(--color-bg)',
                      cursor: 'pointer',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                      <div
                        style={{
                          width: 36,
                          height: 36,
                          borderRadius: 9,
                          background: 'var(--color-primary-tint)',
                          color: 'var(--color-primary)',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                        }}
                      >
                        <FileImage size={18} />
                      </div>
                      <div>
                        <div style={{ fontWeight: 600, fontSize: 13 }}>{ktmFile}</div>
                        <div style={{ fontSize: 11.5, color: 'var(--color-text-secondary)' }}>
                          Format JPG atau PNG, maksimal 2 MB • Klik untuk mengganti berkas
                        </div>
                      </div>
                    </div>
                    <span className="pill pill-green">
                      <CheckCircle2 size={13} /> Terunggah
                    </span>
                    <input
                      type="file"
                      accept="image/*"
                      style={{ display: 'none' }}
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (f) setKtmFile(f.name);
                      }}
                    />
                  </label>
                </div>

                <div style={{ marginBottom: 16 }}>
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      marginBottom: 10,
                    }}
                  >
                    <span style={{ fontWeight: 700, fontSize: 14 }}>Pilih Nominal Simpanan Pokok</span>
                    <span className="text-muted" style={{ fontSize: 12 }}>
                      Dibayar 1× saat pendaftaran
                    </span>
                  </div>
                  <div className="nominal-cards">
                    {SIMPANAN_OPTIONS.map((opt) => {
                      const active = simpananPokok === opt.nominal;
                      return (
                        <button
                          key={opt.nominal}
                          type="button"
                          className={`nominal-card ${active ? 'active' : ''}`}
                          onClick={() => setSimpananPokok(opt.nominal)}
                        >
                          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                            <span style={{ fontWeight: 700, fontSize: 15 }}>
                              {formatRupiah(opt.nominal)}
                            </span>
                            {opt.tag && (
                              <span
                                style={{
                                  fontSize: 10.5,
                                  fontWeight: 700,
                                  padding: '2px 7px',
                                  borderRadius: 99,
                                  background: 'var(--color-primary)',
                                  color: '#fff',
                                }}
                              >
                                {opt.tag}
                              </span>
                            )}
                          </div>
                          <span
                            style={{
                              fontSize: 12,
                              color: active ? 'var(--color-primary-dark)' : 'var(--color-text-secondary)',
                            }}
                          >
                            {opt.label}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="alert-strip" style={{ marginBottom: 20 }}>
                  <div className="alert-strip-left" style={{ alignItems: 'flex-start' }}>
                    <Info size={17} style={{ flexShrink: 0, marginTop: 2 }} />
                    <div style={{ fontSize: 12.5, lineHeight: 1.5 }}>
                      <strong>Catatan Simpanan Wajib:</strong> Setelah resmi terdaftar, setiap anggota
                      berkewajiban membayar Simpanan Wajib bulanan sebesar{' '}
                      <strong>Rp 25.000/bulan</strong> yang otomatis masuk ke saldo simpanan Anda.
                    </div>
                  </div>
                </div>

                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
                  <button type="button" className="btn btn-outline" onClick={handleReset}>
                    Batal
                  </button>
                  <button
                    type="submit"
                    className="btn btn-primary"
                    disabled={!nimValid || !nama.trim() || !emailValid}
                  >
                    <UserPlus size={16} />
                    Simpan dan Cetak Kartu Anggota
                  </button>
                </div>
              </form>

              {/* Right: Live Digital Membership Card Preview */}
              <aside className="card">
                <div className="card-header" style={{ marginBottom: 14 }}>
                  <h2 className="card-title">Pratinjau Kartu Anggota</h2>
                  <span className="pill pill-green">Live Preview</span>
                </div>

                <div className="member-card-digital">
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <div
                        style={{
                          width: 34,
                          height: 34,
                          borderRadius: 9,
                          background: 'rgba(255,255,255,0.18)',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                        }}
                      >
                        <Store size={17} color="#ffffff" />
                      </div>
                      <div>
                        <div style={{ fontWeight: 700, fontSize: 14 }}>KoperasiKu</div>
                        <div style={{ fontSize: 11, opacity: 0.85 }}>Kartu Anggota Digital</div>
                      </div>
                    </div>
                    <span
                      style={{
                        background: 'var(--color-amber)',
                        color: '#2a1800',
                        fontSize: 11,
                        fontWeight: 700,
                        padding: '4px 10px',
                        borderRadius: 99,
                      }}
                    >
                      Anggota Aktif
                    </span>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                    <div
                      style={{
                        width: 48,
                        height: 48,
                        borderRadius: 999,
                        background: '#ffffff',
                        color: 'var(--color-primary-dark)',
                        fontWeight: 700,
                        fontSize: 16,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0,
                      }}
                    >
                      {getInitials(nama || 'Anisa Putri')}
                    </div>
                    <div>
                      <div style={{ fontWeight: 700, fontSize: 16 }}>
                        {nama || 'Nama Lengkap Mahasiswa'}
                      </div>
                      <div style={{ fontSize: 12, opacity: 0.9 }}>NIM: {nim || '—'}</div>
                      <div style={{ fontSize: 11.5, opacity: 0.85 }}>
                        {prodi} • Angkatan {angkatan}
                      </div>
                    </div>
                  </div>

                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      paddingTop: 12,
                      borderTop: '1px solid rgba(255,255,255,0.2)',
                    }}
                  >
                    <div>
                      <div style={{ fontSize: 11, opacity: 0.8 }}>No. Anggota</div>
                      <div style={{ fontWeight: 700, fontSize: 13.5 }}>
                        {registeredSuccess || nextNoAnggota}
                      </div>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <div style={{ fontSize: 11, opacity: 0.8 }}>Simpanan Pokok</div>
                      <div style={{ fontWeight: 700, fontSize: 13.5 }}>
                        {formatRupiah(simpananPokok)}
                      </div>
                    </div>
                  </div>
                </div>

                <div
                  style={{
                    marginTop: 16,
                    padding: 16,
                    borderRadius: 12,
                    background: 'var(--color-bg)',
                    border: '1px solid var(--color-border)',
                  }}
                >
                  <div style={{ fontWeight: 700, fontSize: 13, marginBottom: 10 }}>
                    Hak Keanggotaan
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8, fontSize: 12.5 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <CheckCircle2 size={15} color="var(--color-primary)" />
                      <span>Diskon belanja 5% di seluruh unit toko kampus</span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <CheckCircle2 size={15} color="var(--color-primary)" />
                      <span>Pembagian SHU tahunan sesuai keaktifan</span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <CheckCircle2 size={15} color="var(--color-primary)" />
                      <span>Akses fasilitas simpan pinjam mahasiswa</span>
                    </div>
                  </div>
                </div>

                {registeredSuccess && (
                  <div style={{ display: 'flex', gap: 8, marginTop: 14 }}>
                    <button
                      type="button"
                      className="btn btn-outline btn-sm"
                      style={{ flex: 1 }}
                      onClick={() => window.print()}
                    >
                      <Printer size={14} /> Cetak Kartu
                    </button>
                    <button
                      type="button"
                      className="btn btn-primary btn-sm"
                      style={{ flex: 1 }}
                      onClick={() => setActivePage('simpanan')}
                    >
                      Ke Simpanan →
                    </button>
                  </div>
                )}
              </aside>
            </div>
          </>
        ) : (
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
              <div>
                <h2 className="card-title">Daftar Anggota Koperasi Aktif</h2>
                <p className="card-subtitle">
                  Terintegrasi langsung dengan modul Kasir (diskon 5%), Simpanan, Pinjaman, dan SHU.
                </p>
              </div>
              <div className="search-input-wrap" style={{ width: 290 }}>
                <Search size={16} />
                <input
                  className="input"
                  placeholder="Cari nama, NIM, atau prodi..."
                  value={searchList}
                  onChange={(e) => setSearchList(e.target.value)}
                />
              </div>
            </div>
            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>No. Anggota</th>
                    <th>NIM</th>
                    <th>Nama Lengkap</th>
                    <th>Program Studi</th>
                    <th className="text-right">Total Simpanan</th>
                    <th className="text-right">Belanja Thn Ini</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredMembers.map((a) => (
                    <tr key={a.id}>
                      <td style={{ fontWeight: 600 }}>{a.noAnggota}</td>
                      <td className="text-muted">{a.nim}</td>
                      <td style={{ fontWeight: 600 }}>{a.nama}</td>
                      <td>
                        {a.prodi} ({a.angkatan})
                      </td>
                      <td className="text-right text-green">
                        {formatRupiah(a.simpananPokok + a.simpananWajib + a.simpananSukarela)}
                      </td>
                      <td className="text-right">{formatRupiah(a.totalBelanjaTahunIni)}</td>
                      <td>
                        <span className={`pill ${a.adaTunggakan ? 'pill-amber' : 'pill-green'}`}>
                          {a.adaTunggakan ? 'Ada Tunggakan' : a.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}
      </div>
    </div>
  );
};
