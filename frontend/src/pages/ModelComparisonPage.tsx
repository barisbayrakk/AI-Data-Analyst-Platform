import React, { useEffect, useState } from 'react';
import { useDatasetStore } from '../store/useDatasetStore';
import { getModelComparison } from '../services/api';
import { Cpu, Target, Award, Loader2, Database, AlertCircle } from 'lucide-react';
import { Link } from 'react-router-dom';
import { FeatureImportanceChart } from '../components/dashboard/FeatureImportanceChart';
import { ModelMetric, FeatureImportanceItem } from '../types';

export const ModelComparisonPage: React.FC = () => {
  const { activeDataset } = useDatasetStore();
  const [modelData, setModelData] = useState<{
    model_comparison: ModelMetric[];
    feature_importance: FeatureImportanceItem[];
    best_model: string;
  } | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!activeDataset) return;

    const fetchModels = async () => {
      try {
        setLoading(true);
        const res = await getModelComparison(activeDataset.dataset_id);
        if (res.success && res.data) {
          setModelData(res.data);
          setErrorMsg(null);
        } else {
          setErrorMsg(res.message || 'Model karşılaştırma verisi alınamadı.');
        }
      // eslint-disable-next-line @typescript-eslint/no-unused-vars, @typescript-eslint/no-explicit-any
      } catch (err: any) {
        setErrorMsg('Zaman serisi tahmini için uygun veri bulunamadı veya model eğitimi sırasında hata oluştu.');
      } finally {
        setLoading(false);
      }
    };

    fetchModels();
  }, [activeDataset]);

  if (!activeDataset) {
    return (
      <div className="bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-800 rounded-xl p-10 text-center max-w-xl mx-auto my-12 space-y-4">
        <Database className="w-12 h-12 text-slate-600 mx-auto" />
        <h2 className="text-lg font-bold text-slate-800 dark:text-slate-200">Aktif Veri Seti Bulunamadı</h2>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Model karşılaştırmalarını görüntüleyebilmek için lütfen bir veri seti yükleyin.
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

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
          <Cpu className="w-6 h-6 text-blue-400" />
          Model Performans Karşılaştırması & Feature Importance
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
          Farklı makine öğrenmesi algoritmalarının metriklerini inceleyin ve en yüksek performans gösteren modeli görün.
        </p>
      </div>

      {loading ? (
        <div className="flex flex-col items-center justify-center py-24 text-slate-500 dark:text-slate-400 gap-3">
          <Loader2 className="w-8 h-8 animate-spin text-blue-500" />
          <span className="text-sm">Makine öğrenmesi modelleri eğitiliyor ve değerlendiriliyor...</span>
        </div>
      ) : errorMsg ? (
        <div className="bg-amber-500/10 border border-amber-500/20 text-amber-300 p-6 rounded-xl flex items-center gap-3">
          <AlertCircle className="w-6 h-6 text-amber-400 shrink-0" />
          <p className="text-sm">{errorMsg}</p>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Best Model Hero Card */}
          {modelData?.best_model && (
            <div className="bg-blue-600/10 border border-blue-500/30 rounded-2xl p-6 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-blue-500/20 flex items-center justify-center text-blue-400 shrink-0">
                  <Award className="w-6 h-6" />
                </div>
                <div>
                  <span className="text-xs text-blue-400 font-semibold uppercase tracking-wider">En Başarılı Model</span>
                  <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100 mt-0.5">{modelData.best_model}</h2>
                </div>
              </div>
              <div className="text-right">
                <span className="text-xs text-slate-500 dark:text-slate-400">Belirleme Metriği (R² Score)</span>
                <p className="text-2xl font-bold text-emerald-400">
                  {modelData.model_comparison.find(m => m.model_name === modelData.best_model)?.r2 ?? '-'}
                </p>
              </div>
            </div>
          )}

          {/* Model Metrics Table */}
          <div className="bg-[#18181b] border border-slate-200 dark:border-zinc-800/80 rounded-2xl p-6 shadow-xl space-y-4">
            <h3 className="text-base font-bold text-slate-800 dark:text-slate-200 flex items-center gap-2">
              <Target className="w-5 h-5 text-indigo-400" />
              <span>Model Karşılaştırma Tablosu</span>
            </h3>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-[#09090b]/60 text-slate-500 dark:text-slate-400 uppercase text-xs border-b border-slate-200 dark:border-zinc-800/80">
                  <tr>
                    <th className="p-3 font-semibold">Model Adı</th>
                    <th className="p-3 font-semibold">MAE (Mean Absolute Error)</th>
                    <th className="p-3 font-semibold">RMSE (Root Mean Squared Error)</th>
                    <th className="p-3 font-semibold">R² (R-Squared)</th>
                    <th className="p-3 font-semibold text-right">Durum</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-black/5 dark:divide-white/5 text-slate-700 dark:text-slate-300 font-mono">
                  {modelData?.model_comparison.map((m, idx) => (
                    <tr key={idx} className={m.is_best ? 'bg-blue-600/10' : 'hover:bg-slate-100 dark:bg-zinc-900/50'}>
                      <td className="p-3 font-sans font-medium text-slate-900 dark:text-slate-100">{m.model_name}</td>
                      <td className="p-3">{m.mae}</td>
                      <td className="p-3">{m.rmse}</td>
                      <td className="p-3 font-bold text-blue-400">{m.r2}</td>
                      <td className="p-3 text-right">
                        {m.is_best ? (
                          <span className="px-2.5 py-1 rounded-full text-xs font-sans font-bold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                            En İyi Seçildi
                          </span>
                        ) : (
                          <span className="px-2.5 py-1 rounded-full text-xs font-sans text-slate-500 bg-zinc-800/50">
                            Alternatif
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Feature Importance Chart */}
          {modelData?.feature_importance && modelData.feature_importance.length > 0 && (
            <div className="min-h-[350px]">
              <FeatureImportanceChart data={modelData.feature_importance} />
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default ModelComparisonPage;
