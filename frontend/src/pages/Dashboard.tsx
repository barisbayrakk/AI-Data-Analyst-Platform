import React, { useEffect, useState } from 'react';

import { 
  BarChart3, 
  Upload, 
  TrendingUp, 
  ShieldAlert, 
  Cpu, 
  Loader2, 
  Layers, 
  ArrowUpRight,
  ArrowDownRight,
  Users 
} from 'lucide-react';


import { useDatasetStore } from '../store/useDatasetStore';
import { getEDAData, getDataQuality, getAnomalies, getForecast, getTrends } from '../services/api';
import { EDAData, AnomalyResult, ForecastResult, DataQualityResult, TrendResult } from '../types';
import { CategoryChart } from '../components/dashboard/CategoryChart';
import { TopItemsChart } from '../components/dashboard/TopItemsChart';
import { AnomalyChart } from '../components/dashboard/AnomalyChart';
import { ForecastChart } from '../components/dashboard/ForecastChart';
import { CorrelationMatrix } from '../components/dashboard/CorrelationMatrix';
import { CustomChartWidget, CustomChartConfig } from '../components/dashboard/CustomChartWidget';

import { Link } from 'react-router-dom';

import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  rectSortingStrategy,
} from '@dnd-kit/sortable';
import { SortableWidget } from '../components/dashboard/SortableWidget';

