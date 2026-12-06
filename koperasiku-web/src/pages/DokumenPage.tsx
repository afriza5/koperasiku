import React, { useMemo, useState } from 'react';
import {
  Archive,
  BellRing,
  BookOpen,
  CalendarPlus,
  CheckCircle2,
  Eye,
  FileCheck2,
  FilePlus2,
  FileText,
  PenLine,
  Printer,
  Search,
  X,
} from 'lucide-react';
import { useKoperasi } from '../context/KoperasiContext';
import type { DokumenOAS, JenisDokumen, KategoriKMS } from '../types/koperasi';

const DOC_CATEGORIES: ('Semua' | JenisDokumen)[] = [
  'Semua',
  'Organisasi',
  'Keanggotaan',
  'Transaksi',
  'Surat-Menyurat',
  'Rapat (RAT)',
  'Pelaporan',
];

const TEMPLATES = [
  {
    id: 'undangan-rat',
    label: 'Template Undangan RAT 2026',
    jenis: 'Rapat (RAT)' as JenisDokumen,
    judul: 'Undangan Rapat Anggota Tahunan (RAT) Tahun Buku 2026',
    ringkasan: 'Undangan resmi untuk seluruh anggota aktif dan pembina koperasi mahasiswa.',
    kontenDetail:
      'Dengan hormat,\nMengharap kehadiran seluruh anggota Koperasi Mahasiswa UNY pada:\nHari/Tanggal: Selasa, 15 Desember 2026\nWaktu: 09.00 – 12.00 WIB\nTempat: Auditorium Fakultas Teknik UNY\nAgenda: Laporan Pertanggungjawaban Pengurus & Penetapan Pembagian SHU 2026.',
  },
  {
    id: 'surat-anggota',
    label: 'Template Surat Keterangan Anggota Aktif',
    jenis: 'Keanggotaan' as JenisDokumen,
    judul: 'Surat Keterangan Keanggotaan Aktif Koperasi Mahasiswa',
    ringkasan: 'Surat resmi untuk syarat beasiswa, pengajuan pinjaman, atau administrasi fakultas.',
    kontenDetail:
      'Yang bertanda tangan di bawah ini Ketua Koperasi Mahasiswa UNY menerangkan bahwa mahasiswa yang bersangkutan benar terdaftar sebagai Anggota Aktif dan telah memenuhi kewajiban simpanan pokok serta simpanan wajib.',
  },
  {
    id: 'surat-pemasok',
    label: 'Template Surat Kerja Sama Pemasok',
    jenis: 'Surat-Menyurat' as JenisDokumen,
    judul: 'Surat Penawaran Kerja Sama Pengadaan Barang Toko Kampus',
    ringkasan: 'Pengajuan kesepakatan harga grosir dan termin pembayaran dengan pemasok lokal.',
    kontenDetail:
      'Kepada Yth. Pimpinan Pemasok Mitra,\nDalam rangka pemenuhan stok ATK, atribut kampus, dan konsumsi mahasiswa periode semester genap 2026/2027, kami mengajukan kerja sama pengadaan rutin dengan sistem PO bulanan.',
  },
];

