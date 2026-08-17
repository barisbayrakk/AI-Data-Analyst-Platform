import React from 'react';
import { ComposedChart, Line, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend } from 'recharts';

interface ForecastChartProps {
  historical: { date: string; value: number }[];
  forecast?: { date: string; forecast_value: number }[];
  metricName?: string;
}

export const ForecastChart: React.FC<ForecastChartProps> = ({ historical, forecast, metricName = 'Metrik Değeri' }) => {
  if (!historical || historical.length === 0) {
    return (
      <div className="bg-[#18181b] border border-slate-200 dark:border-zinc-800/80 rounded-2xl p-6 text-center text-xs text-slate-500 shadow-xl">
        Zaman serisi grafiği için görüntülenecek veri bulunamadı.
      </div>
    );
  }

  const hasForecast = forecast && forecast.length > 0;

  // Birleşik zaman serisi oluştur
  const combinedData = [
    ...historical.map(h => ({ date: h.date, actual: h.value, forecast: null as number | null })),
    ...(hasForecast ? forecast.map(f => ({ date: f.date, actual: null as number | null, forecast: f.forecast_value })) : [])
  ];

  return (
    <div className="bg-[#18181b] border border-slate-200 dark:border-zinc-800/80 rounded-2xl p-4 shadow-xl space-y-3 flex flex-col h-[320px]">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-bold text-slate-800 dark:text-slate-200">
          {hasForecast ? 'Zaman İçindeki Değişim & Gelecek Tahmini' : 'Zaman İçindeki Değişim Trendi'}
        </h3>
        {hasForecast ? (
          <span className="text-[11px] text-emerald-400 font-medium bg-emerald-500/10 border border-emerald-500/20 px-2.5 py-0.5 rounded">
            Geçmiş + {forecast.length} Günlük Tahmin
          </span>
        ) : (
          <span className="text-[11px] text-slate-500 dark:text-slate-400 font-mono">
            Son {historical.length} Gün
          </span>
        )}
      </div>

      <div className="w-full flex-1 min-h-0">
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart data={combinedData} margin={{ top: 10, right: 10, left: 10, bottom: 30 }}>
            <defs>
              <linearGradient id="trendGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.4} />
                <stop offset="95%" stopColor="#3b82f6" stopOpacity={0.0} />
              </linearGradient>
            </defs>
            <XAxis dataKey="date" stroke="#64748b" fontSize={10} tickLine={false} label={{ value: 'Tarih', position: 'bottom', offset: 0, fill: '#94a3b8', fontSize: 11, fontWeight: 500 }} />
            <YAxis stroke="#64748b" fontSize={10} tickLine={false} label={{ value: metricName, angle: -90, position: 'insideLeft', offset: 5, fill: '#94a3b8', fontSize: 11, fontWeight: 500, style: { textAnchor: 'middle' } }} />
            <Tooltip
              contentStyle={{ backgroundColor: '#090d16', borderColor: '#1e293b', borderRadius: '8px', fontSize: '12px' }}
            />
            {hasForecast && <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '10px' }} />}
            
            {!hasForecast ? (
              <Area type="monotone" name="Değişim" dataKey="actual" stroke="#3b82f6" strokeWidth={2} fillOpacity={1} fill="url(#trendGradient)" />
            ) : (
              <>
                <Line type="monotone" name="Gerçekleşen Veri" dataKey="actual" stroke="#3b82f6" strokeWidth={2} dot={false} connectNulls isAnimationActive={false} />
                <Line type="monotone" name="Tahmin Edilen" dataKey="forecast" stroke="#10b981" strokeWidth={2} strokeDasharray="5 5" dot={false} connectNulls isAnimationActive={false} />
              </>
            )}
          </ComposedChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};
