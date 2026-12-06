import React, { useState } from 'react';
import {
  Activity,
  BarChart3,
  BookOpen,
  Box,
  Database,
  FileText,
  Landmark,
  LayoutGrid,
  PiggyBank,
  RotateCcw,
  Store,
  Users,
  X,
} from 'lucide-react';
import { useKoperasi } from '../context/KoperasiContext';
import { PENGGUNA_LIST } from '../data/initialData';
import type { PageId } from '../types/koperasi';

const NAV_ITEMS: {
  id: PageId;
  label: string;
  icon: React.ComponentType<{ size?: number }>;
  subsystem?: string;
}[] = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutGrid },
  { id: 'penjualan', label: 'Penjualan', icon: Store },
  { id: 'stok', label: 'Stok', icon: Box },
  { id: 'anggota', label: 'Anggota', icon: Users },
  { id: 'simpanan', label: 'Simpanan', icon: PiggyBank },
  { id: 'pinjaman', label: 'Pinjaman', icon: Landmark },
  { id: 'dokumen', label: 'Dokumen', icon: FileText },
  { id: 'pengetahuan', label: 'Pengetahuan', icon: BookOpen },
  { id: 'laporan', label: 'Laporan', icon: BarChart3 },
];

export const Sidebar: React.FC = () => {
  const { activePage, setActivePage, currentUser, setCurrentUser, state, dbStatus, resetDemoData } =
    useKoperasi();
  const [roleModalOpen, setRoleModalOpen] = useState(false);
  const [logModalOpen, setLogModalOpen] = useState(false);

  const pendingDocs = state.dokumen.filter((d) => d.status === 'Menunggu TTD Digital').length;
  const pendingLoans = state.pinjaman.filter(
    (p) => p.status === 'Verifikasi Staf' || p.status === 'Persetujuan Pengurus'
  ).length;

  return (
    <>
      <aside className="sidebar">
        <div className="sidebar-top">
          <div className="brand-mark">
            <div className="brand-icon">
              <img
                src="/assets/figma/dash_0ca97.svg"
                alt="KoperasiKu Logo"
                style={{ width: 24, height: 24, display: 'block' }}
                onError={(e) => {
                  (e.currentTarget as HTMLImageElement).style.display = 'none';
                }}
              />
            </div>
            <div className="brand-text-wrap">
              <div className="brand-text-title">KoperasiKu</div>
              <div className="brand-text-sub">Koperasi Mahasiswa</div>
            </div>
          </div>

          <nav className="sidebar-nav" aria-label="Navigasi utama">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = activePage === item.id;
              let badge: number | null = null;
              if (item.id === 'dokumen' && pendingDocs > 0) badge = pendingDocs;
              if (item.id === 'pinjaman' && pendingLoans > 0) badge = pendingLoans;

              return (
                <button
                  key={item.id}
                  type="button"
                  className={`nav-item ${isActive ? 'active' : ''}`}
                  onClick={() => setActivePage(item.id)}
                >
                  <Icon size={18} />
                  <span className="nav-label">{item.label}</span>
                  {badge !== null && <span className="nav-badge">{badge}</span>}
                </button>
              );
            })}
          </nav>

          <div
            style={{
              marginTop: 24,
              paddingTop: 16,
              borderTop: '1px solid var(--color-border)',
              display: 'flex',
              flexDirection: 'column',
              gap: 6,
            }}
          >
            <div
              className="nav-label"
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                padding: '7px 12px',
                borderRadius: 10,
                background:
                  dbStatus === 'connected'
                    ? 'var(--color-primary-tint)'
                    : dbStatus === 'offline'
                    ? 'var(--color-danger-bg)'
                    : 'var(--color-surface-subtle)',
                color:
                  dbStatus === 'connected'
                    ? 'var(--color-primary-dark)'
                    : dbStatus === 'offline'
                    ? 'var(--color-danger)'
                    : 'var(--color-text-secondary)',
                fontSize: 11.5,
                fontWeight: 600,
              }}
              title="Database XAMPP MariaDB: koperasi_mahasiswa"
            >
              <Database size={14} />
              <span>
                {dbStatus === 'connected'
                  ? 'MySQL: koperasi_mahasiswa'
                  : dbStatus === 'offline'
                  ? 'API Offline (Mode Lokal)'
                  : 'Menghubungkan MySQL...'}
              </span>
            </div>
            <button
              type="button"
              className="nav-item"
              onClick={() => setLogModalOpen(true)}
              style={{ fontSize: 12.5 }}
            >
              <Activity size={16} />
              <span className="nav-label">Aliran Data & Log</span>
              <span className="nav-badge">{state.logs.length}</span>
            </button>
            <button
              type="button"
              className="nav-item"
              onClick={resetDemoData}
              style={{ fontSize: 12.5 }}
            >
              <RotateCcw size={16} />
              <span className="nav-label">Reset Data Demo</span>
            </button>
          </div>
        </div>

        <div className="sidebar-footer">
          <button
            type="button"
            className="user-switcher"
            onClick={() => setRoleModalOpen(true)}
            title="Klik untuk ganti peran stakeholder"
          >
            <div className="avatar-circle">{currentUser.initials}</div>
            <div className="user-info-wrap">
              <div className="user-info-name">{currentUser.nama}</div>
              <div className="user-info-role">{currentUser.role}</div>
            </div>
          </button>
        </div>
      </aside>

      {roleModalOpen && (
        <div className="modal-backdrop" onClick={() => setRoleModalOpen(false)}>
          <div className="modal-box" onClick={(e) => e.stopPropagation()}>
            <div className="card-header">
              <div>
                <h3 className="card-title">Ganti Peran Pengguna (Stakeholder)</h3>
                <p className="card-subtitle">
                  Simulasikan perspektif petugas sesuai struktur kepengurusan koperasi.
                </p>
              </div>
              <button
                type="button"
                className="btn btn-outline btn-icon"
                onClick={() => setRoleModalOpen(false)}
              >
                <X size={16} />
              </button>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {PENGGUNA_LIST.map((u) => {
                const selected = u.id === currentUser.id;
                return (
                  <button
                    key={u.id}
                    type="button"
                    className={`soft-row ${selected ? '' : ''}`}
                    style={{
                      cursor: 'pointer',
                      borderColor: selected ? 'var(--color-primary)' : undefined,
                      background: selected ? 'var(--color-primary-tint)' : undefined,
                      width: '100%',
                    }}
                    onClick={() => {
                      setCurrentUser(u);
                      setRoleModalOpen(false);
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                      <div className={`avatar-circle ${selected ? 'solid' : ''}`}>{u.initials}</div>
                      <div style={{ textAlign: 'left' }}>
                        <div style={{ fontWeight: 600, fontSize: 13.5 }}>{u.nama}</div>
                        <div className="text-muted" style={{ fontSize: 12 }}>
                          {u.role} • @{u.username}
                        </div>
                      </div>
                    </div>
                    {selected && <span className="pill pill-green">Aktif</span>}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {logModalOpen && (
        <div className="modal-backdrop" onClick={() => setLogModalOpen(false)}>
          <div className="modal-box" style={{ maxWidth: 680 }} onClick={(e) => e.stopPropagation()}>
            <div className="card-header">
              <div>
                <h3 className="card-title">Integrasi Aliran Data & Log Aktivitas</h3>
                <p className="card-subtitle">
                  Rekam jejak otomatis antar subsistem (TPS → MIS, TPS → OAS, OAS → KMS, MIS → KMS).
                </p>
              </div>
              <button
                type="button"
                className="btn btn-outline btn-icon"
                onClick={() => setLogModalOpen(false)}
              >
                <X size={16} />
              </button>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {state.logs.map((log) => (
                <div key={log.id} className="soft-row" style={{ alignItems: 'flex-start' }}>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                      <span
                        className={`pill ${
                          log.aliran.includes('KMS')
                            ? 'pill-amber'
                            : log.aliran.includes('OAS')
                            ? 'pill-green'
                            : 'pill-neutral'
                        }`}
                      >
                        {log.aliran}
                      </span>
                      <span className="text-muted" style={{ fontSize: 11.5 }}>
                        {log.waktu} • {log.pengguna}
                      </span>
                    </div>
                    <div style={{ fontSize: 13, fontWeight: 500 }}>{log.aksi}</div>
                    <div className="text-muted" style={{ fontSize: 11.5, marginTop: 2 }}>
                      Entitas ERD: {log.tabel}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </>
  );
};
