import React from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';

interface TopItemsChartProps {
  data: { category: string; count: number }[];
  title?: string;
}

const GRADIENTS = [
  { id: 'barColorBlue', start: '#60a5fa', end: '#2563eb' },
  { id: 'barColorEmerald', start: '#34d399', end: '#059669' },
  { id: 'barColorAmber', start: '#fbbf24', end: '#d97706' },
  { id: 'barColorPurple', start: '#a78bfa', end: '#7c3aed' },
  { id: 'barColorRose', start: '#fb7185', end: '#e11d48' },
  { id: 'barColorPink', start: '#f472b6', end: '#db2777' },
];

export const TopItemsChart: React.FC<TopItemsChartProps> = ({ data, title = "En Sık Geçen Kayıtlar" }) => {
  if (!data || data.length === 0) {
    return (
      <div className="bg-[#18181b] border border-slate-200 dark:border-zinc-800/80 rounded-2xl p-6 text-center text-xs text-slate-500 shadow-xl">
        Gösterilecek veri yok.
      </div>
    );
  }

  // Sadece en yüksek 5-6 kategoriyi göster ve sırala
  const sortedData = [...data].sort((a, b) => b.count - a.count).slice(0, 5);

  return (
    <div className="bg-[#18181b] border border-slate-200 dark:border-zinc-800/80 rounded-2xl p-4 shadow-xl flex flex-col space-y-3 relative overflow-hidden">
      
      {/* İsteğe bağlı, kartın arkasına hafif bir glow eklenebilir */}
      <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/5 blur-[80px] rounded-full pointer-events-none" />

      <div className="flex items-center justify-between relative z-10 mb-4 min-h-[24px]">
        <h3 className="text-sm font-bold text-zinc-100 tracking-wide">{title}</h3>
        <span className="text-[11px] bg-zinc-800/80 border border-zinc-700/50 text-zinc-300 px-2.5 py-1 rounded-full shadow-sm">Top {sortedData.length}</span>
      </div>

      <div className="h-[240px] w-full relative z-10">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={sortedData} layout="vertical" margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
            <defs>
              {GRADIENTS.map((grad) => (
                <linearGradient key={grad.id} id={grad.id} x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor={grad.start} stopOpacity={1} />
                  <stop offset="100%" stopColor={grad.end} stopOpacity={1} />
                </linearGradient>
              ))}
              <filter id="barShadow" x="-20%" y="-20%" width="140%" height="140%">
                <feDropShadow dx="0" dy="4" stdDeviation="4" floodColor="#000" floodOpacity="0.25" />
              </filter>
            </defs>
            <XAxis type="number" hide />
            <YAxis 
              dataKey="category" 
              type="category" 
              axisLine={false}
              tickLine={false}
              tick={{ fill: '#a1a1aa', fontSize: 12, fontWeight: 500 }}
              width={100} 
            />
            <Tooltip
              cursor={{ fill: 'rgba(255,255,255,0.03)', radius: 8 }}
              contentStyle={{ 
                backgroundColor: 'rgba(24, 24, 27, 0.9)', 
                borderColor: 'rgba(255,255,255,0.05)', 
                borderRadius: '12px', 
                fontSize: '13px',
                boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.5)',
                backdropFilter: 'blur(8px)',
                color: '#f4f4f5',
                padding: '10px 14px'
              }}
              itemStyle={{ color: '#e4e4e7', fontWeight: 500 }}
              labelStyle={{ color: '#a1a1aa', marginBottom: '4px' }}
            />
            <Bar 
              dataKey="count" 
              radius={[0, 6, 6, 0]} 
              barSize={16} 
              isAnimationActive={false} 
              label={{ position: 'right', fill: '#a1a1aa', fontSize: 11, fontWeight: 600, dx: 6 }}
            >
              {sortedData.map((_, index) => (
                <Cell 
                  key={`cell-${index}`} 
                  fill={`url(#${GRADIENTS[index % GRADIENTS.length].id})`} 
                  style={{ filter: 'url(#barShadow)' }} 
                />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};
