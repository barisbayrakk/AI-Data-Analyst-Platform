import React from 'react';
import { PieChart, Pie, Tooltip, ResponsiveContainer, Cell, Legend } from 'recharts';

interface CategoryChartProps {
  data: { category: string; count: number }[];
  title?: string;
}

const GRADIENTS = [
  { id: 'colorBlue', start: '#60a5fa', end: '#2563eb' },
  { id: 'colorEmerald', start: '#34d399', end: '#059669' },
  { id: 'colorAmber', start: '#fbbf24', end: '#d97706' },
  { id: 'colorPurple', start: '#a78bfa', end: '#7c3aed' },
  { id: 'colorRose', start: '#fb7185', end: '#e11d48' },
  { id: 'colorPink', start: '#f472b6', end: '#db2777' },
];

export const CategoryChart: React.FC<CategoryChartProps> = ({ data, title = "Kategori Dağılımı" }) => {
  if (!data || data.length === 0) {
    return (
      <div className="bg-[#18181b] border border-slate-200 dark:border-zinc-800/80 rounded-2xl p-4 shadow-xl flex flex-col h-[240px] justify-center items-center text-center text-xs text-slate-500">
        Kategori grafiği için gösterilecek veri yok.
      </div>
    );
  }

  const chartData = data.map(item => ({
    ...item,
    count: Number(item.count) || 0
  }));

  const total = chartData.reduce((sum, item) => sum + item.count, 0);

  return (
    <div className="bg-[#18181b] border border-zinc-800/60 rounded-2xl p-4 shadow-2xl flex flex-col justify-between h-full relative overflow-hidden">
      <div className="flex items-center justify-between mb-3 min-h-[24px]">
        <h3 className="text-sm font-bold text-zinc-100 tracking-wide">{title}</h3>
      </div>

      <div className="h-[240px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <defs>
              {GRADIENTS.map((grad) => (
                <linearGradient key={grad.id} id={grad.id} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={grad.start} stopOpacity={1} />
                  <stop offset="100%" stopColor={grad.end} stopOpacity={1} />
                </linearGradient>
              ))}
              <filter id="shadow" x="-20%" y="-20%" width="140%" height="140%">
                <feDropShadow dx="0" dy="4" stdDeviation="6" floodColor="#000" floodOpacity="0.3" />
              </filter>
            </defs>
            <Pie
              data={chartData}
              cx="50%"
              cy="45%"
              innerRadius={55}
              outerRadius={75}
              paddingAngle={4}
              dataKey="count"
              nameKey="category"
              stroke="none"
              cornerRadius={4}
              isAnimationActive={false}
            >
              {chartData.map((_, index) => (
                <Cell 
                  key={`cell-${index}`} 
                  fill={`url(#${GRADIENTS[index % GRADIENTS.length].id})`} 
                  style={{ filter: 'url(#shadow)', transition: 'all 0.3s ease' }}
                  className="hover:opacity-80 outline-none"
                />
              ))}
            </Pie>
            <Tooltip
              // eslint-disable-next-line @typescript-eslint/no-explicit-any
              formatter={(value: any, name: any) => {
                const numericValue = Number(value);
                const percent = total > 0 ? (numericValue / total) * 100 : 0;
                return [`${numericValue} (%${percent.toFixed(1)})`, name];
              }}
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
              cursor={false}
            />
            <Legend 
              layout="horizontal" 
              verticalAlign="bottom" 
              align="center"
              wrapperStyle={{ fontSize: '11px', color: '#a1a1aa', fontWeight: 500, paddingTop: '10px' }}
              iconType="circle"
              iconSize={8}
            />
          </PieChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};
