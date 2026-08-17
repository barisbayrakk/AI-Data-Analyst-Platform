import React from 'react';
import { CategoryChart } from '../dashboard/CategoryChart';
import { TopItemsChart } from '../dashboard/TopItemsChart';
import { CorrelationMatrix } from '../dashboard/CorrelationMatrix';
import { AnomalyChart } from '../dashboard/AnomalyChart';
import { ForecastChart } from '../dashboard/ForecastChart';
import { ClusterScatterChart } from '../dashboard/ClusterScatterChart';
import { EDAData, AnomalyResult, ForecastResult, DataQualityResult, AIInsightsResult, ProfileData } from '../../types';

interface AcademicReportProps {
  datasetName: string;
  profileData: ProfileData | null;
  edaData: EDAData | null;
  qualityData: DataQualityResult | null;
  anomalyData: AnomalyResult | null;
  forecastData: ForecastResult | null;
  clusterData: any | null; // eslint-disable-line @typescript-eslint/no-explicit-any
  aiData: AIInsightsResult | null;
}

export const AcademicReport: React.FC<AcademicReportProps> = ({
  datasetName,
  profileData,
  edaData,
  qualityData,
  anomalyData,
  forecastData,
  clusterData,
  aiData
}) => {
  const currentDate = new Date().toLocaleDateString('tr-TR');

  // Helper for identifying best categorical column for charts
  let bestCatCol = edaData?.categorical_cols?.[0];
  let secondBestCatCol = edaData?.categorical_cols?.[1];

  if (edaData && profileData) {
    const validCatCols = edaData.categorical_cols.filter(col => {
      const summary = edaData.categorical_summary[col];
      const maxRows = profileData.overview.row_count || 1000;
      return summary.unique_count < maxRows * 0.5 && summary.unique_count > 1;
    });
    
    if (validCatCols.length > 0) {
      const sortedCols = validCatCols.sort((a, b) => edaData.categorical_summary[a].unique_count - edaData.categorical_summary[b].unique_count);
      bestCatCol = sortedCols[0];
      if (sortedCols.length > 1) {
        secondBestCatCol = sortedCols[1];
      }
    }
  }

  const catData = bestCatCol ? edaData?.categorical_summary[bestCatCol]?.top_categories : [];
  const secondCatData = secondBestCatCol ? edaData?.categorical_summary[secondBestCatCol]?.top_categories : [];

  const productLineCol = edaData?.categorical_cols.find(c => c.toLowerCase() === 'product line') || 
                         edaData?.categorical_cols.find(c => c.toLowerCase().includes('product'));
  const productLineData = productLineCol ? edaData?.categorical_summary[productLineCol]?.top_categories : null;

  return (
    <div className="academic-report text-black bg-white" style={{ width: '210mm', padding: '20mm', fontFamily: 'Times New Roman, serif', color: '#000' }}>
      
      {/* BAŞLIK SAYFASI / ÖZET */}
      <div className="text-center mb-16">
        <h1 className="text-3xl font-bold mb-4">VERİ ANALİZİ RAPORU</h1>
        <h2 className="text-xl italic text-gray-700 mb-8">{datasetName}</h2>
        
        <div className="mt-20">
          <p className="font-bold">Oluşturan:</p>
          <p>AI Data Analyst Sistemi</p>
          <p className="mt-4 font-bold">Tarih:</p>
          <p>{currentDate}</p>
        </div>
      </div>

      <div className="mb-12">
        <h3 className="text-xl font-bold mb-3 border-b border-black pb-1">Özet (Abstract)</h3>
        <p className="text-justify leading-relaxed">
          Bu rapor, <strong>{datasetName}</strong> adlı veri seti üzerinde gerçekleştirilen otomatik veri profilleme, kalite değerlendirmesi, keşifsel veri analizi (EDA) ve makine öğrenmesi uygulamalarının bulgularını sunmaktadır. Analiz kapsamında veri setinin genel yapısı incelenmiş, istatistiksel dağılımlar çıkarılmış ve ileri düzey yapay zeka (LLM) destekli içgörüler üretilmiştir.
        </p>
      </div>

      {/* 1. VERİ PROFİLİ VE KALİTESİ */}
      <div className="mb-12">
        <h3 className="text-xl font-bold mb-4 border-b border-black pb-1">1. Veri Profili ve Kalitesi</h3>
        
        {profileData && (
          <div className="mb-6">
            <p className="mb-2">Veri setine ait temel boyutsal metrikler aşağıda sunulmuştur:</p>
            <ul className="list-disc pl-6 mb-4">
              <li><strong>Toplam Kayıt (Satır):</strong> {profileData.overview.row_count.toLocaleString()}</li>
              <li><strong>Özellik (Sütun) Sayısı:</strong> {profileData.overview.column_count}</li>
              <li><strong>Eksik Değerler:</strong> {profileData.overview.total_missing.toLocaleString()}</li>
              <li><strong>Yinelenen Satırlar:</strong> {profileData.overview.duplicate_rows.toLocaleString()}</li>
            </ul>
          </div>
        )}

        {qualityData && (
          <div className="mb-6">
            <p className="mb-2"><strong>Genel Kalite Skoru:</strong> {qualityData.quality_score}/100</p>
            {qualityData.issues.length > 0 && (
              <>
                <p className="mb-2">Tespit Edilen Kalite Sorunları:</p>
                <ul className="list-disc pl-6">
                  {qualityData.issues.map((issue, idx) => (
                    <li key={idx} className="text-sm">{issue.description} ({issue.severity})</li>
                  ))}
                </ul>
              </>
            )}
          </div>
        )}
      </div>

      <div className="html2pdf__page-break"></div>

      {/* 2. KEŞİFSEL VERİ ANALİZİ (EDA) */}
      <div className="mb-12">
        <h3 className="text-xl font-bold mb-4 border-b border-black pb-1">2. Keşifsel Veri Analizi (EDA)</h3>
        
        <p className="mb-6 text-justify leading-relaxed">
          Keşifsel veri analizi aşamasında kategorik değişkenlerin dağılımları ve sayısal özelliklerin birbirleriyle olan ilişkileri incelenmiştir.
        </p>

        {productLineData && productLineData.length > 0 && (
          <div className="mb-10 page-break-inside-avoid">
            <h4 className="text-lg font-bold mb-4">2.1. Ürün Kategorisi Dağılımı</h4>
            <div className="w-full h-72 my-4">
              <CategoryChart data={productLineData} title={`${productLineCol} Dağılımı`} />
            </div>
            <p className="text-sm text-center italic mt-2 text-gray-600">Şekil 1: Öne çıkan ürün/hizmet grubunun oransal dağılımı.</p>
          </div>
        )}

        {catData && catData.length > 0 && (
          <div className="mb-10 page-break-inside-avoid">
            <h4 className="text-lg font-bold mb-4">2.2. Kategorik Dağılımlar</h4>
            <div className="w-full h-72 my-4">
              <CategoryChart data={catData} title={`${bestCatCol} Dağılımı`} />
            </div>
            <p className="text-sm text-center italic mt-2 text-gray-600">Şekil 2: En belirgin diğer kategorik değişkenin oransal dağılımı.</p>
          </div>
        )}

        {secondCatData && secondCatData.length > 0 && (
          <div className="mb-10 page-break-inside-avoid">
            <h4 className="text-lg font-bold mb-4">2.3. Frekans Analizi</h4>
            <div className="w-full h-72 my-4">
              <TopItemsChart data={secondCatData} title={`En Sık Görülenler (${secondBestCatCol})`} />
            </div>
            <p className="text-sm text-center italic mt-2 text-gray-600">Şekil 3: Sıklık tabanlı çubuk grafiği (Bar Chart) gösterimi.</p>
          </div>
        )}

        {edaData?.correlation?.matrix && (
          <div className="mb-10 page-break-inside-avoid">
            <h4 className="text-lg font-bold mb-4">2.4. Korelasyon Matrisi</h4>
            <div className="w-full h-auto min-h-72 my-4">
              <CorrelationMatrix columns={edaData.correlation.columns} matrix={edaData.correlation.matrix} />
            </div>
            <p className="text-sm text-center italic mt-2 text-gray-600">Şekil 4: Sayısal değişkenler arası Pearson korelasyon katsayıları ısı haritası (Heatmap).</p>
          </div>
        )}
      </div>

      {/* 3. İLERİ ANALİZ (ANOMALİ VE TAHMİN) */}
      {(anomalyData || forecastData || clusterData) && (
        <>
          <div className="html2pdf__page-break"></div>
          <div className="mb-12">
            <h3 className="text-xl font-bold mb-4 border-b border-black pb-1">3. İleri Düzey Analitik</h3>

            {anomalyData && anomalyData.chart_data && anomalyData.chart_data.length > 0 && (
              <div className="mb-10 page-break-inside-avoid">
                <h4 className="text-lg font-bold mb-2">3.1. Anomali Tespiti</h4>
                <p className="mb-4 text-justify">
                  Isolation Forest algoritması kullanılarak veri setindeki aykırı değerler tespit edilmiştir. Toplam <strong>{anomalyData.summary.anomaly_count}</strong> adet anomali bulunmuştur (Anomali Oranı: %{(anomalyData.summary.anomaly_rate * 100).toFixed(2)}).
                </p>
                <div className="w-full h-72 my-4">
                  <AnomalyChart data={anomalyData.chart_data} anomalies={anomalyData.anomalies} />
                </div>
                <p className="text-sm text-center italic mt-2 text-gray-600">Şekil 5: İlk iki temel bileşen (PCA) ekseninde normal ve anomali veri noktalarının dağılımı.</p>
              </div>
            )}

            {forecastData && (
              <div className="mb-10 page-break-inside-avoid">
                <h4 className="text-lg font-bold mb-2">3.2. Zaman Serisi Tahminlemesi</h4>
                <p className="mb-4 text-justify">
                  Geçmiş verilere dayalı olarak 30 günlük bir gelecek projeksiyonu oluşturulmuştur. Tahmin süreci için <strong>{forecastData.model_comparison.find((m) => m.is_best)?.model_name || "En İyi Model"}</strong> seçilmiştir.
                </p>
                <div className="w-full h-72 my-4">
                  <ForecastChart 
                    historical={forecastData.historical.map((h) => ({ date: h.date, value: h.actual_value }))} 
                    forecast={forecastData.forecast} 
                  />
                </div>
                <p className="text-sm text-center italic mt-2 text-gray-600">Şekil 6: Geçmiş gerçekleşen değerler (mavi) ve gelecek öngörüleri (turuncu).</p>
              </div>
            )}

            {clusterData?.sample_data && (
              <div className="mb-10 page-break-inside-avoid">
                <h4 className="text-lg font-bold mb-2">3.3. Segmentasyon (Kümeleme)</h4>
                <p className="mb-4 text-justify">
                  K-Means algoritması ile veri setindeki gözlemler karakteristik benzerliklerine göre gruplandırılmıştır.
                </p>
                <div className="w-full h-80 my-4">
                  <ClusterScatterChart data={clusterData} />
                </div>
                <p className="text-sm text-center italic mt-2 text-gray-600">Şekil 7: Çok boyutlu verinin PCA ile küçültülmesi ve kümelerin görselleşmesi.</p>
              </div>
            )}
          </div>
        </>
      )}

      {/* 4. AI İÇGÖRÜLERİ VE SONUÇ */}
      {aiData?.available && (
        <>
          <div className="html2pdf__page-break"></div>
          <div className="mb-12">
            <h3 className="text-xl font-bold mb-4 border-b border-black pb-1">4. AI İçgörüleri ve Stratejik Öneriler</h3>
            
            <p className="mb-6 text-justify leading-relaxed">
              Bu bölümde, veri istatistikleri ve model sonuçları Büyük Dil Modeli (LLM) tarafından yorumlanmış ve yapısal içgörülere dönüştürülmüştür.
            </p>

            <h4 className="text-lg font-bold mb-2">4.1. Önemli Bulgular (Insights)</h4>
            <ul className="list-disc pl-6 mb-8 space-y-2">
              {aiData.insights.map((insight, idx) => (
                <li key={idx} className="text-justify leading-relaxed">{insight}</li>
              ))}
            </ul>

            <h4 className="text-lg font-bold mb-2">4.2. Öneriler (Recommendations)</h4>
            <ul className="list-disc pl-6 mb-4 space-y-2">
              {aiData.recommendations.map((rec, idx) => (
                <li key={idx} className="text-justify leading-relaxed">{rec}</li>
              ))}
            </ul>
          </div>
        </>
      )}

      {/* FOOTER BİLGİSİ */}
      <div className="mt-16 text-center text-sm text-gray-500 border-t border-gray-300 pt-4">
        <p>AI Data Analyst Tarafından Otomatik Üretilmiştir. - {new Date().getFullYear()}</p>
      </div>

    </div>
  );
};
