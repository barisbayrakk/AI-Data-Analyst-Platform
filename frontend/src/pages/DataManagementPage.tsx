import React, { useEffect, useState } from 'react';
import { Database, Trash2, PlayCircle, Loader2 } from 'lucide-react';
import { listDatasets, deleteDataset, getDatasetProfile } from '../services/api';
import { DatasetSummary } from '../types';
import { useDatasetStore } from '../store/useDatasetStore';
import { useNavigate } from 'react-router-dom';

export const DataManagementPage: React.FC = () => {
  const { activeDataset, setActiveDataset, setProfileData } = useDatasetStore();
  const navigate = useNavigate();

  const [datasets, setDatasets] = useState<DatasetSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  const fetchDatasets = async () => {
    setLoading(true);
    try {
      const response = await listDatasets();
      if (response.success && response.data) {
        setDatasets(response.data);
      }
    } catch (error) {
      console.error('Veri setleri alınamadı:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDatasets();
  }, [activeDataset]);

  const handleDelete = async (datasetId: string) => {
    if (!window.confirm('Bu veri setini silmek istediğinize emin misiniz?')) return;
    
    setActionLoading(datasetId);
    try {
      const response = await deleteDataset(datasetId);
      if (response.success) {
        setDatasets(datasets.filter(d => d.dataset_id !== datasetId));
        // Eğer silinen dataset aktif olansa, aktifliği kaldır (isteğe bağlı)
      }
    } catch (error) {
      console.error('Veri seti silinemedi:', error);
      alert('Silme işlemi başarısız oldu.');
    } finally {
      setActionLoading(null);
    }
  };

  const handleActivate = async (dataset: DatasetSummary) => {
    setActionLoading(`activate-${dataset.dataset_id}`);
    try {
      const response = await getDatasetProfile(dataset.dataset_id);
      if (response.success && response.data) {
        setActiveDataset(response.data.metadata);
        setProfileData(response.data.profile);
        navigate('/'); // Dashboard'a yönlendir
      }
    } catch (error) {
      console.error('Veri seti aktifleştirilemedi:', error);
      alert('Veri seti profili yüklenemedi. Lütfen tekrar deneyin.');
    } finally {
      setActionLoading(null);
    }
  };

  return (
    <div className="space-y-8 max-w-5xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">Veri Yönetimi</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
          Sisteme yüklediğiniz geçmiş veri setlerini görüntüleyin, aktifleştirin veya silin.
        </p>
      </div>

      <div className="pt-4">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold text-slate-800 dark:text-slate-200 flex items-center gap-2">
            <Database className="w-5 h-5 text-indigo-400" />
            <span>Kayıtlı Veri Setleri</span>
          </h2>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-800 rounded-xl overflow-hidden">
          {loading ? (
            <div className="p-8 flex justify-center text-slate-500 dark:text-slate-400">
              <Loader2 className="w-6 h-6 animate-spin" />
            </div>
          ) : datasets.length === 0 ? (
            <div className="p-8 text-center text-slate-500 dark:text-slate-400">
              Henüz yüklenmiş bir veri seti bulunmuyor.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm text-slate-700 dark:text-slate-300">
                <thead className="bg-slate-800/80 text-slate-500 dark:text-slate-400 uppercase text-xs border-b border-slate-300 dark:border-slate-800">
                  <tr>
                    <th className="px-4 py-3 font-medium">Dosya Adı</th>
                    <th className="px-4 py-3 font-medium">Satır x Sütun</th>
                    <th className="px-4 py-3 font-medium text-right">İşlemler</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/50">
                  {datasets.map((dataset) => (
                    <tr key={dataset.dataset_id} className="hover:bg-slate-800/30 transition-colors">
                      <td className="px-4 py-3 font-medium text-slate-800 dark:text-slate-200">
                        {dataset.filename}
                      </td>
                      <td className="px-4 py-3">
                        <span className="px-2 py-1 bg-slate-800 rounded text-xs font-mono">
                          {dataset.row_count.toLocaleString()} x {dataset.column_count}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="flex justify-end gap-2">
                          <button
                            onClick={() => handleActivate(dataset)}
                            disabled={actionLoading !== null || activeDataset?.dataset_id === dataset.dataset_id}
                            className={`px-3 py-1.5 flex items-center gap-1.5 text-xs font-medium rounded-lg transition-colors ${
                              activeDataset?.dataset_id === dataset.dataset_id 
                                ? 'bg-emerald-500/10 text-emerald-400 cursor-default'
                                : 'bg-blue-500/10 text-blue-400 hover:bg-blue-500/20'
                            }`}
                          >
                            {actionLoading === `activate-${dataset.dataset_id}` ? (
                              <Loader2 className="w-4 h-4 animate-spin" />
                            ) : (
                              <PlayCircle className="w-4 h-4" />
                            )}
                            {activeDataset?.dataset_id === dataset.dataset_id ? 'Aktif' : 'Aktif Et'}
                          </button>
                          <button
                            onClick={() => handleDelete(dataset.dataset_id)}
                            disabled={actionLoading !== null}
                            className="px-3 py-1.5 flex items-center gap-1.5 text-xs font-medium bg-red-500/10 text-red-400 hover:bg-red-500/20 rounded-lg transition-colors"
                          >
                            {actionLoading === dataset.dataset_id ? (
                              <Loader2 className="w-4 h-4 animate-spin" />
                            ) : (
                              <Trash2 className="w-4 h-4" />
                            )}
                            Sil
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
