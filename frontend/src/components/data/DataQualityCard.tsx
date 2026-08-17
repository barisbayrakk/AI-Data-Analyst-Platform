import React from 'react';
import { DataQualityResult } from '../../types';
import { ShieldCheck, AlertCircle, AlertTriangle, Info } from 'lucide-react';

interface DataQualityCardProps {
  qualityData: DataQualityResult;
}

export const DataQualityCard: React.FC<DataQualityCardProps> = ({ qualityData }) => {
  const { quality_score, status, issues, metrics } = qualityData;

  const getStatusBadge = () => {
    switch (status) {
      case 'excellent':
        return <span className="px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-xs font-semibold">Mükemmel Kalite</span>;
      case 'good':
        return <span className="px-2.5 py-1 rounded-full bg-blue-500/10 text-blue-400 border border-blue-500/20 text-xs font-semibold">İyi Kalite</span>;
      case 'moderate':
        return <span className="px-2.5 py-1 rounded-full bg-amber-500/10 text-amber-400 border border-amber-500/20 text-xs font-semibold">Orta Kalite</span>;
      default:
        return <span className="px-2.5 py-1 rounded-full bg-rose-500/10 text-rose-400 border border-rose-500/20 text-xs font-semibold">Düşük Kalite</span>;
    }
  };

  return (
    <div className="bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-800 rounded-xl p-6 shadow-lg space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-blue-600/10 border border-blue-500/20 flex items-center justify-center text-blue-400">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">Veri Kalitesi Skor Kartı</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Otomatik veri kalitesi denetimi ve puanlama</p>
          </div>
        </div>
        {getStatusBadge()}
      </div>

      {/* Skor Göstergesi */}
      <div className="flex items-center gap-6 bg-white dark:bg-slate-900/60 border border-slate-300 dark:border-slate-800/80 p-5 rounded-xl">
        <div className="text-center shrink-0">
          <div className="text-4xl font-extrabold text-slate-900 dark:text-slate-100 font-mono tracking-tight">
            {quality_score} <span className="text-sm font-normal text-slate-500">/ 100</span>
          </div>
          <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400 mt-1">Kalite Skoru</p>
        </div>

        <div className="h-12 w-px bg-slate-800 hidden md:block"></div>

        {/* Özet Metrikler */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 flex-1 text-xs">
          <div>
            <span className="text-slate-500 dark:text-slate-400 block">Eksik Veri Oranı</span>
            <span className="text-slate-800 dark:text-slate-200 font-semibold mt-0.5 block">%{metrics.missing_rate}</span>
          </div>
          <div>
            <span className="text-slate-500 dark:text-slate-400 block">Yinelenen Satır</span>
            <span className="text-slate-800 dark:text-slate-200 font-semibold mt-0.5 block">%{metrics.duplicate_rate}</span>
          </div>
          <div>
            <span className="text-slate-500 dark:text-slate-400 block">Sabit Sütunlar</span>
            <span className="text-slate-800 dark:text-slate-200 font-semibold mt-0.5 block">{metrics.constant_columns_count}</span>
          </div>
          <div>
            <span className="text-slate-500 dark:text-slate-400 block">Olası Aykırı Değer</span>
            <span className="text-slate-800 dark:text-slate-200 font-semibold mt-0.5 block">{metrics.outlier_count}</span>
          </div>
        </div>
      </div>

      {/* Tespit Edilen Sorunlar Listesi */}
      <div className="space-y-3">
        <h4 className="text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider">Tespit Edilen Kalite Bulguları</h4>
        {issues.length === 0 ? (
          <p className="text-xs text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 p-3 rounded-lg">
            Herhangi bir kritik veri kalitesi sorunu tespit edilmedi.
          </p>
        ) : (
          <div className="space-y-2">
            {issues.map((issue, idx) => (
              <div key={idx} className="flex items-start justify-between bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-800/60 p-3 rounded-lg text-xs">
                <div className="flex items-start gap-2.5">
                  {issue.severity === 'high' ? (
                    <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                  ) : issue.severity === 'medium' ? (
                    <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                  ) : (
                    <Info className="w-4 h-4 text-blue-400 shrink-0 mt-0.5" />
                  )}
                  <div>
                    <span className="font-semibold text-slate-800 dark:text-slate-200 mr-2">[{issue.category}]</span>
                    <span className="text-slate-500 dark:text-slate-400">{issue.description}</span>
                  </div>
                </div>
                {issue.deduction > 0 && (
                  <span className="text-rose-400 font-mono text-[11px] font-semibold shrink-0 ml-3">
                    -{issue.deduction} Puan
                  </span>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
