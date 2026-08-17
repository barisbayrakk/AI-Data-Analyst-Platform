import React from 'react';

interface CorrelationMatrixProps {
  columns: string[];
  matrix: number[][];
}

export const CorrelationMatrix: React.FC<CorrelationMatrixProps> = ({ columns, matrix }) => {
  if (!columns || columns.length < 2 || !matrix) {
    return (
      <div className="bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-800 rounded-xl p-6 text-center text-xs text-slate-500">
        Korelasyon matrisi için en az 2 sayısal sütun gereklidir.
      </div>
    );
  }

  // Korelasyon değerine göre renk katsayısı
  const getBgColor = (val: number) => {
    if (val === 1) return 'bg-blue-600 text-white font-bold';
    if (val > 0.7) return 'bg-blue-500/40 text-blue-200 font-semibold';
    if (val > 0.3) return 'bg-blue-500/20 text-blue-300';
    if (val > -0.3) return 'bg-white dark:bg-slate-900 text-slate-500 dark:text-slate-400';
    if (val > -0.7) return 'bg-purple-500/20 text-purple-300';
    return 'bg-purple-600/40 text-purple-200 font-semibold';
  };

  return (
    <div className="bg-[#18181b] border border-slate-200 dark:border-zinc-800/80 rounded-2xl p-4 shadow-xl space-y-3 flex flex-col h-full">
      <h3 className="text-sm font-bold text-slate-800 dark:text-slate-200">Korelasyon Matrisi (Pearson)</h3>

      <div className="inline-block min-w-full align-middle overflow-hidden">
        <table className="border-collapse text-xs">
          <thead>
            <tr>
              <th className="p-2 border border-slate-300 dark:border-slate-800 bg-white dark:bg-slate-900/80"></th>
              {columns.map((col, i) => (
                <th key={i} className="p-2 border border-slate-300 dark:border-slate-800 bg-white dark:bg-slate-900/80 font-medium text-slate-700 dark:text-slate-300 text-center truncate max-w-[100px]">
                  {col}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {columns.map((rowCol, rIdx) => (
              <tr key={rIdx}>
                <td className="p-2 border border-slate-300 dark:border-slate-800 bg-white dark:bg-slate-900/80 font-medium text-slate-700 dark:text-slate-300 truncate max-w-[100px]">
                  {rowCol}
                </td>
                {columns.map((_, cIdx) => {
                  const val = matrix[rIdx]?.[cIdx] ?? 0;
                  return (
                    <td
                      key={cIdx}
                      className={`p-2.5 border border-slate-300 dark:border-slate-800/80 text-center font-mono text-[11px] ${getBgColor(val)}`}
                      title={`${rowCol} & ${columns[cIdx]}: ${val}`}
                    >
                      {val.toFixed(2)}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
