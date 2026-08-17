import React, { useState, useMemo, useCallback } from 'react';
import { ComposedChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import { ShieldAlert } from 'lucide-react';

interface AnomalyChartProps {
  data: { record_id?: string; date: string; value: number; is_anomaly: boolean; anomaly_score?: number }[];
  anomalies?: Record<string, unknown>[];
  metricName?: string;
}

export const AnomalyChart: React.FC<AnomalyChartProps> = ({ data, anomalies = [], metricName = 'Metrik Değeri' }) => {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const [selectedIndex, setSelectedIndex] = useState<number>(0);

  // Yardımcı ID belirleme fonksiyonu
  const getItemId = (item: Record<string, unknown>): string => {
    if (item.record_id && String(item.record_id).trim() !== '') return String(item.record_id).trim();
    const idKey = Object.keys(item).find(k => {
      const lk = k.toLowerCase().replace('_', ' ');
      return lk.includes('id') || lk.includes('no') || lk.includes('code');
    });
    if (idKey && item[idKey]) return String(item[idKey]).trim();
    return '';
  };

  // Anomalileri sırala
  const sortedAnomalies = useMemo(() =>
    [...anomalies].sort((a, b) => ((a.anomaly_score as number) ?? 0) - ((b.anomaly_score as number) ?? 0)),
    [anomalies]
  );

  const topAnomalies = sortedAnomalies.slice(0, 5);

  // Aktif anomali: hover > tıklanan (selected) > varsayılan 0
  const activeIdx = hoveredIndex !== null ? hoveredIndex : selectedIndex;
  const activeAnomaly = topAnomalies[activeIdx];
  const activeRecordId = activeAnomaly ? getItemId(activeAnomaly) : '';

  // Chart noktaları — her noktaya _isActive flag ekle
  const chartPoints = useMemo(() =>
    (data || []).map((item, index) => ({
      ...item,
      record_id: item.record_id || `Kayıt #${index + 1}`,
      _isActive: activeRecordId !== '' && String(item.record_id || '').trim() === activeRecordId
    })),
    [data, activeRecordId]
  );

  // Custom dot render fonksiyonu — _isActive olan noktaya kırmızı pulsing dot
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const renderDot = useCallback((props: any) => {
    const { cx, cy, payload } = props;
    if (!cx || !cy || !payload) return <g />;

    if (payload._isActive) {
      return (
        <g>
          {/* Outer pulsing glow */}
          <circle cx={cx} cy={cy} r={16} fill="#f43f5e" opacity={0.15}>
            <animate attributeName="r" values="10;18;10" dur="1.5s" repeatCount="indefinite" />
            <animate attributeName="opacity" values="0.3;0.05;0.3" dur="1.5s" repeatCount="indefinite" />
          </circle>
          {/* Mid glow ring */}
          <circle cx={cx} cy={cy} r={10} fill="none" stroke="#f43f5e" strokeWidth={2} opacity={0.5}>
            <animate attributeName="r" values="8;13;8" dur="1.5s" repeatCount="indefinite" />
            <animate attributeName="opacity" values="0.6;0.1;0.6" dur="1.5s" repeatCount="indefinite" />
          </circle>
          {/* Solid center dot */}
          <circle cx={cx} cy={cy} r={6} fill="#ff1744" stroke="#ffffff" strokeWidth={2.5} />
        </g>
      );
    }
    return <g />;
  }, []);

  if (!data || data.length === 0) {
    return (
      <div className="bg-[#18181b] border border-slate-200 dark:border-zinc-800/80 rounded-2xl p-6 text-center text-xs text-slate-500 shadow-xl h-[320px] flex items-center justify-center">
        Anomali grafiği için görüntülenecek veri bulunamadı.
      </div>
    );
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      const item = payload[0].payload;
      return (
        <div className="bg-[#090d16] border border-slate-200 dark:border-slate-700/80 rounded-xl p-3 shadow-2xl text-xs space-y-1.5 min-w-52">
          <div className="flex items-center justify-between border-b border-slate-300 dark:border-slate-800 pb-1 font-mono text-slate-700 dark:text-slate-300">
            <span className="text-[10px] text-slate-500 uppercase font-sans">KAYIT / ID:</span>
            <span className="font-bold text-rose-400">{item.record_id || label}</span>
          </div>
          <div className="flex items-center justify-between text-slate-700 dark:text-slate-300">
            <span className="text-slate-500 dark:text-slate-400">Tarih:</span>
            <span className="font-mono text-slate-800 dark:text-slate-200">{item.date || label}</span>
          </div>
          <div className="flex items-center justify-between text-slate-700 dark:text-slate-300">
            <span className="text-slate-500 dark:text-slate-400">Değer:</span>
            <span className="font-bold text-blue-400">{item.value?.toLocaleString()}</span>
          </div>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="bg-[#18181b] border border-slate-200 dark:border-zinc-800/80 rounded-2xl p-4 shadow-xl space-y-3 flex flex-col group hover:border-slate-300 dark:border-zinc-700 transition-colors h-[320px]">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-slate-200 dark:border-zinc-800/80 pb-3">
        <h3 className="text-sm font-bold text-slate-800 dark:text-slate-200 flex items-center gap-2">
          <ShieldAlert className="w-4 h-4 text-rose-400" />
          <span>Anomali Tespit Görselleştirmesi & Top Anomaliler</span>
        </h3>
        <div className="flex items-center gap-4 text-xs shrink-0">
          <span className="flex items-center gap-1.5 text-slate-500 dark:text-slate-400">
            <span className="w-2.5 h-2.5 rounded-full bg-blue-500"></span> Normal
          </span>
          <span className="flex items-center gap-1.5 text-rose-400 font-semibold">
            <span className="w-2.5 h-2.5 rounded-full bg-rose-500 animate-pulse"></span> Seçili Anomali
          </span>
        </div>
      </div>

      {/* Grid: Sol Grafik + Sağ Tablo */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch flex-1 min-h-0">
        {/* Sol: Grafik */}
        <div className="lg:col-span-7 flex flex-col justify-between space-y-2">
          <div className="w-full bg-white dark:bg-zinc-950/40 rounded-xl p-2 border border-slate-200 dark:border-zinc-800/50 flex-1 min-h-0">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart
                data={chartPoints}
                margin={{ top: 10, right: 10, left: 10, bottom: 30 }}
              >
                <XAxis dataKey="date" stroke="#64748b" fontSize={10} tickLine={false} label={{ value: 'Tarih', position: 'bottom', offset: 0, fill: '#94a3b8', fontSize: 11, fontWeight: 500 }} />
                <YAxis stroke="#64748b" fontSize={10} tickLine={false} label={{ value: metricName, angle: -90, position: 'insideLeft', offset: 5, fill: '#94a3b8', fontSize: 11, fontWeight: 500, style: { textAnchor: 'middle' } }} />
                <Tooltip content={<CustomTooltip />} />
                {/* key={activeRecordId} forces full re-mount when hovered row changes */}
                <Line
                  key={`line-${activeRecordId}`}
                  type="monotone"
                  dataKey="value"
                  stroke="#3b82f6"
                  strokeWidth={1.5}
                  dot={renderDot}
                  isAnimationActive={false}
                />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Sağ: Top Anomali Tablosu */}
        <div className="lg:col-span-5 flex flex-col justify-between bg-white dark:bg-zinc-950/60 rounded-xl p-4 border border-slate-200 dark:border-zinc-800/60 flex-1 min-h-0">
          <h4 className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">Anomali Tespiti</h4>
          <div className="overflow-auto flex-1 min-h-0 custom-scrollbar">
            <table className="w-full text-left text-xs font-mono">
              <thead className="bg-slate-100 dark:bg-zinc-900/90 text-slate-500 dark:text-slate-400 uppercase text-[10px] tracking-wider border-b border-slate-200 dark:border-zinc-800 font-sans">
                <tr>
                  <th className="p-2">KAYIT / ID</th>
                  <th className="p-2">ÖNE ÇIKAN DEĞERLER</th>
                  <th className="p-2 text-right">SKOR</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-black/5 dark:divide-white/5 text-slate-700 dark:text-slate-300">
                {topAnomalies.map((item, idx) => {
                  const identifier = getItemId(item);
                  const isSelected = idx === activeIdx;

                  const featureKeys = Object.keys(item).filter(k =>
                    !['anomaly_score', 'is_anomaly', 'record_id'].includes(k) &&
                    k !== Object.keys(item)[0]
                  ).slice(0, 2);
                  const featureStr = featureKeys.map(k => `${k}: ${item[k]}`).join(', ');

                  const score = Number(item.anomaly_score ?? 0);

                  return (
                    <tr
                      key={idx}
                      onMouseEnter={() => setHoveredIndex(idx)}
                      onMouseLeave={() => setHoveredIndex(null)}
                      onClick={() => setSelectedIndex(idx)}
                      className={`transition-all duration-150 cursor-pointer ${
                        isSelected
                          ? 'bg-rose-500/25 border-l-2 border-rose-500 text-white font-bold shadow-md shadow-rose-500/10'
                          : 'hover:bg-black/5 dark:hover:bg-white/5'
                      }`}
                    >
                      <td className="p-2 font-medium truncate max-w-28" title={identifier}>
                        <span className={isSelected ? 'text-rose-300 font-bold' : 'text-slate-800 dark:text-slate-200'}>
                          {identifier}
                        </span>
                      </td>
                      <td className="p-2 text-[11px] text-slate-500 dark:text-slate-400 truncate max-w-40" title={featureStr}>
                        {featureStr || '-'}
                      </td>
                      <td className="p-2 text-right whitespace-nowrap text-rose-400 font-semibold">
                        {score.toFixed(4)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};
