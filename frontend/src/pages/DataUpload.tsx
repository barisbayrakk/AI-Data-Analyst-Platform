import React from 'react';
import { FileUploader } from '../components/data/FileUploader';
import { useDatasetStore } from '../store/useDatasetStore';
import { Database, FileText, BarChart, Layers } from 'lucide-react';

export const DataUpload: React.FC = () => {
  const { activeDataset, profileData } = useDatasetStore();

  return (
    <div className="space-y-8 max-w-5xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">Veri Yükle & Profilleme</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
          CSV veya Excel formatındaki veri setinizi sisteme yükleyerek otomatik profilleme başlatın.
        </p>
      </div>

      {/* Upload Kartı */}
      <FileUploader />

      {/* Aktif Veri Seti Detayları */}
      {activeDataset && profileData && (
        <div className="space-y-6 pt-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-slate-800 dark:text-slate-200 flex items-center gap-2">
              <Database className="w-5 h-5 text-blue-400" />
              <span>Yüklü Veri Seti Özeti</span>
            </h2>
            <span className="text-xs text-slate-500 dark:text-slate-400 font-mono">{activeDataset.filename}</span>
          </div>

          {/* Profilleme Kartları */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-800 p-4 rounded-xl">
              <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 mb-2">
                <span className="text-xs font-medium">Satır Sayısı</span>
                <FileText className="w-4 h-4 text-blue-400" />
              </div>
              <p className="text-xl font-bold text-slate-900 dark:text-slate-100">
                {profileData.overview.row_count.toLocaleString()}
              </p>
            </div>

            <div className="bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-800 p-4 rounded-xl">
              <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 mb-2">
                <span className="text-xs font-medium">Sütun Sayısı</span>
                <Layers className="w-4 h-4 text-indigo-400" />
              </div>
              <p className="text-xl font-bold text-slate-900 dark:text-slate-100">
                {profileData.overview.column_count}
              </p>
            </div>

            <div className="bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-800 p-4 rounded-xl">
              <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 mb-2">
                <span className="text-xs font-medium">Eksik Değerler</span>
                <BarChart className="w-4 h-4 text-amber-400" />
              </div>
              <p className="text-xl font-bold text-slate-900 dark:text-slate-100">
                {profileData.overview.total_missing}
              </p>
            </div>

            <div className="bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-800 p-4 rounded-xl">
              <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 mb-2">
                <span className="text-xs font-medium">Yinelenen Satırlar</span>
                <BarChart className="w-4 h-4 text-rose-400" />
              </div>
              <p className="text-xl font-bold text-slate-900 dark:text-slate-100">
                {profileData.overview.duplicate_rows}
              </p>
            </div>
          </div>

          {/* Sütun Veri Tipleri Tablosu */}
          <div className="bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-800 rounded-xl overflow-hidden">
            <div className="p-4 border-b border-slate-300 dark:border-slate-800">
              <h3 className="text-sm font-semibold text-slate-800 dark:text-slate-200">Sütun Tipleri ve Özet</h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-white dark:bg-slate-900/60 text-slate-500 dark:text-slate-400 uppercase tracking-wider border-b border-slate-300 dark:border-slate-800">
                  <tr>
                    <th className="p-3 font-medium">Sütun Adı</th>
                    <th className="p-3 font-medium">Veri Tipi</th>
                    <th className="p-3 font-medium">Eksik Değer</th>
                    <th className="p-3 font-medium">Tekil Değer</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60 text-slate-700 dark:text-slate-300">
                  {profileData.columns.map((col, idx) => (
                    <tr key={idx} className="hover:bg-white dark:bg-slate-900/40">
                      <td className="p-3 font-medium text-slate-800 dark:text-slate-200">{col.column}</td>
                      <td className="p-3">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-semibold uppercase ${
                          col.data_type === 'numeric' 
                            ? 'bg-blue-500/10 text-blue-400 border border-blue-500/20'
                            : col.data_type === 'datetime'
                            ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                            : 'bg-purple-500/10 text-purple-400 border border-purple-500/20'
                        }`}>
                          {col.data_type}
                        </span>
                      </td>
                      <td className="p-3">{col.missing_count} (%{col.missing_rate})</td>
                      <td className="p-3">{col.unique_count}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
