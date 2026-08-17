import React from 'react';
import { Sidebar } from './Sidebar';
import { Topbar } from './Topbar';
import { useDatasetStore } from '../../store/useDatasetStore';

interface MainLayoutProps {
  children: React.ReactNode;
}

export const MainLayout: React.FC<MainLayoutProps> = ({ children }) => {
  const activeDataset = useDatasetStore((state) => state.activeDataset);

  return (
    <div className="flex min-h-screen bg-[#09090b] text-slate-900 dark:text-slate-100 font-sans">
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0">
        <Topbar 
          activeDatasetName={activeDataset?.filename || 'Aktif Veri Seti Yok'} 
          onRefresh={() => window.location.reload()}
        />
        <main className="flex-1 p-6 overflow-y-auto">
          {children}
        </main>
      </div>
    </div>
  );
};