export const DokumenPage: React.FC = () => {
  const {
    state,
    buatDokumenOAS,
    setujuiDokumenOAS,
    arsipkanDokumenKeKMS,
    tambahJadwalRapat,
  } = useKoperasi();

  const [search, setSearch] = useState('');
  const [selectedCat, setSelectedCat] = useState<'Semua' | JenisDokumen>('Semua');
  const [previewDoc, setPreviewDoc] = useState<DokumenOAS | null>(null);
  const [createModal, setCreateModal] = useState(false);
  const [meetingModal, setMeetingModal] = useState(false);

  const [docForm, setDocForm] = useState({
    jenis: 'Surat-Menyurat' as JenisDokumen,
    judul: '',
    ringkasan: '',
    kontenDetail: '',
  });

  const [meetingForm, setMeetingForm] = useState({
    judul: '',
    tanggal: '05 Des 2026',
    waktu: '14.00 – 16.00 WIB',
    lokasi: 'Ruang Rapat Koperasi Lt. 2',
    peserta: 'Seluruh Pengurus Inti',
    tipe: 'Rapat Pengurus' as 'Rapat Pengurus' | 'RAT' | 'Pengingat Jatuh Tempo',
  });

  const filteredDocs = useMemo(() => {
    const q = search.trim().toLowerCase();
    return state.dokumen.filter((d) => {
      const matchCat = selectedCat === 'Semua' || d.jenis === selectedCat;
      const matchSearch =
        !q ||
        d.judul.toLowerCase().includes(q) ||
        d.nomorDokumen.toLowerCase().includes(q) ||
        d.ringkasan.toLowerCase().includes(q);
      return matchCat && matchSearch;
    });
  }, [state.dokumen, search, selectedCat]);

  const pendingSignCount = state.dokumen.filter((d) => d.status === 'Menunggu TTD Digital').length;
  const autoTpsCount = state.dokumen.filter((d) => d.sumberIntegrasi === 'TPS → OAS').length;

  const applyTemplate = (tpl: (typeof TEMPLATES)[number]) => {
    setDocForm({
      jenis: tpl.jenis,
      judul: tpl.judul,
      ringkasan: tpl.ringkasan,
      kontenDetail: tpl.kontenDetail,
    });
  };

  const handleCreateDoc = (e: React.FormEvent) => {
    e.preventDefault();
    if (!docForm.judul.trim()) return;
    buatDokumenOAS(docForm);
    setCreateModal(false);
    setDocForm({ jenis: 'Surat-Menyurat', judul: '', ringkasan: '', kontenDetail: '' });
  };

  const handleAddMeeting = (e: React.FormEvent) => {
    e.preventDefault();
    if (!meetingForm.judul.trim()) return;
    tambahJadwalRapat(meetingForm);
    setMeetingModal(false);
    setMeetingForm({
      judul: '',
      tanggal: '05 Des 2026',
      waktu: '14.00 – 16.00 WIB',
      lokasi: 'Ruang Rapat Koperasi Lt. 2',
      peserta: 'Seluruh Pengurus Inti',
      tipe: 'Rapat Pengurus',
    });
  };

  return (
    <div className="main-workspace">
      <header className="top-header">
        <div>
          <h1 className="page-title">Dokumen &amp; Administrasi (OAS)</h1>
          <p className="page-subtitle">
            Office Automation System — Arsip terpusat, template surat otomatis, persetujuan digital, dan jadwal RAT
          </p>
        </div>
        <div className="header-actions">
          <button
            type="button"
            className="btn btn-outline-green"
            onClick={() => setMeetingModal(true)}
          >
            <CalendarPlus size={15} /> Jadwalkan Rapat
          </button>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => setCreateModal(true)}
          >
            <FilePlus2 size={15} /> Buat Dokumen / Template
          </button>
        </div>
      </header>

      <div className="page-content">
        {/* 4 OAS KPI Cards */}
        <section className="grid-4">
          <article className="kpi-card">
            <div className="kpi-top">
              <span className="kpi-label">Total Arsip Terpusat</span>
              <div className="kpi-icon-box" style={{ background: 'var(--color-primary-tint)', color: 'var(--color-primary)' }}>
                <Archive size={17} />
              </div>
            </div>
            <div className="kpi-value">{state.dokumen.length} Dokumen</div>
            <div className="kpi-sub">Tersimpan &amp; mudah dicari</div>
          </article>

          <article className="kpi-card">
            <div className="kpi-top">
              <span className="kpi-label">Menunggu TTD Digital</span>
              <div className="kpi-icon-box" style={{ background: 'var(--color-amber-bg)', color: 'var(--color-amber-text)' }}>
                <PenLine size={17} />
              </div>
            </div>
            <div className="kpi-value">{pendingSignCount} Berkas</div>
            <div className="kpi-sub text-amber">Perlu persetujuan pengurus</div>
          </article>

          <article className="kpi-card">
            <div className="kpi-top">
              <span className="kpi-label">Otomatis dari TPS</span>
              <div className="kpi-icon-box" style={{ background: 'var(--color-primary-tint)', color: 'var(--color-primary)' }}>
                <FileCheck2 size={17} />
              </div>
            </div>
            <div className="kpi-value">{autoTpsCount} Dokumen</div>
            <div className="kpi-sub text-green">Nota, bukti setor &amp; kontrak</div>
          </article>

          <article className="kpi-card">
            <div className="kpi-top">
              <span className="kpi-label">Agenda &amp; Pengingat</span>
              <div className="kpi-icon-box" style={{ background: 'var(--color-primary-tint)', color: 'var(--color-primary)' }}>
                <BellRing size={17} />
              </div>
            </div>
            <div className="kpi-value">{state.jadwalRapat.length} Jadwal</div>
            <div className="kpi-sub">RAT &amp; jatuh tempo angsuran</div>
          </article>
        </section>

        <div className="grid-report">
          {/* Left: Document Archive Table */}
          <section className="card" style={{ padding: 0, overflow: 'hidden' }}>
            <div
              style={{
                padding: '18px 22px',
                display: 'flex',
                flexDirection: 'column',
                gap: 12,
              }}
            >
              <div className="search-input-wrap">
                <Search size={16} />
                <input
                  className="input"
                  placeholder="Cari nomor dokumen, judul surat, nota, kontrak, atau AD/ART..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>
              <div className="chips-row">
                {DOC_CATEGORIES.map((c) => (
                  <button
                    key={c}
                    type="button"
                    className={`chip ${selectedCat === c ? 'active' : ''}`}
                    onClick={() => setSelectedCat(c)}
                  >
                    {c}
                  </button>
                ))}
              </div>
            </div>

            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Dokumen</th>
                    <th>Kategori</th>
                    <th>Status</th>
                    <th className="text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredDocs.map((doc) => (
                    <tr key={doc.id}>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10 }}>
                          <FileText
                            size={17}
                            color="var(--color-primary)"
                            style={{ flexShrink: 0, marginTop: 2 }}
                          />
                          <div>
                            <div style={{ fontWeight: 600, fontSize: 13.5 }}>{doc.judul}</div>
                            <div className="text-muted" style={{ fontSize: 11.5 }}>
                              {doc.nomorDokumen} • {doc.tanggal} • {doc.pembuat}
                            </div>
                            {doc.sumberIntegrasi && doc.sumberIntegrasi !== 'Manual OAS' && (
                              <span
                                className="pill pill-green"
                                style={{ marginTop: 4, fontSize: 10.5, padding: '2px 8px' }}
                              >
                                {doc.sumberIntegrasi}
                              </span>
                            )}
                          </div>
                        </div>
                      </td>
                      <td>
                        <span className="pill pill-neutral">{doc.jenis}</span>
                      </td>
                      <td>
                        <span
                          className={`pill ${
                            doc.status === 'Disetujui' ? 'pill-green' : 'pill-amber'
                          }`}
                        >
                          {doc.status}
                        </span>
                      </td>
                      <td className="text-right">
                        <div style={{ display: 'inline-flex', gap: 6, flexWrap: 'wrap', justifyContent: 'flex-end' }}>
                          <button
                            type="button"
                            className="btn btn-sm btn-outline"
                            onClick={() => setPreviewDoc(doc)}
                          >
                            <Eye size={13} /> Lihat
                          </button>
                          {doc.status === 'Menunggu TTD Digital' && (
                            <button
                              type="button"
                              className="btn btn-sm btn-primary"
                              onClick={() => setujuiDokumenOAS(doc.id)}
                            >
                              <CheckCircle2 size={13} /> TTD Digital
                            </button>
                          )}
                          {doc.status === 'Disetujui' && !doc.diarsipkanKeKMS && (
                            <button
                              type="button"
                              className="btn btn-sm btn-outline-green"
                              onClick={() =>
                                arsipkanDokumenKeKMS(
                                  doc.id,
                                  doc.jenis === 'Organisasi'
                                    ? 'Panduan Kepengurusan'
                                    : doc.jenis === 'Surat-Menyurat'
                                    ? 'Pengetahuan Pemasok'
                                    : ('SOP & Prosedur' as KategoriKMS)
                                )
                              }
                            >
                              <BookOpen size={13} /> Ke KMS
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* Right: Meeting Schedule & Reminders */}
          <aside className="card">
            <div className="card-header">
              <div>
                <h2 className="card-title">Jadwal Rapat &amp; Pengingat</h2>
                <p className="card-subtitle">Notifikasi otomatis RAT dan jatuh tempo</p>
              </div>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {state.jadwalRapat.map((r) => (
                <div
                  key={r.id}
                  className={`soft-row ${
                    r.tipe === 'Pengingat Jatuh Tempo' ? 'amber' : ''
                  }`}
                  style={{ flexDirection: 'column', alignItems: 'flex-start', gap: 6 }}
                >
                  <div style={{ display: 'flex', width: '100%', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span
                      className={`pill ${
                        r.tipe === 'RAT'
                          ? 'pill-green'
                          : r.tipe === 'Pengingat Jatuh Tempo'
                          ? 'pill-amber'
                          : 'pill-neutral'
                      }`}
                    >
                      {r.tipe}
                    </span>
                    <span style={{ fontSize: 12, fontWeight: 600 }}>{r.tanggal}</span>
                  </div>
                  <div style={{ fontWeight: 700, fontSize: 13.5 }}>{r.judul}</div>
                  <div className="text-muted" style={{ fontSize: 12 }}>
                    {r.waktu} • {r.lokasi}
                  </div>
                  <div className="text-muted" style={{ fontSize: 11.5 }}>
                    Peserta: {r.peserta}
                  </div>
                </div>
              ))}
            </div>
          </aside>
        </div>
      </div>

      {/* Modal: Preview Document */}
      {previewDoc && (
        <div className="modal-backdrop" onClick={() => setPreviewDoc(null)}>
          <div className="modal-box" onClick={(e) => e.stopPropagation()}>
            <div className="card-header">
              <div>
                <span className="pill pill-green" style={{ marginBottom: 6 }}>
                  {previewDoc.jenis} • {previewDoc.status}
                </span>
                <h3 className="card-title">{previewDoc.judul}</h3>
                <p className="card-subtitle">
                  {previewDoc.nomorDokumen} • {previewDoc.tanggal} • {previewDoc.pembuat}
                </p>
              </div>
              <button
                type="button"
                className="btn btn-outline btn-icon"
                onClick={() => setPreviewDoc(null)}
              >
                <X size={16} />
              </button>
            </div>
            <div
              style={{
                background: 'var(--color-bg)',
                border: '1px solid var(--color-border)',
                borderRadius: 12,
                padding: 16,
                whiteSpace: 'pre-line',
                fontSize: 13.5,
                lineHeight: 1.65,
                marginBottom: 16,
              }}
            >
              {previewDoc.kontenDetail || previewDoc.ringkasan}
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
              <button type="button" className="btn btn-outline" onClick={() => window.print()}>
                <Printer size={15} /> Cetak
              </button>
              <button type="button" className="btn btn-primary" onClick={() => setPreviewDoc(null)}>
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal: Create Document with Auto Templates */}
      {createModal && (
        <div className="modal-backdrop" onClick={() => setCreateModal(false)}>
          <div className="modal-box" style={{ maxWidth: 640 }} onClick={(e) => e.stopPropagation()}>
            <div className="card-header">
              <div>
                <h3 className="card-title">Buat Dokumen OAS / Template Surat Otomatis</h3>
                <p className="card-subtitle">Pilih template cepat atau isi formulir dokumen baru.</p>
              </div>
              <button
                type="button"
                className="btn btn-outline btn-icon"
                onClick={() => setCreateModal(false)}
              >
                <X size={16} />
              </button>
            </div>

            <div style={{ marginBottom: 14 }}>
              <div className="field-label" style={{ marginBottom: 8 }}>
                Template Cepat:
              </div>
              <div className="chips-row">
                {TEMPLATES.map((tpl) => (
                  <button
                    key={tpl.id}
                    type="button"
                    className="btn btn-sm btn-outline-green"
                    onClick={() => applyTemplate(tpl)}
                  >
                    {tpl.label}
                  </button>
                ))}
              </div>
            </div>

            <form onSubmit={handleCreateDoc} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div className="field">
                <label className="field-label">Kategori Dokumen</label>
                <select
                  className="select"
                  value={docForm.jenis}
                  onChange={(e) => setDocForm({ ...docForm, jenis: e.target.value as JenisDokumen })}
                >
                  {DOC_CATEGORIES.filter((c) => c !== 'Semua').map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
              <div className="field">
                <label className="field-label">Judul Dokumen</label>
                <input
                  className="input"
                  value={docForm.judul}
                  onChange={(e) => setDocForm({ ...docForm, judul: e.target.value })}
                  required
                />
              </div>
              <div className="field">
                <label className="field-label">Ringkasan Singkat</label>
                <input
                  className="input"
                  value={docForm.ringkasan}
                  onChange={(e) => setDocForm({ ...docForm, ringkasan: e.target.value })}
                  required
                />
              </div>
              <div className="field">
                <label className="field-label">Isi Surat / Dokumen</label>
                <textarea
                  rows={5}
                  className="textarea"
                  value={docForm.kontenDetail}
                  onChange={(e) => setDocForm({ ...docForm, kontenDetail: e.target.value })}
                  required
                />
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
                <button type="button" className="btn btn-outline" onClick={() => setCreateModal(false)}>
                  Batal
                </button>
                <button type="submit" className="btn btn-primary">
                  Simpan &amp; Ajukan TTD Digital
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Schedule Meeting / Reminder */}
      {meetingModal && (
        <div className="modal-backdrop" onClick={() => setMeetingModal(false)}>
          <div className="modal-box" onClick={(e) => e.stopPropagation()}>
            <div className="card-header">
              <div>
                <h3 className="card-title">Tambah Jadwal Rapat / Pengingat OAS</h3>
                <p className="card-subtitle">Tampil otomatis di kalender &amp; notifikasi pengurus.</p>
              </div>
              <button
                type="button"
                className="btn btn-outline btn-icon"
                onClick={() => setMeetingModal(false)}
              >
                <X size={16} />
              </button>
            </div>
            <form onSubmit={handleAddMeeting} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div className="field">
                <label className="field-label">Judul Agenda</label>
                <input
                  className="input"
                  placeholder="contoh: Rapat Persiapan Rekrutmen Anggota Baru"
                  value={meetingForm.judul}
                  onChange={(e) => setMeetingForm({ ...meetingForm, judul: e.target.value })}
                  required
                />
              </div>
              <div className="form-grid-2">
                <div className="field">
                  <label className="field-label">Tanggal</label>
                  <input
                    className="input"
                    value={meetingForm.tanggal}
                    onChange={(e) => setMeetingForm({ ...meetingForm, tanggal: e.target.value })}
                    required
                  />
                </div>
                <div className="field">
                  <label className="field-label">Waktu</label>
                  <input
                    className="input"
                    value={meetingForm.waktu}
                    onChange={(e) => setMeetingForm({ ...meetingForm, waktu: e.target.value })}
                    required
                  />
                </div>
              </div>
              <div className="form-grid-2">
                <div className="field">
                  <label className="field-label">Lokasi</label>
                  <input
                    className="input"
                    value={meetingForm.lokasi}
                    onChange={(e) => setMeetingForm({ ...meetingForm, lokasi: e.target.value })}
                  />
                </div>
                <div className="field">
                  <label className="field-label">Tipe</label>
                  <select
                    className="select"
                    value={meetingForm.tipe}
                    onChange={(e) =>
                      setMeetingForm({
                        ...meetingForm,
                        tipe: e.target.value as 'Rapat Pengurus' | 'RAT' | 'Pengingat Jatuh Tempo',
                      })
                    }
                  >
                    <option value="Rapat Pengurus">Rapat Pengurus</option>
                    <option value="RAT">RAT</option>
                    <option value="Pengingat Jatuh Tempo">Pengingat Jatuh Tempo</option>
                  </select>
                </div>
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
                <button type="button" className="btn btn-outline" onClick={() => setMeetingModal(false)}>
                  Batal
                </button>
                <button type="submit" className="btn btn-primary">
                  Simpan Jadwal
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
