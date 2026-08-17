import React from 'react';
import { Database, RefreshCw, Upload } from 'lucide-react';
import { Link } from 'react-router-dom';

interface TopbarProps {
  activeDatasetName?: string;
  onRefresh?: () => void;
}

export const Topbar: React.FC<TopbarProps> = ({ 
  activeDatasetName = 'Aktif Veri Seti Yok', 
  onRefresh 
}) => {
  return (
    <header className="h-16 border-b border-slate-200 dark:border-zinc-800/80 bg-white dark:bg-zinc-950/80 backdrop-blur px-6 flex items-center justify-between sticky top-0 z-10">
      <div>
        <h2 className="text-sm font-medium text-slate-500 dark:text-slate-400">Veri Analiz Dashboard</h2>
      </div>

      <div className="flex items-center gap-3">
        {/* Aktif Veri Seti Rozeti */}
        <div className="flex items-center gap-2 bg-slate-100 dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800/80 px-3 py-1.5 rounded-lg text-xs font-medium text-slate-700 dark:text-slate-300">
          <Database className="w-3.5 h-3.5 text-blue-400" />
          <span>{activeDatasetName}</span>
        </div>

        {/* Yenile Butonu */}
        {onRefresh && (
          <button 
            onClick={onRefresh}
            className="p-2 text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:bg-zinc-900 rounded-lg border border-slate-200 dark:border-zinc-800/80 transition-colors"
            title="Verileri Yenile"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        )}

        {/* Yeni Veri Yükle Butonu */}
        <Link 
          to="/data-upload"
          className="flex items-center gap-2 bg-blue-600/15 hover:bg-blue-600/25 text-blue-400 border border-blue-500/30 px-3.5 py-1.5 rounded-lg text-xs font-medium transition-colors"
        >
          <Upload className="w-3.5 h-3.5" />
          <span>Yeni Veri Yükle</span>
        </Link>
      </div>
    </header>
  );
};
