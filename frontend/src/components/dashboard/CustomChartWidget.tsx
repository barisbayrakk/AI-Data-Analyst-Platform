import React from 'react';
import {
  BarChart, Bar,
  LineChart, Line,
  ScatterChart, Scatter,
  PieChart, Pie, Cell,
  AreaChart, Area,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer
} from 'recharts';
import { Activity, X } from 'lucide-react';

const COLORS = ['#ef4444', '#3b82f6', '#f59e0b', '#10b981', '#8b5cf6', '#ec4899'];

export interface CustomChartConfig {
  id: string;
  title: string;
  chartType: string;
  xAxis: string;
  yAxis: string;
  aggregation: string;
  data: Record<string, unknown>[];
}

interface Props {
  config: CustomChartConfig;
  onRemove?: () => void;
}

export const CustomChartWidget: React.FC<Props> = ({ config, onRemove }) => {
  const { title, chartType, xAxis, yAxis, aggregation, data } = config;
  const activeY = aggregation === 'count' && !yAxis ? `${xAxis}_count` : yAxis;

  const renderChart = () => {
    if (chartType === 'bar') return (
      <BarChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
        <defs>
          <linearGradient id={`colorRed-${config.id}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="#ef4444" stopOpacity={1}/>
            <stop offset="95%" stopColor="#b91c1c" stopOpacity={0.8}/>
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke="#27272a" vertical={false} />
        <XAxis dataKey={xAxis} stroke="#71717a" fontSize={10} tick={{fill: '#a1a1aa'}} tickLine={false} />
        <YAxis stroke="#71717a" fontSize={10} tick={{fill: '#a1a1aa'}} tickLine={false} />
        <Tooltip cursor={{fill: '#27272a', opacity: 0.4}} contentStyle={{ backgroundColor: '#09090b', borderColor: '#27272a', borderRadius: '12px', color: '#f4f4f5' }} />
        <Legend verticalAlign="top" height={24} wrapperStyle={{ paddingBottom: '10px', fontSize: '12px' }} />
        <Bar dataKey={activeY} fill={`url(#colorRed-${config.id})`} radius={[4, 4, 0, 0]} maxBarSize={40} name={`${activeY.replace('_count', '')} (${aggregation})`} />
      </BarChart>
    );
    if (chartType === 'line') return (
      <LineChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#27272a" vertical={false} />
        <XAxis dataKey={xAxis} stroke="#71717a" fontSize={10} tick={{fill: '#a1a1aa'}} tickLine={false} />
        <YAxis stroke="#71717a" fontSize={10} tick={{fill: '#a1a1aa'}} tickLine={false} />
        <Tooltip contentStyle={{ backgroundColor: '#09090b', borderColor: '#27272a', borderRadius: '12px', color: '#f4f4f5' }} />
        <Legend verticalAlign="top" height={24} wrapperStyle={{ paddingBottom: '10px', fontSize: '12px' }} />
        <Line type="monotone" dataKey={activeY} stroke="#ef4444" strokeWidth={3} dot={{ r: 3, fill: '#18181b', strokeWidth: 2 }} activeDot={{ r: 6, fill: '#ef4444', stroke: '#fff' }} name={`${activeY.replace('_count', '')} (${aggregation})`} />
      </LineChart>
    );
    if (chartType === 'area') return (
      <AreaChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
        <defs>
          <linearGradient id={`colorAreaRed-${config.id}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="#ef4444" stopOpacity={0.6}/>
            <stop offset="95%" stopColor="#ef4444" stopOpacity={0}/>
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke="#27272a" vertical={false} />
        <XAxis dataKey={xAxis} stroke="#71717a" fontSize={10} tick={{fill: '#a1a1aa'}} tickLine={false} />
        <YAxis stroke="#71717a" fontSize={10} tick={{fill: '#a1a1aa'}} tickLine={false} />
        <Tooltip contentStyle={{ backgroundColor: '#09090b', borderColor: '#27272a', borderRadius: '12px', color: '#f4f4f5' }} />
        <Legend verticalAlign="top" height={24} wrapperStyle={{ paddingBottom: '10px', fontSize: '12px' }} />
        <Area type="monotone" dataKey={activeY} stroke="#ef4444" strokeWidth={2} fillOpacity={1} fill={`url(#colorAreaRed-${config.id})`} name={`${activeY.replace('_count', '')} (${aggregation})`} />
      </AreaChart>
    );
    if (chartType === 'scatter') return (
      <ScatterChart margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#27272a" />
        <XAxis type="category" dataKey={xAxis} name={xAxis} stroke="#71717a" fontSize={10} tick={{fill: '#a1a1aa'}} tickMargin={10} />
        <YAxis type="number" dataKey={activeY} name={activeY} stroke="#71717a" fontSize={10} tick={{fill: '#a1a1aa'}} />
        <Tooltip cursor={{ strokeDasharray: '3 3', stroke: '#52525b' }} contentStyle={{ backgroundColor: '#09090b', borderColor: '#27272a', borderRadius: '12px', color: '#f4f4f5' }} />
        <Legend verticalAlign="top" height={24} wrapperStyle={{ paddingBottom: '10px', fontSize: '12px' }} />
        <Scatter name="Veri Noktaları" data={data} fill="#3b82f6" />
      </ScatterChart>
    );

    const chartData = data.map(item => ({
      ...item,
      [activeY]: Number(item[activeY] as number | string) || 0
    }));

    const pieTotal = chartData.reduce((sum, item) => sum + (item[activeY] as number), 0);

    return (
      <PieChart margin={{ top: 0, right: 0, bottom: 20, left: 0 }}>
        <Pie data={chartData} dataKey={activeY} nameKey={xAxis} cx="50%" cy="50%" innerRadius={60} outerRadius={100} paddingAngle={3}>
          {chartData.map((_, index) => (
            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} stroke="rgba(0,0,0,0.1)" strokeWidth={1} />
          ))}
        </Pie>
        <Tooltip 
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          formatter={(value: any, name: any) => {
            const numericValue = Number(value);
            const percent = pieTotal > 0 ? (numericValue / pieTotal) * 100 : 0;
            return [`${numericValue} (%${percent.toFixed(1)})`, name];
          }}
          contentStyle={{ backgroundColor: '#09090b', borderColor: '#27272a', borderRadius: '12px', color: '#f4f4f5' }} 
          itemStyle={{ color: '#f4f4f5' }} 
        />
        <Legend verticalAlign="bottom" height={24} wrapperStyle={{ paddingTop: '20px', fontSize: '12px' }} />
      </PieChart>
    );
  };

  return (
    <div className="bg-[#18181b] border border-slate-200 dark:border-zinc-800/80 rounded-2xl p-4 shadow-xl space-y-3 flex flex-col h-full min-h-[320px]">
      <div className="flex items-center justify-between border-b border-zinc-800/50 pb-2">
        <h3 className="text-sm font-bold text-slate-800 dark:text-slate-200 flex items-center gap-2 truncate">
          <Activity className="w-4 h-4 text-red-500 shrink-0" />
          <span className="truncate">{title}</span>
        </h3>
        {onRemove && (
          <button onClick={onRemove} className="text-slate-500 hover:text-red-400 transition-colors p-1 rounded-md hover:bg-white/5" title="Grafiği Kaldır">
            <X className="w-3.5 h-3.5" />
          </button>
        )}
      </div>
      <div className="w-full flex-1 min-h-0">
        <ResponsiveContainer width="100%" height="100%">
          {renderChart()}
        </ResponsiveContainer>
      </div>
    </div>
  );
};
