import React from 'react';
import { CheckCircle2 } from 'lucide-react';
import { Sidebar } from './components/Sidebar';
import { KoperasiProvider, useKoperasi } from './context/KoperasiContext';
import { AnggotaPage } from './pages/AnggotaPage';
import { DashboardPage } from './pages/DashboardPage';
import { DokumenPage } from './pages/DokumenPage';
import { LaporanPage } from './pages/LaporanPage';
import { PengetahuanPage } from './pages/PengetahuanPage';
import { PenjualanPage } from './pages/PenjualanPage';
import { PinjamanPage } from './pages/PinjamanPage';
import { SimpananPage } from './pages/SimpananPage';
import { StokPage } from './pages/StokPage';

const AppContent: React.FC = () => {
  const { activePage, toast } = useKoperasi();

  const renderPage = () => {
    switch (activePage) {
      case 'dashboard':
        return <DashboardPage />;
      case 'penjualan':
        return <PenjualanPage />;
      case 'stok':
        return <StokPage />;
      case 'anggota':
        return <AnggotaPage />;
      case 'simpanan':
        return <SimpananPage />;
      case 'pinjaman':
        return <PinjamanPage />;
      case 'dokumen':
        return <DokumenPage />;
      case 'pengetahuan':
        return <PengetahuanPage />;
      case 'laporan':
        return <LaporanPage />;
      default:
        return <DashboardPage />;
    }
  };

  return (
    <div className="app-shell">
      <Sidebar />
      {renderPage()}
      {toast && (
        <div className="toast-banner" role="status" aria-live="polite">
          <CheckCircle2 size={18} color="#4ade80" style={{ flexShrink: 0 }} />
          <span>{toast}</span>
        </div>
      )}
    </div>
  );
};

export function App() {
  return (
    <KoperasiProvider>
      <AppContent />
    </KoperasiProvider>
  );
}

export default App;
