import React from 'react';
import { HelpCircle, Upload, LayoutDashboard, Brain, FileText } from 'lucide-react';

export const HelpPage: React.FC = () => {
  return (
    <div className="space-y-6 max-w-4xl mx-auto pb-10">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
          <HelpCircle className="w-6 h-6 text-blue-500" />
          Kullanım Kılavuzu & Yardım
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
          Platformun yeteneklerini ve nasıl kullanılacağını öğrenin.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Veri Yükleme */}
        <div className="bg-slate-100 dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 rounded-xl p-5 shadow-lg space-y-3 hover:border-slate-300 dark:border-zinc-700 transition-colors">
          <div className="flex items-center gap-3">
            <div className="bg-blue-500/10 p-2 rounded-lg text-blue-400">
              <Upload className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-slate-800 dark:text-slate-200">1. Veri Yükleme</h3>
          </div>
          <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
            Sisteme <strong className="text-slate-700 dark:text-slate-300">.csv</strong> ve <strong className="text-slate-700 dark:text-slate-300">.xlsx</strong> formatındaki dosyaları yükleyebilirsiniz. Yükleme sonrası sistem veriyi otomatik olarak ayrıştırır ve standart bir formata getirir. Karakter kodlama sorunları (UTF-8, Windows-1254) otomatik olarak çözülür.
          </p>
        </div>

        {/* Genel Görünüm ve Grafikler */}
        <div className="bg-slate-100 dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 rounded-xl p-5 shadow-lg space-y-3 hover:border-slate-300 dark:border-zinc-700 transition-colors">
          <div className="flex items-center gap-3">
            <div className="bg-indigo-500/10 p-2 rounded-lg text-indigo-400">
              <LayoutDashboard className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-slate-800 dark:text-slate-200">2. Keşifçi Veri Analizi</h3>
          </div>
          <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
            <strong>Genel Görünüm:</strong> Veri setinin özet istatistikleri, sütun dağılımları ve korelasyon matrisi burada otomatik olarak oluşturulur. <br/><br/>
            <strong>Özel Grafikler:</strong> Seçtiğiniz X ve Y eksenlerine göre spesifik ilişkileri incelemek için bar, çizgi ve pasta grafikleri oluşturabilirsiniz.
          </p>
        </div>

        {/* Makine Öğrenmesi */}
        <div className="bg-slate-100 dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 rounded-xl p-5 shadow-lg space-y-3 hover:border-slate-300 dark:border-zinc-700 transition-colors">
          <div className="flex items-center gap-3">
            <div className="bg-emerald-500/10 p-2 rounded-lg text-emerald-400">
              <Brain className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-slate-800 dark:text-slate-200">3. Analitik Modeller</h3>
          </div>
          <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
            <strong>Kümeleme:</strong> Veri setindeki benzer kayıtları gruplar (K-Means).<br/>
            <strong>Anomali Tespiti:</strong> Standart dışı, aykırı değerleri tespit eder (Isolation Forest).<br/>
            <strong>Zaman Serisi:</strong> Veri setinde tarih sütunu bulunuyorsa, ileriye dönük tahminleme modelleri çalıştırılır.
          </p>
        </div>

        {/* NLP ve Metin Analizi */}
        <div className="bg-slate-100 dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 rounded-xl p-5 shadow-lg space-y-3 hover:border-slate-300 dark:border-zinc-700 transition-colors">
          <div className="flex items-center gap-3">
            <div className="bg-amber-500/10 p-2 rounded-lg text-amber-400">
              <FileText className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-slate-800 dark:text-slate-200">4. Metin Tabanlı Raporlama</h3>
          </div>
          <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
            Sistemdeki istatistiksel sonuçlar, Büyük Dil Modelleri (LLM) kullanılarak doğal dil metinlerine çevrilir. Analiz sonuçları üzerinden oluşturulan raporlar tamamen yerel ortamda üretilir ve veri gizliliği korunur.
          </p>
        </div>
      </div>

      <div className="bg-white dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800 rounded-xl p-6 mt-8">
        <h3 className="text-lg font-bold text-slate-800 dark:text-slate-200 mb-4">Sıkça Sorulan Sorular</h3>
        <div className="space-y-4">
          <div className="border-b border-slate-200 dark:border-zinc-800/80 pb-4">
            <h4 className="text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1">Veri yükleme işlemi nasıl yapılır?</h4>
            <p className="text-sm text-slate-500">Sol menüdeki "Veri Yükle & Yönet" sayfasını açın. Dosyanızı sürükle-bırak alanına taşıyarak veya dosya seçici üzerinden yükleyebilirsiniz.</p>
          </div>
          <div className="border-b border-slate-200 dark:border-zinc-800/80 pb-4">
            <h4 className="text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1">Eksik veri noktaları (NaN/Null) nasıl ele alınıyor?</h4>
            <p className="text-sm text-slate-500">Ön işleme aşamasında eksik veriler sayısal sütunlar için medyan, kategorik sütunlar için mod (en sık geçen değer) kullanılarak doldurulur.</p>
          </div>
          <div className="pb-4">
            <h4 className="text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1">Analiz sonuçları dışarı aktarılabilir mi?</h4>
            <p className="text-sm text-slate-500">Şu anda analiz sonuçları sadece arayüz üzerinden incelenebilmektedir. İlerleyen güncellemelerde PDF ve CSV dışa aktarma özellikleri eklenecektir.</p>
          </div>
        </div>
      </div>
    </div>
  );
};
