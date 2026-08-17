import React from 'react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  Cell
} from 'recharts';
import { Target } from 'lucide-react';
import { FeatureImportanceItem } from '../../types';

interface FeatureImportanceChartProps {
  data: FeatureImportanceItem[];
}

export const FeatureImportanceChart: React.FC<FeatureImportanceChartProps> = ({ data }) => {
  if (!data || data.length === 0) return null;

  // Sırala (en önemliler en üstte)
  const sortedData = [...data].sort((a, b) => b.importance - a.importance).slice(0, 10);

  return (
    <div className="bg-[#18181b] border border-slate-200 dark:border-zinc-800/80 rounded-2xl p-5 shadow-xl space-y-4 h-full flex flex-col group hover:border-slate-300 dark:border-zinc-700 transition-colors">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-bold text-slate-800 dark:text-slate-200 flex items-center gap-2">
          <Target className="w-4 h-4 text-emerald-500" />
          <span>Özellik Önemi (Tahmin Edici Etki)</span>
        </h3>
      </div>
      
      <div className="flex-1 w-full min-h-[250px] relative">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={sortedData}
            layout="vertical"
            margin={{ top: 10, right: 30, left: 40, bottom: 5 }}
          >
            <CartesianGrid strokeDasharray="3 3" stroke="#27272a" horizontal={false} />
            <XAxis type="number" stroke="#52525b" fontSize={10} tickFormatter={(val) => val.toFixed(2)} />
            <YAxis 
              dataKey="feature" 
              type="category" 
              stroke="#a1a1aa" 
              fontSize={10} 
              width={100}
              tick={{ fill: '#a1a1aa' }}
            />
            <Tooltip
              contentStyle={{ backgroundColor: '#18181b', borderColor: '#27272a', borderRadius: '12px', fontSize: '12px' }}
              itemStyle={{ color: '#e4e4e7' }}
              cursor={{ fill: '#27272a' }}
              // eslint-disable-next-line @typescript-eslint/no-explicit-any
              formatter={(value: any) => [Number(value).toFixed(4), 'Önem Skoru']}
            />
            <Bar dataKey="importance" radius={[0, 4, 4, 0]} barSize={20}>
              {sortedData.map((_, index) => (
                <Cell key={`cell-${index}`} fill={index === 0 ? '#10b981' : '#34d399'} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};
