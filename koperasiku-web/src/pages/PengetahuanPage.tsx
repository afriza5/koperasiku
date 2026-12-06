import React, { useMemo, useState } from 'react';
import {
  BookOpen,
  Eye,
  Lightbulb,
  MessageSquare,
  Plus,
  Search,
  Send,
  Tag,
  X,
} from 'lucide-react';
import { useKoperasi } from '../context/KoperasiContext';
import type { ArtikelKMS, KategoriKMS } from '../types/koperasi';

const KMS_CATEGORIES: ('Semua' | KategoriKMS)[] = [
  'Semua',
  'SOP & Prosedur',
  'Pengetahuan Pemasok',
  'Produk & Pasar',
  'Lessons Learned',
  'Panduan Kepengurusan',
  'FAQ Anggota',
  'Peraturan & Referensi',
];

export const PengetahuanPage: React.FC = () => {
  const { state, tambahArtikelKMS, tambahPertanyaanKMS, tambahJawabanKMS } = useKoperasi();
  const [subTab, setSubTab] = useState<'repositori' | 'forum'>('repositori');
  const [search, setSearch] = useState('');
  const [selectedCat, setSelectedCat] = useState<'Semua' | KategoriKMS>('Semua');
  const [readingArticle, setReadingArticle] = useState<ArtikelKMS | null>(null);
  const [createOpen, setCreateOpen] = useState(false);

  const [newArticle, setNewArticle] = useState({
    judul: '',
    kategori: 'Lessons Learned' as KategoriKMS,
    ringkasan: '',
    isi: '',
    tagsText: 'Lessons Learned, Akhir Periode',
  });

  const [newQuestion, setNewQuestion] = useState('');
  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});

  const filteredArticles = useMemo(() => {
    const q = search.trim().toLowerCase();
    return state.kms.filter((a) => {
      const matchCat = selectedCat === 'Semua' || a.kategori === selectedCat;
      const matchSearch =
        !q ||
        a.judul.toLowerCase().includes(q) ||
        a.ringkasan.toLowerCase().includes(q) ||
        a.isi.toLowerCase().includes(q) ||
        a.tags.some((t) => t.toLowerCase().includes(q));
      return matchCat && matchSearch;
    });
  }, [state.kms, search, selectedCat]);

  const handleSaveArticle = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newArticle.judul.trim()) return;
    tambahArtikelKMS({
      judul: newArticle.judul,
      kategori: newArticle.kategori,
      ringkasan: newArticle.ringkasan,
      isi: newArticle.isi,
      tags: newArticle.tagsText
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean),
    });
    setCreateOpen(false);
    setNewArticle({
      judul: '',
      kategori: 'Lessons Learned',
      ringkasan: '',
      isi: '',
      tagsText: 'Lessons Learned, Akhir Periode',
    });
  };

  const handlePostQuestion = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newQuestion.trim()) return;
    tambahPertanyaanKMS(newQuestion);
    setNewQuestion('');
  };

  return (
    <div className="main-workspace">
      <header className="top-header">
        <div>
          <h1 className="page-title">Basis Pengetahuan (KMS)</h1>
          <p className="page-subtitle">
            Knowledge Management System — Repositori SOP, pemasok, FAQ, lessons learned, dan forum pengurus agar pengetahuan tetap terjaga lintas periode
          </p>
        </div>
        <div className="header-actions">
          <div className="segmented">
            <button
              type="button"
              className={`segmented-btn ${subTab === 'repositori' ? 'active' : ''}`}
              onClick={() => setSubTab('repositori')}
            >
              Repositori &amp; Wiki ({state.kms.length})
            </button>
            <button
              type="button"
              className={`segmented-btn ${subTab === 'forum' ? 'active' : ''}`}
              onClick={() => setSubTab('forum')}
            >
              Forum Pengurus ({state.diskusiKms.length})
            </button>
          </div>
          <button type="button" className="btn btn-primary" onClick={() => setCreateOpen(true)}>
            <Plus size={16} /> Tambah Pengetahuan / Lessons Learned
          </button>
        </div>
      </header>

      <div className="page-content">
        {subTab === 'repositori' ? (
          <>
            <section className="card card-compact">
              <div className="search-input-wrap" style={{ marginBottom: 14 }}>
                <Search size={16} />
                <input
                  className="input"
                  placeholder="Cari SOP, pemasok, FAQ SHU, lessons learned, atau tag..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>
              <div className="chips-row">
                {KMS_CATEGORIES.map((c) => (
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
            </section>

            <section className="grid-2">
              {filteredArticles.map((art) => (
                <article
                  key={art.id}
                  className="card"
                  style={{ display: 'flex', flexDirection: 'column', gap: 12 }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
                    <span
                      className={`pill ${
                        art.kategori === 'Lessons Learned'
                          ? 'pill-amber'
                          : art.kategori === 'SOP & Prosedur'
                          ? 'pill-green'
                          : 'pill-neutral'
                      }`}
                    >
                      {art.kategori === 'Lessons Learned' ? (
                        <Lightbulb size={12} />
                      ) : (
                        <BookOpen size={12} />
                      )}
                      {art.kategori}
                    </span>
                    {art.sumberIntegrasi && art.sumberIntegrasi !== 'Manual KMS' && (
                      <span className="pill pill-green" style={{ fontSize: 11 }}>
                        {art.sumberIntegrasi}
                      </span>
                    )}
                  </div>

                  <div>
                    <h2 className="card-title" style={{ marginBottom: 6 }}>
                      {art.judul}
                    </h2>
                    <p className="card-subtitle" style={{ fontSize: 13, lineHeight: 1.5 }}>
                      {art.ringkasan}
                    </p>
                  </div>

                  <div className="chips-row">
                    {art.tags.map((t) => (
                      <span
                        key={t}
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: 4,
                          fontSize: 11.5,
                          padding: '3px 9px',
                          borderRadius: 99,
                          background: 'var(--color-bg)',
                          border: '1px solid var(--color-border)',
                          color: 'var(--color-text-secondary)',
                        }}
                      >
                        <Tag size={10} /> {t}
                      </span>
                    ))}
                  </div>

                  <div
                    style={{
                      marginTop: 'auto',
                      paddingTop: 12,
                      borderTop: '1px solid var(--color-border)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      fontSize: 12,
                    }}
                  >
                    <span className="text-muted">
                      {art.penulis} • Periode {art.periode} • {art.views} dibaca
                    </span>
                    <button
                      type="button"
                      className="btn btn-sm btn-outline-green"
                      onClick={() => setReadingArticle(art)}
                    >
                      <Eye size={13} /> Baca Lengkap
                    </button>
                  </div>
                </article>
              ))}
            </section>
          </>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
            <section className="card">
              <div className="card-header">
                <div>
                  <h2 className="card-title">Forum Tanya-Jawab Pengurus</h2>
                  <p className="card-subtitle">
                    Diskusikan kendala operasional toko, kredit, atau kebijakan RAT antar pengurus.
                  </p>
                </div>
              </div>
              <form onSubmit={handlePostQuestion} style={{ display: 'flex', gap: 10 }}>
                <input
                  className="input"
                  placeholder="Tulis pertanyaan operasional untuk pengurus lain..."
                  value={newQuestion}
                  onChange={(e) => setNewQuestion(e.target.value)}
                />
                <button type="submit" className="btn btn-primary">
                  <Send size={15} /> Ajukan Pertanyaan
                </button>
              </form>
            </section>

            {state.diskusiKms.map((d) => (
              <section key={d.id} className="card">
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12, marginBottom: 14 }}>
                  <div
                    style={{
                      width: 36,
                      height: 36,
                      borderRadius: 10,
                      background: 'var(--color-primary-tint)',
                      color: 'var(--color-primary)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                    }}
                  >
                    <MessageSquare size={17} />
                  </div>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: 14.5 }}>{d.pertanyaan}</div>
                    <div className="text-muted" style={{ fontSize: 12, marginTop: 2 }}>
                      Ditanyakan oleh {d.penanya} ({d.rolePenanya}) • {d.tanggal}
                    </div>
                  </div>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: 10, paddingLeft: 48 }}>
                  {d.jawaban.map((j, idx) => (
                    <div key={idx} className="soft-row" style={{ flexDirection: 'column', alignItems: 'flex-start', gap: 4 }}>
                      <div style={{ fontSize: 13 }}>{j.isi}</div>
                      <div className="text-muted" style={{ fontSize: 11.5 }}>
                        — <strong>{j.penjawab}</strong> ({j.role}) • {j.tanggal}
                      </div>
                    </div>
                  ))}

                  <div style={{ display: 'flex', gap: 8, marginTop: 4 }}>
                    <input
                      className="input"
                      placeholder="Tulis jawaban atau rekomendasi..."
                      value={replyDrafts[d.id] || ''}
                      onChange={(e) =>
                        setReplyDrafts((prev) => ({ ...prev, [d.id]: e.target.value }))
                      }
                    />
                    <button
                      type="button"
                      className="btn btn-outline-green"
                      onClick={() => {
                        tambahJawabanKMS(d.id, replyDrafts[d.id] || '');
                        setReplyDrafts((prev) => ({ ...prev, [d.id]: '' }));
                      }}
                    >
                      Balas
                    </button>
                  </div>
                </div>
              </section>
            ))}
          </div>
        )}
      </div>

      {/* Modal: Read Full KMS Article */}
      {readingArticle && (
        <div className="modal-backdrop" onClick={() => setReadingArticle(null)}>
          <div className="modal-box" style={{ maxWidth: 640 }} onClick={(e) => e.stopPropagation()}>
            <div className="card-header">
              <div>
                <span className="pill pill-green" style={{ marginBottom: 6 }}>
                  {readingArticle.kategori}
                </span>
                <h3 className="card-title">{readingArticle.judul}</h3>
                <p className="card-subtitle">
                  Ditulis oleh {readingArticle.penulis} • Periode {readingArticle.periode} •{' '}
                  {readingArticle.tanggal}
                </p>
              </div>
              <button
                type="button"
                className="btn btn-outline btn-icon"
                onClick={() => setReadingArticle(null)}
              >
                <X size={16} />
              </button>
            </div>
            <div
              style={{
                background: 'var(--color-bg)',
                border: '1px solid var(--color-border)',
                borderRadius: 12,
                padding: 18,
                whiteSpace: 'pre-line',
                fontSize: 13.5,
                lineHeight: 1.7,
                marginBottom: 16,
              }}
            >
              {readingArticle.isi}
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => setReadingArticle(null)}
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal: Create KMS Article / Lessons Learned */}
      {createOpen && (
        <div className="modal-backdrop" onClick={() => setCreateOpen(false)}>
          <div className="modal-box" style={{ maxWidth: 620 }} onClick={(e) => e.stopPropagation()}>
            <div className="card-header">
              <div>
                <h3 className="card-title">Catat Pengetahuan / Lessons Learned Baru</h3>
                <p className="card-subtitle">
                  Dokumentasikan SOP, evaluasi akhir periode, atau referensi agar pengurus berikutnya dapat belajar.
                </p>
              </div>
              <button
                type="button"
                className="btn btn-outline btn-icon"
                onClick={() => setCreateOpen(false)}
              >
                <X size={16} />
              </button>
            </div>
            <form onSubmit={handleSaveArticle} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div className="field">
                <label className="field-label">Kategori Pengetahuan</label>
                <select
                  className="select"
                  value={newArticle.kategori}
                  onChange={(e) =>
                    setNewArticle({ ...newArticle, kategori: e.target.value as KategoriKMS })
                  }
                >
                  {KMS_CATEGORIES.filter((c) => c !== 'Semua').map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
              <div className="field">
                <label className="field-label">Judul Artikel / Pelajaran</label>
                <input
                  className="input"
                  placeholder="contoh: Evaluasi Program Promo Awal Semester 2026"
                  value={newArticle.judul}
                  onChange={(e) => setNewArticle({ ...newArticle, judul: e.target.value })}
                  required
                />
              </div>
              <div className="field">
                <label className="field-label">Ringkasan</label>
                <input
                  className="input"
                  placeholder="Poin utama dalam 1–2 kalimat"
                  value={newArticle.ringkasan}
                  onChange={(e) => setNewArticle({ ...newArticle, ringkasan: e.target.value })}
                  required
                />
              </div>
              <div className="field">
                <label className="field-label">Isi Detail &amp; Rekomendasi</label>
                <textarea
                  rows={5}
                  className="textarea"
                  placeholder="Tuliskan langkah prosedur, penyebab masalah, atau rekomendasi kebijakan..."
                  value={newArticle.isi}
                  onChange={(e) => setNewArticle({ ...newArticle, isi: e.target.value })}
                  required
                />
              </div>
              <div className="field">
                <label className="field-label">Tag (pisahkan dengan koma)</label>
                <input
                  className="input"
                  value={newArticle.tagsText}
                  onChange={(e) => setNewArticle({ ...newArticle, tagsText: e.target.value })}
                />
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
                <button type="button" className="btn btn-outline" onClick={() => setCreateOpen(false)}>
                  Batal
                </button>
                <button type="submit" className="btn btn-primary">
                  Publikasikan ke KMS
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