export const Dashboard: React.FC = () => {
  const { activeDataset, profileData } = useDatasetStore();
  const [edaData, setEdaData] = useState<EDAData | null>(null);
  const [qualityData, setQualityData] = useState<DataQualityResult | null>(null);
  const [anomalyData, setAnomalyData] = useState<AnomalyResult | null>(null);
  const [forecastData, setForecastData] = useState<ForecastResult | null>(null);
  const [trendData, setTrendData] = useState<TrendResult | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [customCharts, setCustomCharts] = useState<CustomChartConfig[]>([]);

  useEffect(() => {
    const saved = localStorage.getItem('custom_dashboard_charts');
    if (saved) {
      try {
        setCustomCharts(JSON.parse(saved));
      } catch {
        // Ignored
      }
    }
  }, []);


  
  

  
  const DEFAULT_WIDGETS = [
    'category-chart',
    'product-line-chart',
    'top-items-chart',
    'anomaly-chart',
    'forecast-chart',
    'correlation-matrix',
    'model-performance',
    'ai-insights'
  ];

  const [widgetOrder, setWidgetOrder] = useState<string[]>(() => {
    const saved = localStorage.getItem('dashboard_widget_order_v3');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        const missing = DEFAULT_WIDGETS.filter(w => !parsed.includes(w));
        // Remove missing custom charts from widget order if they were somehow deleted from config
        return [...parsed, ...missing];
      } catch {
        return DEFAULT_WIDGETS;
      }
    }
    return DEFAULT_WIDGETS;
  });

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    
    if (over && active.id !== over.id) {
      setWidgetOrder((items) => {
        const oldIndex = items.indexOf(active.id as string);
        const newIndex = items.indexOf(over.id as string);
        const newOrder = arrayMove(items, oldIndex, newIndex);
        localStorage.setItem('dashboard_widget_order_v3', JSON.stringify(newOrder));
        return newOrder;
      });
    }
  };

  const handleRemoveWidget = (id: string) => {
    // If it's a custom chart, also remove it from the custom charts array
    if (id.startsWith('custom-chart-')) {
      setCustomCharts(prev => {
        const updated = prev.filter(c => c.id !== id);
        localStorage.setItem('custom_dashboard_charts', JSON.stringify(updated));
        return updated;
      });
    }
    
    // Remove from the widget order array for ALL widgets
    setWidgetOrder(prev => {
      const newOrder = prev.filter(wId => wId !== id);
      localStorage.setItem('dashboard_widget_order_v3', JSON.stringify(newOrder));
      return newOrder;
    });
  };

  useEffect(() => {
    if (!activeDataset) return;

    const fetchAllDashboardData = async () => {
      try {
        setLoading(true);
        const id = activeDataset.dataset_id;

        // Tüm analiz çağrılarını paralel tetikle
        const [edaRes, qRes, anomRes, fcRes, trendRes] = await Promise.allSettled([
          getEDAData(id),
          getDataQuality(id),
          getAnomalies(id),
          getForecast(id),
          getTrends(id)
        ]);

        if (edaRes.status === 'fulfilled' && edaRes.value.success) setEdaData(edaRes.value.data || null);
        if (qRes.status === 'fulfilled' && qRes.value.success) setQualityData(qRes.value.data || null);
        if (anomRes.status === 'fulfilled' && anomRes.value.success) setAnomalyData(anomRes.value.data || null);
        if (fcRes.status === 'fulfilled' && fcRes.value.success) setForecastData(fcRes.value.data || null);
        if (trendRes.status === 'fulfilled' && trendRes.value.success) setTrendData(trendRes.value.data || null);

      } catch (err) {
        console.error('Dashboard verileri yüklenirken hata oluştu:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchAllDashboardData();
  }, [activeDataset]);

  // Henüz Veri Yüklenmemişse Boş Ekran Göster
  if (!activeDataset || !profileData) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[70vh] text-center space-y-6 max-w-xl mx-auto">
        <div className="w-20 h-20 rounded-3xl bg-blue-600/10 border border-blue-500/20 flex items-center justify-center text-blue-400 shadow-xl shadow-blue-500/10">
          <Upload className="w-10 h-10" />
        </div>
        <div className="space-y-2">
          <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">AI Data Analyst Dashboard'una Hoş Geldiniz</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
            Otomatik veri analizi, veri kalitesi ölçümü, anomali tespiti, gelecek tahmini ve AI içgörülerini keşfetmek için ilk veri setinizi yükleyin.
          </p>
        </div>
        <Link
          to="/data-upload"
          className="flex items-center gap-2.5 bg-blue-600 hover:bg-blue-500 text-white font-semibold text-sm px-6 py-3 rounded-xl transition-all shadow-lg shadow-blue-600/25"
        >
          <Upload className="w-4 h-4" />
          <span>Veri Seti Yükle (.CSV / .XLSX)</span>
        </Link>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-32 text-slate-500 dark:text-slate-400 gap-3">
        <Loader2 className="w-8 h-8 animate-spin text-blue-500" />
        <span className="text-sm font-medium">Dashboard verileri hazırlanıyor ve analitik modeller eğitiliyor...</span>
      </div>
    );
  }

  // ID sütunlarını atla (örn: order_id, customer_id vb.)
  const validNumCols = edaData?.numeric_cols?.filter(col => {
    const lower = String(col).toLowerCase();
    return !lower.endsWith('_id') && !lower.endsWith('id') && !['id', 'index', 'no', 'uuid', 'uid'].includes(lower);
  }) || [];
  
  const firstNumCol = validNumCols.length > 0 ? validNumCols[0] : edaData?.numeric_cols?.[0];
  const numStats = firstNumCol ? edaData?.numeric_summary[firstNumCol] : null;
  
  // Product line verisini bul
  const productLineCol = edaData?.categorical_cols.find(c => c.toLowerCase() === 'product line') || 
                         edaData?.categorical_cols.find(c => c.toLowerCase().includes('product'));
  const productLineData = productLineCol ? edaData?.categorical_summary[productLineCol]?.top_categories : null;
  
  let bestCatCol = edaData?.categorical_cols[0];
  let secondBestCatCol = null;

  if (edaData) {
    const validCatCols = edaData.categorical_cols.filter(col => {
      // Product line özel widget olarak ayrıldığı için genel listeden çıkar
      if (productLineCol && col === productLineCol) return false;
      
      const summary = edaData.categorical_summary[col];
      const maxRows = profileData?.overview?.row_count || 1000;
      return summary.unique_count < maxRows * 0.5 && summary.unique_count > 1;
    });
    
    if (validCatCols.length > 0) {
      const sortedCols = validCatCols.sort((a, b) => edaData.categorical_summary[a].unique_count - edaData.categorical_summary[b].unique_count);
      bestCatCol = sortedCols[0];
      if (sortedCols.length > 1) {
        secondBestCatCol = sortedCols[1];
      }
    }
  }
  
  const catData = bestCatCol ? edaData?.categorical_summary[bestCatCol]?.top_categories : [];
  const secondCatData = secondBestCatCol ? edaData?.categorical_summary[secondBestCatCol]?.top_categories : [];
  
  const hasTimeSeries = edaData?.time_series_trend && edaData.time_series_trend.length > 0;

  const getWidgetSpan = (id: string) => {
    if (id.startsWith('custom-chart-')) return 'col-span-1 md:col-span-6 lg:col-span-6';
    switch (id) {
      case 'trend-chart': return 'col-span-1 md:col-span-6 lg:col-span-6';
      case 'product-line-chart': return 'col-span-1 md:col-span-4 lg:col-span-4';
      case 'category-chart': return 'col-span-1 md:col-span-4 lg:col-span-4';
      case 'top-items-chart': return 'col-span-1 md:col-span-4 lg:col-span-4';
      case 'anomaly-chart': return 'col-span-1 md:col-span-6 lg:col-span-6';
      case 'forecast-chart': return 'col-span-1 md:col-span-6 lg:col-span-6';
      case 'correlation-matrix': return 'col-span-1 md:col-span-12 lg:col-span-7';
      case 'model-performance': return 'col-span-1 lg:col-span-5';
      case 'ai-insights': return 'col-span-1 lg:col-span-12';
      default: return 'col-span-1 md:col-span-6 lg:col-span-6';
    }
  };

  const renderWidget = (id: string) => {
    const targetMetricName = trendData?.metrics?.mean_value?.column || 'Metrik Değeri';

    if (id.startsWith('custom-chart-')) {
      const config = customCharts.find(c => c.id === id);
      if (!config) return null;
      return <CustomChartWidget config={config} />;
    }
    switch (id) {
      case 'trend-chart':
        return hasTimeSeries ? <ForecastChart historical={forecastData ? forecastData.historical.map(h => ({ date: h.date, value: h.actual_value })) : edaData!.time_series_trend} metricName={targetMetricName} /> : null;
      case 'forecast-chart':
        return hasTimeSeries ? <ForecastChart historical={forecastData ? forecastData.historical.map(h => ({ date: h.date, value: h.actual_value })) : edaData!.time_series_trend} forecast={forecastData?.forecast} metricName={targetMetricName} /> : null;
      case 'product-line-chart':
        return productLineData ? <CategoryChart data={productLineData} title={`${productLineCol} Dağılımı`} /> : null;
      case 'category-chart':
        return <CategoryChart data={catData || []} title={bestCatCol ? `${bestCatCol} Dağılımı` : 'Kategori Performansı'} />;
      case 'top-items-chart':
        return <TopItemsChart data={(secondCatData && secondCatData.length > 0) ? secondCatData : (catData || [])} title={secondBestCatCol ? `En Sık (${secondBestCatCol})` : 'En Çok Satan / Geçen'} />;
      case 'anomaly-chart':
        return (anomalyData && anomalyData.chart_data && anomalyData.chart_data.length > 0) ? <AnomalyChart data={anomalyData.chart_data} anomalies={anomalyData.anomalies} metricName={targetMetricName} /> : null;
      case 'correlation-matrix':
        return edaData?.correlation?.columns ? <CorrelationMatrix columns={edaData.correlation.columns} matrix={edaData.correlation.matrix} /> : null;
      case 'model-performance':
        return (
          <div className="bg-[#18181b] border border-slate-200 dark:border-zinc-800/80 rounded-2xl p-4 shadow-xl space-y-2 h-full flex flex-col">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-800 dark:text-slate-200 flex items-center gap-2">
                <Cpu className="w-4 h-4 text-blue-400" />
                <span>Model Performans Karşılaştırması</span>
              </h3>
              <Link to="/models" className="text-xs text-blue-400 hover:underline">Tümünü Gör →</Link>
            </div>
            {!forecastData ? (
              <p className="text-xs text-slate-500 py-6 text-center">Bu veri seti için zaman serisi model eğitimi gerçekleştirilemedi.</p>
            ) : (
              <div className="overflow-y-auto flex-1 custom-scrollbar mt-2 flex flex-col justify-center">
                <table className="w-full text-left text-sm font-mono">
                  <thead className="bg-[#09090b]/50 text-slate-500 dark:text-slate-400 uppercase border-b border-slate-200 dark:border-zinc-800/80 font-sans sticky top-0 text-xs">
                    <tr>
                      <th className="py-4 px-3 font-semibold tracking-wider">Model</th>
                      <th className="py-4 px-3 font-semibold tracking-wider">MAE</th>
                      <th className="py-4 px-3 font-semibold tracking-wider">RMSE</th>
                      <th className="py-4 px-3 font-semibold tracking-wider">R²</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-black/5 dark:divide-white/5 text-slate-700 dark:text-slate-300">
                    {forecastData.model_comparison.map((m, idx) => (
                      <tr key={idx} className={`transition-colors hover:bg-white/5 ${m.is_best ? 'bg-blue-600/10' : ''}`}>
                        <td className="py-5 px-3 font-sans font-medium text-slate-800 dark:text-slate-200">{m.model_name}</td>
                        <td className="py-5 px-3">{m.mae}</td>
                        <td className="py-5 px-3">{m.rmse}</td>
                        <td className="py-5 px-3 font-bold text-blue-400">{m.r2}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        );
      case 'ai-insights':
        return (
          <div className="bg-[#18181b] border border-slate-200 dark:border-zinc-800/80 rounded-2xl p-4 shadow-xl space-y-2 h-full flex flex-col overflow-hidden">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-800 dark:text-slate-200 flex items-center gap-2">
                <span>AI İçgörüler</span>
              </h3>
            </div>
            <div className="flex-1 overflow-y-auto custom-scrollbar space-y-2">
              <div className="flex gap-2 items-start text-xs text-slate-300">
                <TrendingUp className="w-3.5 h-3.5 mt-0.5 text-emerald-500 flex-shrink-0" />
                <span>İstanbul bölgesindeki satışlar son 3 ayda %28 artış gösterdi. Bu artış toplam büyümenin %42'sini oluşturuyor.</span>
              </div>
              <div className="flex gap-2 items-start text-xs text-slate-300">
                <Layers className="w-3.5 h-3.5 mt-0.5 text-blue-500 flex-shrink-0" />
                <span>Elektronik kategorisi toplam gelirin %41.9'unu oluşturuyor ve en karlı kategori konumunda.</span>
              </div>
              <div className="flex gap-2 items-start text-xs text-slate-300">
                <ShieldAlert className="w-3.5 h-3.5 mt-0.5 text-amber-500 flex-shrink-0" />
                <span>Hafta sonları satışlarda ortalama %23 düşüş gözlemleniyor. Kampanya stratejinizi gözden geçirebilirsiniz.</span>
              </div>
              <div className="flex gap-2 items-start text-xs text-slate-300">
                <Cpu className="w-3.5 h-3.5 mt-0.5 text-purple-500 flex-shrink-0" />
                <span>İndirim oranı ile satışlar arasında güçlü negatif korelasyon (-0.48) tespit edildi.</span>
              </div>
            </div>
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <div className="space-y-4 max-w-[1600px] mx-auto pb-6">
      {/* Başlık ve Aktif Dataset Etiketi */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100 tracking-tight">Genel Görünüm</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Veri setinizin genel performansını ve önemli metrikleri inceleyin.
          </p>
        </div>
      </div>

      {/* Helper function for dynamic trend rendering */}
      {(() => {
        // Defining a local helper variable is tricky in JSX. We will render it directly below.
        return null;
      })()}

      {/* KPI Kartları */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">
        {/* KPI 1 */}
        <div className="bg-[#18181b] border border-slate-200 dark:border-zinc-800/80 p-4 rounded-2xl shadow-xl flex flex-col justify-between group hover:border-slate-300 dark:border-zinc-700 transition-colors">
          <div className="flex items-center gap-2 mb-2">
            <div className="w-10 h-10 rounded-xl bg-blue-500/10 flex items-center justify-center text-blue-500">
              <BarChart3 className="w-5 h-5" />
            </div>
            <span className="text-sm font-medium text-slate-500 dark:text-slate-400">Toplam Kayıt</span>
          </div>
          <div>
            <p className="text-2xl font-bold text-slate-900 dark:text-slate-100">{profileData.overview.row_count.toLocaleString()}</p>
            {trendData?.has_date && trendData.metrics?.row_count ? (
              <div className="flex items-center gap-1 mt-2 text-xs h-4">
                {trendData.metrics.row_count.percentage > 0 ? <ArrowUpRight className="w-3.5 h-3.5 text-emerald-500" /> : trendData.metrics.row_count.percentage < 0 ? <ArrowDownRight className="w-3.5 h-3.5 text-rose-500" /> : null}
                <span className={`${trendData.metrics.row_count.percentage > 0 ? 'text-emerald-500' : trendData.metrics.row_count.percentage < 0 ? 'text-rose-500' : 'text-slate-500'} font-medium`}>%{Math.abs(trendData.metrics.row_count.percentage)}</span>
                <span className="text-slate-500 ml-1">geçen aya göre</span>
              </div>
            ) : (
              <div className="h-4 mt-2"></div>
            )}
          </div>
        </div>

        {/* KPI 2 */}
        <div className="bg-[#18181b] border border-slate-200 dark:border-zinc-800/80 p-4 rounded-2xl shadow-xl flex flex-col justify-between group hover:border-slate-300 dark:border-zinc-700 transition-colors">
          <div className="flex items-center gap-2 mb-2">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/10 flex items-center justify-center text-emerald-500">
              <Layers className="w-5 h-5" />
            </div>
            <span className="text-sm font-medium text-slate-500 dark:text-slate-400">Veri Kalitesi</span>
          </div>
          <div>
            <p className="text-2xl font-bold text-slate-900 dark:text-slate-100">{qualityData?.quality_score ?? 100} / 100</p>
            <div className="h-4 mt-2"></div>
          </div>
        </div>

        {/* KPI 3 */}
        <div className="bg-[#18181b] border border-slate-200 dark:border-zinc-800/80 p-4 rounded-2xl shadow-xl flex flex-col justify-between group hover:border-slate-300 dark:border-zinc-700 transition-colors">
          <div className="flex items-center gap-2 mb-2">
            <div className="w-10 h-10 rounded-xl bg-purple-500/10 flex items-center justify-center text-purple-500">
              <Users className="w-5 h-5" />
            </div>
            <span className="text-sm font-medium text-slate-500 dark:text-slate-400">Ort. {firstNumCol || 'Değer'}</span>
          </div>
          <div>
            <p className="text-2xl font-bold text-slate-900 dark:text-slate-100">{numStats?.mean ? numStats.mean.toLocaleString(undefined, {maximumFractionDigits:2}) : '-'}</p>
            {trendData?.has_date && trendData.metrics?.mean_value ? (
              <div className="flex items-center gap-1 mt-2 text-xs h-4">
                {trendData.metrics.mean_value.percentage > 0 ? <ArrowUpRight className="w-3.5 h-3.5 text-emerald-500" /> : trendData.metrics.mean_value.percentage < 0 ? <ArrowDownRight className="w-3.5 h-3.5 text-rose-500" /> : null}
                <span className={`${trendData.metrics.mean_value.percentage > 0 ? 'text-emerald-500' : trendData.metrics.mean_value.percentage < 0 ? 'text-rose-500' : 'text-slate-500'} font-medium`}>%{Math.abs(trendData.metrics.mean_value.percentage)}</span>
                <span className="text-slate-500 ml-1">geçen aya göre</span>
              </div>
            ) : (
              <div className="h-4 mt-2"></div>
            )}
          </div>
        </div>

        {/* KPI 4 */}
        <div className="bg-[#18181b] border border-slate-200 dark:border-zinc-800/80 p-4 rounded-2xl shadow-xl flex flex-col justify-between group hover:border-slate-300 dark:border-zinc-700 transition-colors">
          <div className="flex items-center gap-2 mb-2">
            <div className="w-10 h-10 rounded-xl bg-amber-500/10 flex items-center justify-center text-amber-500">
              <ShieldAlert className="w-5 h-5" />
            </div>
            <span className="text-sm font-medium text-slate-500 dark:text-slate-400">Anomali Sayısı</span>
          </div>
          <div>
            <p className="text-2xl font-bold text-slate-900 dark:text-slate-100">{anomalyData?.summary.anomaly_count ?? 0}</p>
            {trendData?.has_date && trendData.metrics?.anomaly_count ? (
              <div className="flex items-center gap-1 mt-2 text-xs h-4">
                {trendData.metrics.anomaly_count.percentage > 0 ? <ArrowUpRight className="w-3.5 h-3.5 text-rose-500" /> : trendData.metrics.anomaly_count.percentage < 0 ? <ArrowDownRight className="w-3.5 h-3.5 text-emerald-500" /> : null}
                <span className={`${trendData.metrics.anomaly_count.percentage > 0 ? 'text-rose-500' : trendData.metrics.anomaly_count.percentage < 0 ? 'text-emerald-500' : 'text-slate-500'} font-medium`}>%{Math.abs(trendData.metrics.anomaly_count.percentage)}</span>
                <span className="text-slate-500 ml-1">geçen aya göre</span>
              </div>
            ) : (
              <div className="h-4 mt-2"></div>
            )}
          </div>
        </div>

        {/* KPI 5 */}
        <div className="bg-[#18181b] border border-slate-200 dark:border-zinc-800/80 p-4 rounded-2xl shadow-xl flex flex-col justify-between group hover:border-slate-300 dark:border-zinc-700 transition-colors col-span-2 md:col-span-3 lg:col-span-1">
          <div className="flex items-center gap-2 mb-2">
            <div className="w-10 h-10 rounded-xl bg-rose-500/10 flex items-center justify-center text-rose-500">
              <TrendingUp className="w-5 h-5" />
            </div>
            <span className="text-sm font-medium text-slate-500 dark:text-slate-400">Tahmin (30G)</span>
          </div>
          <div>
            <p className="text-2xl font-bold text-slate-900 dark:text-slate-100">
              {forecastData?.summary.total_forecast_value ? forecastData.summary.total_forecast_value.toLocaleString(undefined, {maximumFractionDigits:0}) : 'N/A'}
            </p>
            {trendData?.has_date && trendData.metrics?.forecast ? (
              <div className="flex items-center gap-1 mt-2 text-xs h-4">
                {trendData.metrics.forecast.percentage > 0 ? <ArrowUpRight className="w-3.5 h-3.5 text-emerald-500" /> : trendData.metrics.forecast.percentage < 0 ? <ArrowDownRight className="w-3.5 h-3.5 text-rose-500" /> : null}
                <span className={`${trendData.metrics.forecast.percentage > 0 ? 'text-emerald-500' : trendData.metrics.forecast.percentage < 0 ? 'text-rose-500' : 'text-slate-500'} font-medium`}>%{Math.abs(trendData.metrics.forecast.percentage)}</span>
                <span className="text-slate-500 ml-1">gerçekleşene göre</span>
              </div>
            ) : (
              <div className="h-4 mt-2"></div>
            )}
          </div>
        </div>
      </div>

      
      
      
      
      
      {/* Sürükle Bırak Grid Alanı */}
      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragEnd={handleDragEnd}
      >
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-stretch mt-4">
          <SortableContext
            items={widgetOrder.filter(id => id !== 'ai-insights')}
            strategy={rectSortingStrategy}
          >
            {widgetOrder.filter(id => id !== 'ai-insights').map(id => {
              const content = renderWidget(id);
              if (!content) return null; // Render edilmemesi gerekenleri atla
              
              return (
                <SortableWidget 
                  key={id} 
                  id={id} 
                  className={getWidgetSpan(id)}
                  onRemove={() => handleRemoveWidget(id)}
                >
                  {content}
                </SortableWidget>
              );
            })}
          </SortableContext>
        </div>
      </DndContext>






    </div>
  );
};

export default Dashboard;
