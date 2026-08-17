import React from 'react';
import { ShieldAlert } from 'lucide-react';

export interface AnomalyItem {
  anomaly_score: number;
  is_anomaly: boolean;
  [key: string]: unknown;
}

interface AnomalyTableWidgetProps {
  anomalies: AnomalyItem[];
}

export const AnomalyTableWidget: React.FC<AnomalyTableWidgetProps> = ({ anomalies }) => {
  if (!anomalies || anomalies.length === 0) {
    return (
      <div className="bg-[#18181b] border border-slate-200 dark:border-zinc-800/80 rounded-2xl p-5 shadow-xl h-full flex flex-col items-center justify-center text-xs text-slate-500 dark:text-slate-400">
        Aykırı değer bulunamadı.
      </div>
    );
  }

  // Sadece en yüksek 5 anomaliyi gösterelim
  const topAnomalies = [...anomalies].sort((a, b) => b.anomaly_score - a.anomaly_score).slice(0, 5);

  return (
    <div className="bg-[#18181b] border border-slate-200 dark:border-zinc-800/80 rounded-2xl p-5 shadow-xl space-y-4 h-full flex flex-col group hover:border-slate-300 dark:border-zinc-700 transition-colors">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-bold text-slate-800 dark:text-slate-200 flex items-center gap-2">
          <ShieldAlert className="w-4 h-4 text-rose-400" />
          <span>Top 5 Anomali</span>
        </h3>
      </div>
      
      <div className="flex-1 w-full overflow-x-auto min-h-[250px]">
        <table className="w-full text-left text-xs font-mono">
          <thead className="bg-[#09090b]/50 text-slate-500 dark:text-slate-400 uppercase tracking-wider border-b border-slate-200 dark:border-zinc-800/80 font-sans">
            <tr>
              <th className="p-2.5">Kayıt / ID</th>
              <th className="p-2.5">Öne Çıkan Değerler</th>
              <th className="p-2.5 text-right">Skor</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-black/5 dark:divide-white/5 text-slate-700 dark:text-slate-300">
            {topAnomalies.map((item, idx) => {
              // Find a generic identifier (first column that isn't anomaly score/flag)
              const firstKey = Object.keys(item).find(k => k !== 'anomaly_score' && k !== 'is_anomaly') || '';
              const identifier = firstKey ? String(item[firstKey]) : `#${idx + 1}`;
              
              // Kritik özellikleri çıkar (skor, bayrak ve kimlik hariç)
              const featureKeys = Object.keys(item).filter(k => k !== 'anomaly_score' && k !== 'is_anomaly' && k !== firstKey).slice(0, 2);
              const featureStr = featureKeys.map(k => `${k}: ${item[k]}`).join(', ');

              return (
                <tr key={idx} className="hover:bg-black/5 dark:hover:bg-white/5 transition-colors">
                  <td className="p-3 font-medium" title={identifier}>{identifier}</td>
                  <td className="p-3 text-xs text-slate-500 dark:text-slate-400" title={featureStr}>
                    {featureStr || '-'}
                  </td>
                  <td className="p-3 text-rose-400 font-semibold text-right">{item.anomaly_score.toFixed(2)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
        <div className="text-[10px] text-slate-500 mt-2 text-center">Tüm anomali detayları veri gezgininden incelenebilir.</div>
      </div>
    </div>
  );
};
