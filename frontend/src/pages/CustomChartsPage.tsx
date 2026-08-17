import React, { useState, useRef } from 'react';
import { useDatasetStore } from '../store/useDatasetStore';
import { ColumnDetail } from '../types';
import { BarChart2, PieChart as PieChartIcon, Activity, TrendingUp, AlertCircle, Play, Download, Mountain } from 'lucide-react';
import { Link } from 'react-router-dom';
import { getCustomChartData } from '../services/api';
import {
  BarChart, Bar,
  LineChart, Line,
  ScatterChart, Scatter,
  PieChart, Pie, Cell,
  AreaChart, Area,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer
} from 'recharts';
import html2canvas from 'html2canvas';

type ChartType = 'bar' | 'line' | 'area' | 'scatter' | 'pie';

export const CustomChartsPage: React.FC = () => {
  const { activeDataset, profileData } = useDatasetStore();
  
  const [chartType, setChartType] = useState<ChartType>('bar');
  const [xAxis, setXAxis] = useState<string>('');
  const [yAxis, setYAxis] = useState<string>('');
  const [aggregation, setAggregation] = useState<string>('sum');

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [chartData, setChartData] = useState<any[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const chartRef = useRef<HTMLDivElement>(null);

  const columns: ColumnDetail[] = profileData?.columns || [];
  
  // Premium renk paleti (Red/Crimson/Blue theme)
  const COLORS = ['#ef4444', '#3b82f6', '#f59e0b', '#10b981', '#8b5cf6', '#ec4899'];

  if (!activeDataset) {
    return (
      <div className="bg-slate-50 dark:bg-[#18181b] border border-slate-300 dark:border-zinc-800/80 rounded-2xl p-12 text-center max-w-xl mx-auto my-12 space-y-5 shadow-2xl">
        <div className="w-20 h-20 bg-red-500/10 flex items-center justify-center rounded-3xl mx-auto shadow-inner shadow-red-500/20">
          <BarChart2 className="w-10 h-10 text-red-500" />
        </div>
        <h2 className="text-xl font-bold text-slate-800 dark:text-slate-100">Aktif Veri Seti Bulunamadı</h2>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Özel grafikler oluşturmak ve veri görselleştirmelerini keşfetmek için lütfen önce bir veri seti yükleyin veya seçin.
        </p>
        <Link
          to="/data-upload"
          className="inline-flex items-center gap-2 bg-red-600 hover:bg-red-500 text-white text-sm font-semibold px-6 py-3 rounded-xl transition-all shadow-lg shadow-red-600/30"
        >
          Veri Yükle Sayfasına Git
        </Link>
      </div>
    );
  }

  const numericColumns = columns.filter(c => c.data_type === 'numeric').map(c => c.column);
  const allColumns = columns.map(c => c.column);

  const handleDrawChart = async () => {
    if (!xAxis || !activeDataset) return;
    if (aggregation !== 'count' && !yAxis) return;
    
    setLoading(true);
    setError(null);
    try {
      const res = await getCustomChartData(activeDataset.dataset_id, {
        x_axis: xAxis,
        y_axis: yAxis,
        chart_type: chartType === 'area' ? 'line' : chartType, // API might only expect line for area, but we render area
        aggregation: aggregation
      });
      if (res.success && res.data) {
        setChartData(res.data);
      } else {
        setError(res.message || 'Veri çekilemedi.');
      }
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (err: any) {
      setError(err.response?.data?.detail || err.message || 'Grafik çizilirken hata oluştu.');
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadImage = async () => {
    if (!chartRef.current) return;
    try {
      const canvas = await html2canvas(chartRef.current, { backgroundColor: '#18181b', scale: 2 });
      const imgData = canvas.toDataURL('image/png');
      const a = document.createElement('a');
      a.href = imgData;
      a.download = `ozel_grafik_${chartType}_${xAxis}_${yAxis}.png`;
      a.click();
    } catch (err) {
      console.error("İndirme hatası:", err);
    }
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-10">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-red-500/20 flex items-center justify-center text-red-500">
            <PieChartIcon className="w-5 h-5" />
          </div>
          Özel Grafik Oluşturucu
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-2">
          Kendi metriklerinizi seçerek özelleştirilmiş, yüksek çözünürlüklü veri görselleştirmeleri hazırlayın.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Sol Panel: Kontroller */}
        <div className="lg:col-span-1 bg-white dark:bg-[#18181b] border border-slate-200 dark:border-zinc-800/80 rounded-2xl p-4 flex flex-col h-[520px] sticky top-6 shadow-xl overflow-hidden space-y-3">
          <h3 className="text-sm font-bold text-slate-800 dark:text-slate-200 border-b border-slate-300 dark:border-zinc-800 pb-2 flex items-center justify-between">
            Grafik Ayarları
          </h3>
          
          <div className="space-y-3">
            <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Grafik Türü</label>
            <div className="grid grid-cols-2 gap-1.5">
              <button 
                onClick={() => setChartType('bar')}
                className={`flex flex-col items-center justify-center gap-1 py-1.5 px-2 rounded-xl border text-[10px] font-medium transition-all ${chartType === 'bar' ? 'bg-red-500/10 border-red-500/50 text-red-400 shadow-inner shadow-red-500/10 scale-95' : 'bg-[#09090b]/50 border-zinc-800 text-slate-400 hover:border-zinc-700 hover:bg-[#09090b]'}`}
              >
                <BarChart2 className="w-4 h-4" /> Bar
              </button>
              <button 
                onClick={() => setChartType('line')}
                className={`flex flex-col items-center justify-center gap-1 py-1.5 px-2 rounded-xl border text-[10px] font-medium transition-all ${chartType === 'line' ? 'bg-red-500/10 border-red-500/50 text-red-400 shadow-inner shadow-red-500/10 scale-95' : 'bg-[#09090b]/50 border-zinc-800 text-slate-400 hover:border-zinc-700 hover:bg-[#09090b]'}`}
              >
                <TrendingUp className="w-4 h-4" /> Çizgi
              </button>
              <button 
                onClick={() => setChartType('area')}
                className={`flex flex-col items-center justify-center gap-1 py-1.5 px-2 rounded-xl border text-[10px] font-medium transition-all ${chartType === 'area' ? 'bg-red-500/10 border-red-500/50 text-red-400 shadow-inner shadow-red-500/10 scale-95' : 'bg-[#09090b]/50 border-zinc-800 text-slate-400 hover:border-zinc-700 hover:bg-[#09090b]'}`}
              >
                <Mountain className="w-4 h-4" /> Alan
              </button>
              <button 
                onClick={() => setChartType('scatter')}
                className={`flex flex-col items-center justify-center gap-1 py-1.5 px-2 rounded-xl border text-[10px] font-medium transition-all ${chartType === 'scatter' ? 'bg-red-500/10 border-red-500/50 text-red-400 shadow-inner shadow-red-500/10 scale-95' : 'bg-[#09090b]/50 border-zinc-800 text-slate-400 hover:border-zinc-700 hover:bg-[#09090b]'}`}
              >
                <Activity className="w-4 h-4" /> Nokta
              </button>
              <button 
                onClick={() => setChartType('pie')}
                className={`flex flex-col items-center justify-center gap-1 py-1.5 px-2 rounded-xl border text-[10px] font-medium transition-all col-span-2 ${chartType === 'pie' ? 'bg-red-500/10 border-red-500/50 text-red-400 shadow-inner shadow-red-500/10 scale-95' : 'bg-[#09090b]/50 border-zinc-800 text-slate-400 hover:border-zinc-700 hover:bg-[#09090b]'}`}
              >
                <PieChartIcon className="w-4 h-4" /> Pasta
              </button>
            </div>
          </div>

          <div className="space-y-2.5 pt-3 border-t border-slate-300 dark:border-zinc-800">
            <div>
              <label className="block text-[10px] font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1">X Ekseni (Kategorik)</label>
              <select 
                value={xAxis} onChange={(e) => setXAxis(e.target.value)}
                className="w-full bg-[#09090b] border border-zinc-800 rounded-lg px-2.5 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-red-500 focus:ring-1 focus:ring-red-500 transition-colors cursor-pointer appearance-none"
              >
                <option value="">-- Kategori Seçin --</option>
                {allColumns.map(col => (
                  <option key={col} value={col}>{col}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[10px] font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1">Y Ekseni (Sayısal)</label>
              <select 
                value={yAxis} onChange={(e) => setYAxis(e.target.value)}
                disabled={aggregation === 'count'}
                className="w-full bg-[#09090b] border border-zinc-800 rounded-lg px-2.5 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-red-500 focus:ring-1 focus:ring-red-500 transition-colors cursor-pointer appearance-none disabled:opacity-50"
              >
                {aggregation === 'count' ? (
                  <option value="">{`-- ${xAxis || 'Seçilen Kategori'} Sayılacak --`}</option>
                ) : (
                  <option value="">-- Metrik Seçin --</option>
                )}
                {numericColumns.map(col => (
                  <option key={col} value={col}>{col}</option>
                ))}
              </select>
            </div>

            {chartType !== 'scatter' && (
              <div>
                <label className="block text-[10px] font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1">Hesaplama Tipi (Y)</label>
                <select 
                  value={aggregation} onChange={(e) => setAggregation(e.target.value)}
                  className="w-full bg-[#09090b] border border-zinc-800 rounded-lg px-2.5 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-red-500 focus:ring-1 focus:ring-red-500 transition-colors cursor-pointer appearance-none"
                >
                  <option value="sum">Toplam (Sum)</option>
                  <option value="mean">Ortalama (Mean)</option>
                  <option value="count">Sayma (Count)</option>
                </select>
              </div>
            )}
          </div>

          <button 
            onClick={handleDrawChart}
            disabled={loading || !xAxis || (aggregation !== 'count' && !yAxis)}
            className="w-full py-2 bg-red-600 hover:bg-red-500 disabled:opacity-50 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition-all shadow-lg shadow-red-600/25 mt-auto hover:scale-[1.02] active:scale-95 shrink-0"
          >
            {loading ? <AlertCircle className="w-5 h-5 animate-spin" /> : <Play className="w-5 h-5" />}
            {loading ? 'Yükleniyor...' : 'Grafiği Oluştur'}
          </button>
        </div>

        {/* Sağ Panel: Grafik Çizim Alanı */}
        <div className="lg:col-span-3 bg-white dark:bg-[#18181b] border border-slate-200 dark:border-zinc-800/80 rounded-2xl p-6 flex flex-col shadow-xl h-[520px] relative">
          
          <div className="flex items-center justify-between mb-6 border-b border-zinc-800 pb-4">
            <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
              <Activity className="w-5 h-5 text-red-500" />
              {chartData.length > 0 ? `${xAxis} Bazında ${yAxis} ${chartType !== 'scatter' ? `(${aggregation})` : ''}` : 'Önizleme Grafiği'}
            </h3>
            {chartData.length > 0 && (
              <div className="flex items-center gap-2">
                <button
                  onClick={() => {
                    const existingStr = localStorage.getItem('custom_dashboard_charts');
                    const existing = existingStr ? JSON.parse(existingStr) : [];
                    const newChart = {
                      id: `custom-chart-${Date.now()}`,
                      title: `${xAxis} Bazında ${yAxis} ${chartType !== 'scatter' ? `(${aggregation})` : ''}`,
                      chartType, xAxis, yAxis, aggregation, data: chartData
                    };
                    localStorage.setItem('custom_dashboard_charts', JSON.stringify([...existing, newChart]));
                    
                    const orderStr = localStorage.getItem('dashboard_widget_order_v3');
                    if (orderStr) {
                      const order = JSON.parse(orderStr);
                      localStorage.setItem('dashboard_widget_order_v3', JSON.stringify([...order, newChart.id]));
                    }
                    
                    alert('Grafik başarıyla Dashboard paneline (Genel Görünüm) eklendi!');
                  }}
                  className="flex items-center gap-2 px-4 py-2 bg-red-600 hover:bg-red-500 text-white rounded-lg text-xs font-semibold transition-colors shadow-lg shadow-red-600/20"
                >
                  Genel Görünüme Ekle
                </button>
                <button
                  onClick={handleDownloadImage}
                  className="flex items-center gap-2 px-4 py-2 bg-zinc-800 hover:bg-zinc-700 text-slate-200 rounded-lg text-xs font-semibold transition-colors border border-zinc-700"
                >
                  <Download className="w-4 h-4" /> İndir
                </button>
              </div>
            )}
          </div>
          
          <div className="flex-1 w-full h-full flex items-center justify-center relative" ref={chartRef}>
            {error ? (
              <div className="bg-red-500/10 border border-red-500/20 text-red-400 p-6 rounded-2xl flex flex-col items-center gap-3 max-w-sm text-center">
                <AlertCircle className="w-10 h-10 text-red-500 mb-2" />
                <h4 className="font-bold">Bir Hata Oluştu</h4>
                <p className="text-sm opacity-80">{error}</p>
              </div>
            ) : chartData.length === 0 ? (
              <div className="absolute inset-0 flex flex-col items-center justify-center text-slate-500 gap-4">
                <div className="w-24 h-24 rounded-full bg-zinc-900 border-4 border-zinc-800 flex items-center justify-center shadow-inner">
                  <PieChartIcon className="w-10 h-10 opacity-20" />
                </div>
                <p className="text-sm font-medium opacity-60">Lütfen soldaki menüden veri parametrelerini seçip grafiği oluşturun.</p>
              </div>
            ) : (
              <div className="w-full h-full flex-1 min-h-0">
                <ResponsiveContainer width="100%" height="100%">
                  {(() => {
                    const activeY = aggregation === 'count' && !yAxis ? `${xAxis}_count` : yAxis;
                    if (chartType === 'bar') return (
                    <BarChart data={chartData} margin={{ top: 20, right: 30, left: 20, bottom: 60 }}>
                      <defs>
                        <linearGradient id="colorRed" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#ef4444" stopOpacity={1}/>
                          <stop offset="95%" stopColor="#b91c1c" stopOpacity={0.8}/>
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="#27272a" vertical={false} />
                      <XAxis dataKey={xAxis} stroke="#71717a" fontSize={12} angle={-45} textAnchor="end" tick={{fill: '#a1a1aa'}} tickMargin={20} />
                      <YAxis stroke="#71717a" fontSize={12} tick={{fill: '#a1a1aa'}} />
                      <Tooltip 
                        cursor={{fill: '#27272a', opacity: 0.4}} 
                        contentStyle={{ backgroundColor: '#09090b', borderColor: '#27272a', borderRadius: '12px', color: '#f4f4f5', boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.5)' }} 
                      />
                      <Legend verticalAlign="top" height={36} wrapperStyle={{ paddingBottom: '20px' }} />
                      <Bar dataKey={activeY} fill="url(#colorRed)" radius={[6, 6, 0, 0]} name={`${activeY.replace('_count', '')} (${aggregation})`} maxBarSize={60} />
                    </BarChart>
                  );
                  if (chartType === 'line') return (
                    <LineChart data={chartData} margin={{ top: 20, right: 30, left: 20, bottom: 60 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#27272a" vertical={false} />
                      <XAxis dataKey={xAxis} stroke="#71717a" fontSize={12} angle={-45} textAnchor="end" tick={{fill: '#a1a1aa'}} tickMargin={20} />
                      <YAxis stroke="#71717a" fontSize={12} tick={{fill: '#a1a1aa'}} />
                      <Tooltip 
                        contentStyle={{ backgroundColor: '#09090b', borderColor: '#27272a', borderRadius: '12px', color: '#f4f4f5', boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.5)' }} 
                      />
                      <Legend verticalAlign="top" height={36} wrapperStyle={{ paddingBottom: '20px' }} />
                      <Line type="monotone" dataKey={activeY} name={`${activeY.replace('_count', '')} (${aggregation})`} stroke="#ef4444" strokeWidth={4} dot={{ r: 4, fill: '#18181b', strokeWidth: 2 }} activeDot={{ r: 8, fill: '#ef4444', stroke: '#fff' }} />
                    </LineChart>
                  );
                  if (chartType === 'area') return (
                    <AreaChart data={chartData} margin={{ top: 20, right: 30, left: 20, bottom: 60 }}>
                      <defs>
                        <linearGradient id="colorAreaRed" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#ef4444" stopOpacity={0.6}/>
                          <stop offset="95%" stopColor="#ef4444" stopOpacity={0}/>
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="#27272a" vertical={false} />
                      <XAxis dataKey={xAxis} stroke="#71717a" fontSize={12} angle={-45} textAnchor="end" tick={{fill: '#a1a1aa'}} tickMargin={20} />
                      <YAxis stroke="#71717a" fontSize={12} tick={{fill: '#a1a1aa'}} />
                      <Tooltip 
                        contentStyle={{ backgroundColor: '#09090b', borderColor: '#27272a', borderRadius: '12px', color: '#f4f4f5', boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.5)' }} 
                      />
                      <Legend verticalAlign="top" height={36} wrapperStyle={{ paddingBottom: '20px' }} />
                      <Area type="monotone" dataKey={activeY} stroke="#ef4444" strokeWidth={3} fillOpacity={1} fill="url(#colorAreaRed)" name={`${activeY.replace('_count', '')} (${aggregation})`} />
                    </AreaChart>
                  );
                  if (chartType === 'scatter') return (
                    <ScatterChart margin={{ top: 20, right: 30, left: 20, bottom: 60 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#27272a" />
                      <XAxis type="category" dataKey={xAxis} name={xAxis} stroke="#71717a" fontSize={12} tick={{fill: '#a1a1aa'}} tickMargin={10} />
                      <YAxis type="number" dataKey={activeY} name={activeY} stroke="#71717a" fontSize={12} tick={{fill: '#a1a1aa'}} />
                      <Tooltip 
                        cursor={{ strokeDasharray: '3 3', stroke: '#52525b' }} 
                        contentStyle={{ backgroundColor: '#09090b', borderColor: '#27272a', borderRadius: '12px', color: '#f4f4f5', boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.5)' }} 
                      />
                      <Legend verticalAlign="top" height={36} wrapperStyle={{ paddingBottom: '20px' }} />
                      <Scatter name="Veri Noktaları" data={chartData} fill="#3b82f6" />
                    </ScatterChart>
                  );
                  return (
                    <PieChart>
                      <Pie data={chartData} dataKey={activeY} nameKey={xAxis} cx="50%" cy="50%" innerRadius={80} outerRadius={160} paddingAngle={5} label>
                        {chartData.map((_, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} stroke="rgba(0,0,0,0.1)" strokeWidth={2} />
                        ))}
                      </Pie>
                      <Tooltip 
                        contentStyle={{ backgroundColor: '#09090b', borderColor: '#27272a', borderRadius: '12px', color: '#f4f4f5', boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.5)' }} 
                        itemStyle={{ color: '#f4f4f5' }}
                      />
                      <Legend verticalAlign="bottom" height={36} wrapperStyle={{ paddingTop: '20px' }} />
                    </PieChart>
                  );
                  })()}
                </ResponsiveContainer>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
