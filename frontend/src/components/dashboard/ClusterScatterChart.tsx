import React from 'react';
import { 
  ScatterChart, 
  Scatter, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  Cell,
  Legend
} from 'recharts';
import { Layers } from 'lucide-react';

interface ClusterData {
  sample_data?: Record<string, unknown>[];
  summary?: { total_records?: number };
  cluster_distribution?: { cluster: number; count: number }[];
  cluster_profiles?: Record<string, Record<string, string | number>>;
}

interface ClusterScatterChartProps {
  data: ClusterData | null;
}

export const ClusterScatterChart: React.FC<ClusterScatterChartProps> = ({ data }) => {
  if (!data || !data.sample_data) return null;

  const COLORS = ['#6366f1', '#ec4899', '#10b981', '#f59e0b', '#8b5cf6', '#ef4444', '#06b6d4', '#eab308'];
  const scatterData = data.sample_data;

  // Scatter plot verisini kümelerine (cluster_id) göre grupla
  const groupedData: Record<number, Record<string, unknown>[]> = {};
  scatterData.forEach((item) => {
    const clusterId = Number(item.cluster);
    if (!groupedData[clusterId]) {
      groupedData[clusterId] = [];
    }
    groupedData[clusterId].push(item);
  });

  const totalRecords = data.summary?.total_records || 1;

  return (
    <div className="bg-[#18181b] border border-slate-200 dark:border-zinc-800/80 rounded-2xl p-5 shadow-xl space-y-4 h-full flex flex-col group hover:border-slate-300 dark:border-zinc-700 transition-colors">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-bold text-slate-800 dark:text-slate-200 flex items-center gap-2">
          <Layers className="w-4 h-4 text-purple-500" />
          <span>Kümeleme Analizi & Profilleri</span>
        </h3>
      </div>
      
      <div className="flex-1 w-full flex flex-col lg:flex-row gap-6 relative min-h-[300px]">
        
        {/* Sol Taraf: Grafik */}
        <div className="flex-1 min-h-[300px]">
          <ResponsiveContainer width="100%" height="100%">
            <ScatterChart margin={{ top: 10, right: 10, bottom: 10, left: -20 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#27272a" />
              <XAxis type="number" dataKey="pca_0" name="PCA 1" stroke="#52525b" fontSize={10} tick={{ fill: '#a1a1aa' }} />
              <YAxis type="number" dataKey="pca_1" name="PCA 2" stroke="#52525b" fontSize={10} tick={{ fill: '#a1a1aa' }} />
              <Tooltip 
                cursor={{ strokeDasharray: '3 3' }} 
                contentStyle={{ backgroundColor: '#18181b', borderColor: '#27272a', borderRadius: '12px', fontSize: '12px' }}
                itemStyle={{ color: '#e4e4e7' }}
              />
              <Legend wrapperStyle={{ fontSize: '10px' }} />
              {Object.keys(groupedData).map((clusterId, index) => (
                <Scatter 
                  key={`cluster-${clusterId}`} 
                  name={`Küme ${clusterId}`} 
                  data={groupedData[parseInt(clusterId)]} 
                  fill={COLORS[index % COLORS.length]}
                  isAnimationActive={false}
                >
                  {groupedData[parseInt(clusterId)].map((_, cellIndex) => (
                    <Cell key={`cell-${index}-${cellIndex}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Scatter>
              ))}
            </ScatterChart>
          </ResponsiveContainer>
        </div>

        {/* Sağ Taraf: Profil Bilgileri */}
        <div className="lg:w-1/3 w-full bg-[#09090b]/50 rounded-xl border border-slate-200 dark:border-zinc-800/80 p-4 overflow-y-auto max-h-[300px] flex flex-col gap-3 custom-scrollbar">
          <h4 className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">Küme Profilleri (Ortalamalar)</h4>
          
          {data.cluster_distribution?.map((dist, idx: number) => {
            const clusterId = dist.cluster;
            const profile = data.cluster_profiles?.[clusterId] || {};
            const keys = Object.keys(profile).slice(0, 4); // İlk 4 özelliği al
            const percentage = ((dist.count / totalRecords) * 100).toFixed(1);

            return (
              <div key={clusterId} className="p-3 bg-[#18181b] border border-white/5 rounded-lg space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: COLORS[idx % COLORS.length] }}></span>
                    <span className="text-sm font-bold text-slate-800 dark:text-slate-200">Küme {clusterId}</span>
                  </div>
                  <span className="text-[10px] bg-zinc-800 text-slate-700 dark:text-slate-300 px-2 py-0.5 rounded-full">
                    %{percentage} ({dist.count} kayıt)
                  </span>
                </div>
                
                <div className="grid grid-cols-2 gap-x-2 gap-y-1 mt-2">
                  {keys.map((k) => (
                    <div key={k} className="flex flex-col">
                      <span className="text-[9px] text-slate-500 uppercase truncate" title={k}>{k.replace(/_/g, ' ')}</span>
                      <span className="text-xs font-mono text-slate-700 dark:text-slate-300">{profile[k]}</span>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>

      </div>
    </div>
  );
};
