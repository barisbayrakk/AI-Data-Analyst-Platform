import React from 'react';
import { NavLink } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Upload, 
  Settings, 
  HelpCircle,
  Search,
  PieChart,
  FileText,
  Database
} from 'lucide-react';
import { useDatasetStore } from '../../store/useDatasetStore';

interface NavItem {
  name: string;
  path: string;
  icon: React.ElementType;
}

interface NavSection {
  title: string;
  items: NavItem[];
}

const navSections: NavSection[] = [
  {
    title: 'ANALİZ VE ÖZET',
    items: [
      { name: 'Genel Görünüm', path: '/', icon: LayoutDashboard },
      { name: 'Veri Gezgini', path: '/explorer', icon: Search },
      { name: 'Özel Grafikler', path: '/custom-charts', icon: PieChart },
      { name: 'Raporlar & Çıktılar', path: '/reports', icon: FileText },
    ]
  },
  {
    title: 'VERİ YÖNETİMİ',
    items: [
      { name: 'Veri Yükle', path: '/data-upload', icon: Upload },
      { name: 'Veri Yönetimi', path: '/data-management', icon: Database },
    ]
  }
];

export const Sidebar: React.FC = () => {
  const { activeDataset, profileData } = useDatasetStore();

  return (
    <aside className="w-64 bg-white dark:bg-zinc-950 border-r border-slate-200 dark:border-zinc-800/80 flex flex-col h-screen sticky top-0 select-none">
      {/* Logo ve Başlık */}
      <div className="p-4 border-b border-slate-200 dark:border-zinc-800/80 flex items-center gap-3">
        <div className="w-11 h-11 rounded-lg shrink-0 flex items-center justify-center overflow-hidden">
          <img src="/logo.png" alt="Logo" className="w-full h-full object-contain" />
        </div>
        <div>
          <h1 className="font-bold text-slate-900 dark:text-slate-100 text-base tracking-wide leading-none">AI DATA ANALYST</h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Veri Analiz Platformu</p>
        </div>
      </div>

      {/* Navigasyon Linkleri */}
      <div className="flex-1 overflow-y-auto px-3 py-3 space-y-4 [&::-webkit-scrollbar]:hidden">
        {navSections.map((section, idx) => (
          <div key={idx}>
            <h2 className="px-3 text-[11px] font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">
              {section.title}
            </h2>
            <div className="space-y-1">
              {section.items.map((item) => (
                <NavLink
                  key={item.path}
                  to={item.path}
                  className={({ isActive }) =>
                    `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 ${
                      isActive
                        ? 'bg-blue-600/15 text-blue-400 border border-blue-500/30 shadow-sm'
                        : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:bg-zinc-900/60'
                    }`
                  }
                >
                  <item.icon className="w-4 h-4" />
                  <span>{item.name}</span>
                </NavLink>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* Aktif Çalışma Alanı */}
      <div className="px-3 pb-3 space-y-3">
        {/* Aktif Veri Seti Özeti */}
        {activeDataset ? (
          <div className="bg-[#18181b] border border-zinc-800/80 rounded-xl p-3 shadow-inner">
            <div className="flex items-center gap-2 mb-1.5">
              <Database className="w-3.5 h-3.5 text-blue-400" />
              <span className="text-[10px] font-semibold text-slate-400 tracking-wider">AKTİF VERİ SETİ</span>
            </div>
            <p className="text-xs font-medium text-slate-200 truncate" title={activeDataset.filename}>
              {activeDataset.filename}
            </p>
            {profileData && (
              <div className="flex items-center justify-between mt-2 pt-2 border-t border-zinc-800/50 text-[10px] text-slate-500 font-medium">
                <span>{profileData.overview.row_count.toLocaleString()} Satır</span>
                <span>{profileData.overview.column_count} Sütun</span>
              </div>
            )}
          </div>
        ) : (
          <div className="bg-[#18181b] border border-zinc-800/80 rounded-xl p-3 text-center text-[11px] text-slate-500 border-dashed">
            Aktif veri seti yok
          </div>
        )}
      </div>

      {/* Alt Menüler (Ayarlar & Yardım) */}
      <div className="px-3 py-3 border-t border-slate-200 dark:border-zinc-800/80 space-y-1">
        <NavLink
          to="/settings"
          className={({ isActive }) =>
            `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 ${
              isActive
                ? 'bg-blue-600/15 text-blue-400 border border-blue-500/30'
                : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:bg-zinc-900/60'
            }`
          }
        >
          <Settings className="w-4 h-4" />
          <span>Ayarlar</span>
        </NavLink>
        <NavLink
          to="/help"
          className={({ isActive }) =>
            `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 ${
              isActive
                ? 'bg-blue-600/15 text-blue-400 border border-blue-500/30'
                : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:bg-zinc-900/60'
            }`
          }
        >
          <HelpCircle className="w-4 h-4" />
          <span>Yardım</span>
        </NavLink>
      </div>

      {/* Sistem Durumu */}
      <div className="p-4 border-t border-slate-200 dark:border-zinc-800/80 bg-slate-100 dark:bg-zinc-900/40">
        <div className="flex items-center gap-2.5">
          <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse"></div>
          <div>
            <p className="text-xs font-medium text-slate-700 dark:text-slate-300">Sistem Durumu</p>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">API Bağlantısı Aktif</p>
          </div>
        </div>
      </div>
    </aside>
  );
};
