import React from 'react';
import { Settings, Server, Cpu, ShieldCheck, Moon, Sun } from 'lucide-react';
import { useSettingsStore } from '../store/useSettingsStore';

export const SettingsPage: React.FC = () => {
  const { theme, setTheme, llmModel, setLlmModel } = useSettingsStore();

  const toggleTheme = () => {
    setTheme(theme === 'dark' ? 'light' : 'dark');
    // Not: Tam light mode desteği için tüm component'lerde dark: prefix'lerinin eklenmesi gerekir.
    // Bu ayar şu an temel altyapıyı sağlar.
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto pb-10">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
          <Settings className="w-6 h-6 text-blue-500" />
          Ayarlar & Sistem Kontrolü
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
          Uygulama tercihlerini ve analiz motoru ayarlarını yapılandırın.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-8">
        {/* Görünüm & Tema */}
        <div className="bg-slate-100 dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 rounded-xl p-6 relative overflow-hidden group hover:border-slate-300 dark:border-zinc-700 transition-colors">
          <div className="flex items-center gap-3 mb-6">
            <div className="bg-indigo-500/10 p-2 rounded-lg">
              {theme === 'dark' ? <Moon className="w-5 h-5 text-indigo-400" /> : <Sun className="w-5 h-5 text-indigo-400" />}
            </div>
            <h2 className="text-base font-bold text-slate-800 dark:text-slate-200">Görünüm Ayarları</h2>
          </div>
          
          <div className="space-y-5">
            <div className="flex justify-between items-center border-b border-slate-300 dark:border-zinc-800/80 pb-3">
              <div>
                <span className="text-sm font-medium text-slate-700 dark:text-slate-300 block">Tema Seçimi</span>
                <span className="text-xs text-slate-500">Koyu veya açık görünüm arasında geçiş yapın</span>
              </div>
              <button 
                onClick={toggleTheme}
                className="flex items-center gap-2 bg-slate-100 dark:bg-zinc-800 hover:bg-slate-200 dark:hover:bg-zinc-700 text-slate-800 dark:text-slate-200 px-3 py-1.5 rounded-lg text-sm transition-colors border border-slate-300 dark:border-zinc-700"
              >
                {theme === 'dark' ? <><Sun className="w-4 h-4"/> Açık Mod</> : <><Moon className="w-4 h-4"/> Koyu Mod</>}
              </button>
            </div>
          </div>
        </div>

        {/* LLM Model Seçimi */}
        <div className="bg-slate-100 dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 rounded-xl p-6 relative overflow-hidden group hover:border-slate-300 dark:border-zinc-700 transition-colors">
          <div className="flex items-center gap-3 mb-6">
            <div className="bg-blue-500/10 p-2 rounded-lg">
              <Cpu className="w-5 h-5 text-blue-400" />
            </div>
            <h2 className="text-base font-bold text-slate-800 dark:text-slate-200">Dil Modeli (LLM) Tercihi</h2>
          </div>
          
          <div className="space-y-4">
            <div className="flex flex-col gap-2 border-b border-slate-200 dark:border-zinc-800/80 pb-4">
              <label className="text-sm font-medium text-slate-700 dark:text-slate-300 block">Aktif Model</label>
              <select 
                value={llmModel}
                onChange={(e) => setLlmModel(e.target.value)}
                className="bg-white dark:bg-zinc-950 border border-slate-300 dark:border-zinc-700 text-slate-800 dark:text-slate-200 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block w-full p-2.5 outline-none"
              >
                <option value="qwen2.5:3b">Qwen 2.5 (3B) - Hızlı & Optimizeli</option>
                <option value="qwen2.5:7b">Qwen 2.5 (7B) - Dengeli</option>
                <option value="llama3:8b">Llama 3 (8B) - Detaylı Analiz</option>
                <option value="mistral">Mistral (7B) - Genel Kullanım</option>
              </select>
              <p className="text-xs text-slate-500 mt-1">Seçilen modelin sisteminizde (Ollama üzerinden) yüklü olması gerekmektedir.</p>
            </div>
            
            <div className="flex justify-between items-center pt-1">
              <span className="text-sm text-slate-500 dark:text-slate-400">Bağlantı Durumu</span>
              <span className="text-xs font-bold text-emerald-400 flex items-center gap-1.5 bg-emerald-500/10 px-2 py-1 rounded">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
                Bağlı (Localhost:11434)
              </span>
            </div>
          </div>
        </div>

        {/* System Resources */}
        <div className="bg-slate-100 dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 rounded-xl p-6 relative overflow-hidden group hover:border-slate-300 dark:border-zinc-700 transition-colors md:col-span-2">
          <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
            <Server className="w-32 h-32 text-teal-500" />
          </div>
          <div className="flex items-center gap-3 mb-6">
            <div className="bg-teal-500/10 p-2 rounded-lg">
              <Server className="w-5 h-5 text-teal-400" />
            </div>
            <h2 className="text-base font-bold text-slate-800 dark:text-slate-200">Sistem Servisleri & Motorlar</h2>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-white dark:bg-zinc-950/50 p-4 rounded-lg border border-slate-200 dark:border-zinc-800/50">
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider block mb-2">Veri İşleme (Core)</span>
              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold text-slate-800 dark:text-slate-200">Pandas Engine</span>
                <span className="text-xs text-emerald-400 font-medium">Aktif</span>
              </div>
            </div>
            <div className="bg-white dark:bg-zinc-950/50 p-4 rounded-lg border border-slate-200 dark:border-zinc-800/50">
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider block mb-2">Makine Öğrenmesi</span>
              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold text-slate-800 dark:text-slate-200">Scikit-Learn</span>
                <span className="text-xs text-emerald-400 font-medium">Aktif</span>
              </div>
            </div>
            <div className="bg-white dark:bg-zinc-950/50 p-4 rounded-lg border border-slate-200 dark:border-zinc-800/50">
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider block mb-2">Zaman Serisi</span>
              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold text-slate-800 dark:text-slate-200">Prophet / XGBoost</span>
                <span className="text-xs text-emerald-400 font-medium">Hazır</span>
              </div>
            </div>
          </div>
        </div>

      </div>
      
      {/* Gizlilik ve Veri Güvenliği */}
      <div className="bg-slate-100 dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 rounded-xl p-6 mt-6 flex items-start gap-4">
        <div className="bg-emerald-500/10 p-3 rounded-full mt-1 shrink-0">
          <ShieldCheck className="w-6 h-6 text-emerald-500" />
        </div>
        <div>
          <h3 className="text-base font-bold text-slate-800 dark:text-slate-200 mb-2">Veri Güvenliği ve Yerel İşleme</h3>
          <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
            Sisteme yüklenen tüm veri setleri, analizler ve yapay zeka çıkarımları tamamen yerel ağınızda / makinenizde işlenir. 
            Hiçbir veri dışarıya (bulut sunuculara veya 3. parti API'lara) aktarılmaz.
          </p>
        </div>
      </div>
    </div>
  );
};
