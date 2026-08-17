/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useState } from 'react';
import { FileText, Download, FileSpreadsheet, PieChart, Info, Loader2 } from 'lucide-react';
import { useDatasetStore } from '../store/useDatasetStore';
import { useSettingsStore } from '../store/useSettingsStore';
import { downloadCSV, generateAcademicPDF, generateChartsZIP } from '../services/exportService';
import { getEDAData, getDataQuality, getAnomalies, getForecast, getClusteringData, getAIInsights } from '../services/api';
import { CategoryChart } from '../components/dashboard/CategoryChart';
import { TopItemsChart } from '../components/dashboard/TopItemsChart';
import { CorrelationMatrix } from '../components/dashboard/CorrelationMatrix';
import { AnomalyChart } from '../components/dashboard/AnomalyChart';
import { ForecastChart } from '../components/dashboard/ForecastChart';
import { ClusterScatterChart } from '../components/dashboard/ClusterScatterChart';
import { AcademicReport } from '../components/reports/AcademicReport';

export const ReportsPage: React.FC = () => {
  const { activeDataset, profileData } = useDatasetStore();
  const { llmModel } = useSettingsStore();
  const [loadingType, setLoadingType] = useState<string | null>(null);
  const [reportData, setReportData] = useState<any>(null);

  const handleDownload = async (type: string) => {
    if (!activeDataset) return;
    
    setLoadingType(type);
    try {
      if (type === 'PDF Dashboard') {
        const id = activeDataset.dataset_id;
        
        // Timeout helper to avoid infinite hanging on AI Insights
        const withTimeout = (promise: Promise<any>, ms: number) => {
          return Promise.race([
            promise,
            new Promise((_, reject) => setTimeout(() => reject(new Error('Timeout')), ms))
          ]);
        };

        // Fetch all required data for the academic report
        const [edaRes, qRes, anomRes, fcRes, aiRes, clusterRes] = await Promise.allSettled([
          getEDAData(id),
          getDataQuality(id),
          getAnomalies(id),
          getForecast(id),
          withTimeout(getAIInsights(id, llmModel), 15000), // 15 seconds max wait for AI
          getClusteringData(id, 3)
        ]);

        const fetchedData = {
          edaData: edaRes.status === 'fulfilled' && edaRes.value.success ? edaRes.value.data : null,
          qualityData: qRes.status === 'fulfilled' && qRes.value.success ? qRes.value.data : null,
          anomalyData: anomRes.status === 'fulfilled' && anomRes.value.success ? anomRes.value.data : null,
          forecastData: fcRes.status === 'fulfilled' && fcRes.value.success ? fcRes.value.data : null,
          aiData: aiRes.status === 'fulfilled' && aiRes.value.success ? aiRes.value.data : null,
          clusterData: clusterRes.status === 'fulfilled' && clusterRes.value.success ? clusterRes.value.data : null,
        };

        setReportData(fetchedData);

        // Wait for React to render the hidden component and for Recharts animations to finish
        await new Promise(resolve => setTimeout(resolve, 1500));

        await generateAcademicPDF('academic-report-container', activeDataset.filename);
        
        // Clean up
        setReportData(null);
      } else if (type === 'Temizlenmiş CSV') {
        await downloadCSV(activeDataset.dataset_id, activeDataset.filename);
      } else if (type === 'Grafik PNG') {
        const id = activeDataset.dataset_id;
        
        const [edaRes, anomRes, fcRes, clusterRes] = await Promise.allSettled([
          getEDAData(id),
          getAnomalies(id),
          getForecast(id),
          getClusteringData(id, 3)
        ]);

        const fetchedData = {
          edaData: edaRes.status === 'fulfilled' && edaRes.value.success ? edaRes.value.data : null,
          anomalyData: anomRes.status === 'fulfilled' && anomRes.value.success ? anomRes.value.data : null,
          forecastData: fcRes.status === 'fulfilled' && fcRes.value.success ? fcRes.value.data : null,
          clusterData: clusterRes.status === 'fulfilled' && clusterRes.value.success ? clusterRes.value.data : null,
        };

        setReportData(fetchedData);
        // Wait for Recharts to render
        await new Promise(resolve => setTimeout(resolve, 1500));

        await generateChartsZIP('hidden-export-charts', activeDataset.filename);
        
        setReportData(null);
      }
    } catch (error: any) {
      console.error("Download Error:", error);
      alert(`Dışa aktarma sırasında bir hata oluştu: ${error?.message || error}`);
    } finally {
      setLoadingType(null);
    }
  };

  const edaData = reportData?.edaData;
  const productLineCol = edaData?.categorical_cols.find((c: any) => c.toLowerCase() === 'product line') || 
                         edaData?.categorical_cols.find((c: any) => c.toLowerCase().includes('product'));
  const productLineData = productLineCol ? edaData?.categorical_summary[productLineCol]?.top_categories : null;
  
  let bestCatCol = edaData?.categorical_cols[0];
  let secondBestCatCol = null;

  if (edaData) {
    const validCatCols = edaData.categorical_cols.filter((col: any) => {
      if (productLineCol && col === productLineCol) return false;
      const summary = edaData.categorical_summary[col];
      const maxRows = profileData?.overview?.row_count || 1000;
      return summary.unique_count < maxRows * 0.5 && summary.unique_count > 1;
    });
    
    if (validCatCols.length > 0) {
      const sortedCols = validCatCols.sort((a: any, b: any) => edaData.categorical_summary[a].unique_count - edaData.categorical_summary[b].unique_count);
      bestCatCol = sortedCols[0];
      if (sortedCols.length > 1) {
        secondBestCatCol = sortedCols[1];
      }
    }
  }
  
  const catData = bestCatCol ? edaData?.categorical_summary[bestCatCol]?.top_categories : [];
  const secondCatData = secondBestCatCol ? edaData?.categorical_summary[secondBestCatCol]?.top_categories : [];

  return (
    <div className="space-y-6 max-w-5xl mx-auto pb-10">
      <div>
        <h1 className="text-2xl font-bold text-slate-100 flex items-center gap-2">
          <FileText className="w-6 h-6 text-blue-500" />
          Raporlar & Çıktılar
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
          Analiz sonuçlarınızı çeşitli formatlarda dışa aktarın ve raporlayın.
        </p>
      </div>

      {!activeDataset ? (
        <div className="bg-slate-50 dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 rounded-xl p-12 text-center">
          <div className="mx-auto w-16 h-16 bg-slate-100 dark:bg-zinc-800 rounded-full flex items-center justify-center mb-4">
            <FileText className="w-8 h-8 text-slate-400 dark:text-slate-500" />
          </div>
          <h2 className="text-lg font-bold text-slate-800 dark:text-slate-200 mb-2">Henüz Veri Yüklenmedi</h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 max-w-md mx-auto">
            Rapor oluşturabilmek için lütfen sol menüden veri yükleme sayfasına giderek bir veri seti yükleyin veya önceki analizlerinizi açın.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mt-8">
          
          {/* PDF Dashboard Report */}
          <div className="bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 rounded-xl p-6 hover:border-red-500/50 transition-colors flex flex-col h-full shadow-sm">
            <div className="w-12 h-12 bg-red-100 dark:bg-red-500/20 text-red-600 dark:text-red-400 rounded-lg flex items-center justify-center mb-4">
              <FileText className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-semibold text-slate-800 dark:text-slate-200 mb-2">Analiz Raporu (PDF)</h3>
            <p className="text-sm text-slate-500 dark:text-slate-400 mb-6 flex-grow">
              Tüm tablolar, grafikler ve AI içgörüleriyle birlikte kapsamlı veri analizi raporunu indirir.
            </p>
            <button
              onClick={() => handleDownload('PDF Dashboard')}
              disabled={loadingType !== null}
              className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg text-sm font-medium transition-colors disabled:opacity-50"
            >
              {loadingType === 'PDF Dashboard' ? (
                <><Loader2 className="w-4 h-4 animate-spin" /> Rapor Oluşturuluyor...</>
              ) : (
                <><Download className="w-4 h-4" /> PDF Olarak İndir</>
              )}
            </button>
          </div>

          {/* Cleaned CSV Export */}
          <div className="bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 rounded-xl p-6 hover:border-emerald-500/50 transition-colors flex flex-col h-full shadow-sm">
            <div className="w-12 h-12 bg-emerald-100 dark:bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 rounded-lg flex items-center justify-center mb-4">
              <FileSpreadsheet className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-semibold text-slate-800 dark:text-slate-200 mb-2">Temizlenmiş Veri Seti</h3>
            <p className="text-sm text-slate-500 dark:text-slate-400 mb-6 flex-grow">
              Uygulanan tüm ön işleme adımları ve veri temizliği işlemlerinden sonraki veriyi CSV olarak dışa aktarır.
            </p>
            <button
              onClick={() => handleDownload('Temizlenmiş CSV')}
              disabled={loadingType !== null}
              className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-sm font-medium transition-colors disabled:opacity-50"
            >
              {loadingType === 'Temizlenmiş CSV' ? (
                <><Loader2 className="w-4 h-4 animate-spin" /> İndiriliyor...</>
              ) : (
                <><Download className="w-4 h-4" /> CSV İndir</>
              )}
            </button>
          </div>

          {/* Charts & Graphics ZIP */}
          <div className="bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 rounded-xl p-6 hover:border-purple-500/50 transition-colors flex flex-col h-full shadow-sm">
            <div className="w-12 h-12 bg-purple-100 dark:bg-purple-500/20 text-purple-600 dark:text-purple-400 rounded-lg flex items-center justify-center mb-4">
              <PieChart className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-semibold text-slate-800 dark:text-slate-200 mb-2">Grafik Paketi (ZIP)</h3>
            <p className="text-sm text-slate-500 dark:text-slate-400 mb-6 flex-grow">
              Dashboard üzerindeki önemli grafikleri yüksek çözünürlüklü PNG resimleri halinde bir ZIP dosyasında toplayıp indirir.
            </p>
            <button
              onClick={() => handleDownload('Grafik PNG')}
              disabled={loadingType !== null}
              className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg text-sm font-medium transition-colors disabled:opacity-50"
            >
              {loadingType === 'Grafik PNG' ? (
                <><Loader2 className="w-4 h-4 animate-spin" /> Hazırlanıyor...</>
              ) : (
                <><Download className="w-4 h-4" /> Görselleri Arşivle (ZIP)</>
              )}
            </button>
          </div>

        </div>
      )}

      {/* Info Notice */}
      <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-900/50 rounded-xl p-4 mt-8 flex items-start gap-3">
        <Info className="w-5 h-5 text-blue-500 shrink-0 mt-0.5" />
        <div>
          <h4 className="text-sm font-semibold text-blue-800 dark:text-blue-300 mb-1">Dışa Aktarım Hakkında</h4>
          <p className="text-xs text-blue-700/80 dark:text-blue-400/80">
            Oluşturulan tüm PDF ve CSV raporları tarayıcınızın belleğinde üretilir ve anında indirilir. Verileriniz rapor oluşturma sürecinde hiçbir zaman harici bir sunucuya gönderilmez.
          </p>
        </div>
      </div>

      {/* Hidden Charts for Export */}
      {activeDataset && profileData && reportData && (
        <div id="hidden-export-charts" className="fixed top-[-9999px] left-[-9999px] w-[800px] pointer-events-none bg-zinc-950 p-8 space-y-8">
          
          {productLineData && (
            <div className="exportable-chart bg-[#18181b] p-8 mb-4 border border-zinc-800 rounded-xl">
              <h2 className="text-white text-xl font-bold mb-4">{`${productLineCol} Dağılımı`}</h2>
              <CategoryChart data={productLineData} title={`${productLineCol} Dağılımı`} />
            </div>
          )}
          
          {bestCatCol && (
            <div className="exportable-chart bg-[#18181b] p-8 mb-4 border border-zinc-800 rounded-xl">
              <h2 className="text-white text-xl font-bold mb-4">{`${bestCatCol} Dağılımı`}</h2>
              <CategoryChart data={catData || []} title={bestCatCol ? `${bestCatCol} Dağılımı` : 'Kategori Performansı'} />
            </div>
          )}
          
          {(catData || secondCatData) && (
            <div className="exportable-chart bg-[#18181b] p-8 mb-4 border border-zinc-800 rounded-xl">
              <h2 className="text-white text-xl font-bold mb-4">{secondBestCatCol ? `En Sık (${secondBestCatCol})` : 'En Çok Satan / Geçen'}</h2>
              <TopItemsChart data={(secondCatData && secondCatData.length > 0) ? secondCatData : (catData || [])} title={secondBestCatCol ? `En Sık (${secondBestCatCol})` : 'En Çok Satan / Geçen'} />
            </div>
          )}

          {reportData.edaData?.correlation?.matrix && (
            <div className="exportable-chart bg-[#18181b] p-8 mb-4 border border-zinc-800 rounded-xl h-[500px]">
              <h2 className="text-white text-xl font-bold mb-4">Korelasyon Matrisi</h2>
              <CorrelationMatrix columns={reportData.edaData.correlation.columns} matrix={reportData.edaData.correlation.matrix} />
            </div>
          )}

          {reportData.anomalyData?.chart_data && (
            <div className="exportable-chart bg-[#18181b] p-8 mb-4 border border-zinc-800 rounded-xl h-[400px]">
              <h2 className="text-white text-xl font-bold mb-4">Anomali Tespiti</h2>
              <AnomalyChart data={reportData.anomalyData.chart_data} anomalies={reportData.anomalyData.anomalies} />
            </div>
          )}

          {reportData.forecastData && (
            <div className="exportable-chart bg-[#18181b] p-8 mb-4 border border-zinc-800 rounded-xl h-[400px]">
              <h2 className="text-white text-xl font-bold mb-4">Zaman Serisi Tahmini (30 Gün)</h2>
              <ForecastChart 
                historical={reportData.forecastData.historical.map((h: any) => ({ date: h.date, value: h.actual_value }))} 
                forecast={reportData.forecastData.forecast} 
              />
            </div>
          )}

          {reportData.clusterData?.sample_data && (
            <div className="exportable-chart bg-[#18181b] p-8 mb-4 border border-zinc-800 rounded-xl h-[400px]">
              <h2 className="text-white text-xl font-bold mb-4">Kümeleme (Clustering)</h2>
              <ClusterScatterChart data={reportData.clusterData} />
            </div>
          )}

        </div>
      )}

      {/* Hidden Academic Report Container */}
      {reportData && (
        <div className="fixed top-[-10000px] left-[-10000px] opacity-0 pointer-events-none">
          <div id="academic-report-container">
            <AcademicReport
              datasetName={activeDataset?.filename || 'Rapor'}
              profileData={profileData}
              edaData={reportData.edaData}
              qualityData={reportData.qualityData}
              anomalyData={reportData.anomalyData}
              forecastData={reportData.forecastData}
              clusterData={reportData.clusterData}
              aiData={reportData.aiData}
            />
          </div>
        </div>
      )}

    </div>
  );
};
