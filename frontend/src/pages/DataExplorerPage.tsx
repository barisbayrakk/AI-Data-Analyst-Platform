import React, { useEffect, useState } from 'react';
import { useDatasetStore } from '../store/useDatasetStore';
import { getExplorerData, getExplorerDownloadUrl } from '../services/api';
import { Database, Download, Loader2, Search, ChevronLeft, ChevronRight, AlertTriangle, ArrowUp, ArrowDown } from 'lucide-react';
import { Link } from 'react-router-dom';

interface Pagination {
  total_rows: number;
  total_pages: number;
  current_page: number;
  limit: number;
}

export const DataExplorerPage: React.FC = () => {
  const activeDataset = useDatasetStore((state) => state.activeDataset);
  const [columns, setColumns] = useState<string[]>([]);
  const [rows, setRows] = useState<Record<string, unknown>[]>([]);
  const [pagination, setPagination] = useState<Pagination | null>(null);
  
  const [loading, setLoading] = useState<boolean>(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [page, setPage] = useState<number>(1);
  const limit = 50; // Sayfa başına 50 satır
  
  const [sortBy, setSortBy] = useState<string | null>(null);
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('asc');

  useEffect(() => {
    if (!activeDataset) return;
    
    const fetchData = async () => {
      try {
        setLoading(true);
        const res = await getExplorerData(activeDataset.dataset_id, page, limit, sortBy, sortDir);
        if (res.success && res.data) {
          setColumns(res.data.columns);
          setRows(res.data.rows);
          setPagination(res.data.pagination);
          setErrorMsg(null);
        } else {
          setErrorMsg('Veriler yüklenemedi.');
        }
      } catch {
        setErrorMsg('Veri servisine bağlanırken hata oluştu.');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [activeDataset, page, sortBy, sortDir]);

  const handleSort = (col: string) => {
    if (sortBy === col) {
      if (sortDir === 'asc') setSortDir('desc');
      else {
        setSortBy(null);
        setSortDir('asc');
      }
    } else {
      setSortBy(col);
      setSortDir('asc');
    }
    setPage(1);
  };

  if (!activeDataset) {
    return (
      <div className="bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-800 rounded-xl p-10 text-center max-w-xl mx-auto my-12 space-y-4">
        <Database className="w-12 h-12 text-slate-600 mx-auto" />
        <h2 className="text-lg font-bold text-slate-800 dark:text-slate-200">Aktif Veri Seti Bulunamadı</h2>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Tabloyu görüntüleyebilmek için lütfen bir veri seti yükleyin.
        </p>
        <Link
          to="/data-upload"
          className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold px-4 py-2 rounded-lg transition-colors"
        >
          Veri Yükle Sayfasına Git
        </Link>
      </div>
    );
  }

  const handleDownload = () => {
    if (!activeDataset) return;
    // CSV dosyasını indirmek için a tag hack
    const url = getExplorerDownloadUrl(activeDataset.dataset_id);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `clean_${activeDataset.filename || 'dataset.csv'}`);
    document.body.appendChild(link);
    link.click();
    link.parentNode?.removeChild(link);
  };

  return (
    <div className="space-y-6 h-[calc(100vh-8rem)] flex flex-col">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
            <Search className="w-6 h-6 text-indigo-400" />
            Veri Gezgini
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            {activeDataset.filename} dosyanızın ham (işlenmiş) halini sayfa sayfa inceleyin.
          </p>
        </div>
        <button
          onClick={handleDownload}
          className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-semibold rounded-lg flex items-center gap-2 transition-colors shadow-lg shadow-emerald-900/20"
        >
          <Download className="w-4 h-4" />
          Temizlenmiş CSV İndir
        </button>
      </div>

      {errorMsg ? (
        <div className="bg-red-500/10 border border-red-500/20 text-red-400 p-4 rounded-xl flex items-center gap-3">
          <AlertTriangle className="w-5 h-5" />
          <p className="text-sm">{errorMsg}</p>
        </div>
      ) : (
        <div className="flex-1 bg-white dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700/50 rounded-xl overflow-hidden flex flex-col">
          {/* Table Container */}
          <div className="flex-1 overflow-auto">
            {loading ? (
              <div className="h-full flex flex-col items-center justify-center text-slate-500 dark:text-slate-400 gap-3">
                <Loader2 className="w-8 h-8 animate-spin text-indigo-500" />
                <span>Veriler yükleniyor...</span>
              </div>
            ) : (
              <table className="w-full text-left border-collapse min-w-max">
                <thead className="bg-slate-800 sticky top-0 z-10 shadow">
                  <tr>
                    <th className="p-3 text-xs font-semibold text-slate-700 dark:text-slate-300 border-b border-slate-200 dark:border-slate-700 w-12 text-center">#</th>
                    {columns.map((col) => (
                      <th 
                        key={col} 
                        onClick={() => handleSort(col)}
                        className="p-3 text-xs font-semibold text-slate-700 dark:text-slate-300 border-b border-slate-200 dark:border-slate-700 whitespace-nowrap cursor-pointer hover:bg-slate-700/50 transition-colors select-none"
                      >
                        <div className="flex items-center gap-1">
                          {col}
                          {sortBy === col && (
                            sortDir === 'asc' ? <ArrowUp className="w-3 h-3 text-indigo-400" /> : <ArrowDown className="w-3 h-3 text-indigo-400" />
                          )}
                        </div>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {rows.map((row, rIndex) => (
                    <tr key={rIndex} className="hover:bg-slate-800/50 border-b border-slate-300 dark:border-slate-800/50 transition-colors">
                      <td className="p-3 text-xs text-slate-500 text-center font-mono bg-white dark:bg-slate-900/30 border-r border-slate-300 dark:border-slate-800/50">
                        {rIndex + 1 + (page - 1) * limit}
                      </td>
                      {columns.map((col) => {
                        const val = row[col];
                        let displayVal = val;
                        if (val === null || val === undefined) displayVal = <span className="text-slate-600 italic">null</span>;
                        else if (typeof val === 'boolean') displayVal = val ? 'True' : 'False';
                        else if (typeof val === 'object') displayVal = JSON.stringify(val);
                        
                        return (
                          <td key={col} className="p-3 text-xs text-slate-700 dark:text-slate-300 whitespace-nowrap truncate max-w-50" title={String(val)}>
                            {displayVal as React.ReactNode}
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
          
          {/* Pagination Controls */}
          {pagination && !loading && (
            <div className="bg-slate-800/80 border-t border-slate-200 dark:border-slate-700/50 p-4 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="text-xs text-slate-500 dark:text-slate-400">
                Toplam <strong className="text-slate-800 dark:text-slate-200 font-mono mx-1">{pagination.total_rows.toLocaleString()}</strong> satır ({pagination.total_pages} sayfa)
              </div>
              
              <div className="flex items-center gap-2">
                <button
                  disabled={page <= 1}
                  onClick={() => setPage(p => p - 1)}
                  className="p-1.5 rounded-md bg-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-600 hover:text-white disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <div className="text-sm font-medium text-slate-700 dark:text-slate-300 bg-white dark:bg-slate-900 px-4 py-1.5 rounded-md border border-slate-200 dark:border-slate-700">
                  Sayfa {page} / {pagination.total_pages}
                </div>
                <button
                  disabled={page >= pagination.total_pages}
                  onClick={() => setPage(p => p + 1)}
                  className="p-1.5 rounded-md bg-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-600 hover:text-white disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
