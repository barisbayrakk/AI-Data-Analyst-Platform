# 📊 AI Data Analyst Platform

Bu proje, yüklediğiniz veri setlerini otomatik olarak analiz eden, makine öğrenmesi modelleriyle geleceğe yönelik tahminler sunan ve anomali tespiti yapan gelişmiş bir **Yapay Zeka Destekli Veri Analiz** platformudur.

- Otomatik Keşifsel Veri Analizi (EDA)
- Makine Öğrenmesi ile Zaman Serisi Tahminleme
- İstatistiksel Anomali Tespiti
- Ollama tabanlı Yerel LLM ile Doğal Dilde Veri Sorgulama

---

## Özellikler

- **Dinamik Veri Yükleme:** CSV ve Excel formatındaki veri setlerini anında yükleyip işleme
- **Gelişmiş Dashboard:** Sürükle-bırak destekli, tamamen özelleştirilebilir interaktif veri panelleri
- **Otomatik Profil Çıkarma:** Eksik veri analizi, korelasyon matrisleri ve istatistiksel özetler
- **Tahminleme (Forecasting):** Geçmiş verilere dayanarak gelecek günlerin trend tahminleri
- **Anomali Tespiti:** Verilerdeki sıradışı hareketleri (outlier) otomatik tespit edip görselleştirme
- **AI Asistan:** Verilerinizi yorumlayan ve sorularınızı yanıtlayan entegre yapay zeka sohbet botu
- **Raporlama:** Akademik veya kurumsal formatlarda analiz raporu oluşturma

---

## Kullanılan Teknolojiler

| Teknoloji                 | Açıklama                                     |
| :------------------------ | :------------------------------------------- |
| **Python / FastAPI**      | Yüksek performanslı Backend API altyapısı    |
| **Pandas & Scikit-Learn** | Veri işleme, istatistik ve modelleme         |
| **React & TypeScript**    | Modern ve tip güvenli Frontend arayüzü       |
| **TailwindCSS**           | Şık ve esnek (Dark/Light) stil yönetimi      |
| **Zustand**               | Hızlı ve hafif Global State yönetimi         |
| **Recharts**              | İnteraktif veri görselleştirme grafikleri    |
| **Ollama**                | %100 Yerel, gizlilik odaklı LLM entegrasyonu |

---

## Uygulama Görselleri

### Gelişmiş Dashboard & Analiz

Veri setinizin özetini, yapay zeka entegreli sohbet botunu ve ana grafikleri tek ekranda inceleyin.

![Dashboard](images/dashboard.png)
<br/>
![Dashboard 2](images/dashboard2.png)

### AI Veri Asistanı (Ollama)

Verilerinizi doğal dilde sorgulayın, içgörüler edinin ve anında yanıtlar alın.

![AI Chatbot](images/chatbot.png)

### Özel Grafik Oluşturucu

Verilerinizden kendi belirlediğiniz metriklerle ve dilediğiniz türde (Pasta, Çizgi, Bar vb.) özelleştirilmiş grafikler yaratın.

![Özel Grafikler](images/grafik_olustutucu.png)

### Raporlar ve Dışa Aktarım

Analiz sonuçlarınızı, grafikleri ve temizlenmiş veri setini saniyeler içinde dışa aktarın (PDF, CSV, ZIP).

![Raporlar](images/rapor.png)

---

## Öne Çıkan Özellikler

- **%100 Gizli ve Yerel:** Tüm veri işleme ve yapay zeka (LLM) analizi bilgisayarınızda gerçekleşir. Verileriniz hiçbir şekilde internete veya üçüncü parti API'lere gönderilmez.
- **Dinamik Sürükle-Bırak:** Dashboard üzerindeki tüm grafikler ve widget'lar isteğinize göre konumlandırılabilir.
- **Sıfır Kurulumlu AI:** Arka planda Ollama üzerinden çalışan yapay zeka entegrasyonu sayesinde verilerinizi doğal dilde sorgulayabilirsiniz.
- **Modern Dark Theme Arayüzü:** Göz yormayan, TailwindCSS ile özel olarak kodlanmış zarif koyu tema tasarımı.

---

## Teknolojik Mimari

- **Arayüz (Frontend):** React 18, Vite, TypeScript, TailwindCSS, Zustand, Recharts
- **Sunucu (Backend):** FastAPI, Uvicorn, Pydantic
- **Veri İşleme ve Analiz:** Pandas, Numpy, Scipy, Scikit-learn
- **Yerel Dil Modeli (LLM):** Ollama

---

## Proje Yapısı

```text
AI-Data-Analyst/
├── backend/
│   ├── main.py                 # FastAPI ana uygulama noktası
│   ├── requirements.txt        # Backend bağımlılıkları
│   ├── routers/                # API yönlendirmeleri (endpoints)
│   └── services/
│       ├── dataset_service.py  # Dosya yükleme ve Pandas dönüşümleri
│       ├── profiling_service.py# EDA ve istatistiksel analiz servisleri
│       └── ollama_service.py   # Yerel LLM ile sohbet ve içgörü üretimi
├── frontend/
│   ├── package.json            # Frontend bağımlılıkları
│   ├── tailwind.config.js      # Tema ve stil yapılandırması
│   ├── src/
│   │   ├── components/         # Yeniden kullanılabilir React bileşenleri (Grafikler, Sidebar, vb.)
│   │   ├── pages/              # Dashboard, DataExplorer gibi ana sayfalar
│   │   ├── services/           # API çağrıları
│   │   ├── store/              # Zustand state yönetimi (useDatasetStore.ts)
│   │   └── types/              # TypeScript arayüz ve tip tanımlamaları
└── README.md                   # Proje dokümantasyonu
```

---

## Kurulum ve Çalıştırma

### 1. Ön Gereksinimler

- **Python:** 3.10 veya üzeri
- **Node.js:** 18.x veya üzeri
- **Ollama:** Yerel yapay zeka asistanı için bilgisayarınızda [Ollama](https://ollama.com/) kurulu olmalıdır.

### 2. Yapay Zeka Modelini İndirin

Terminali açın ve projede kullanılacak olan yerel modeli Ollama üzerinden indirin (varsayılan olarak Llama3 veya Qwen tercih edilebilir):

```bash
ollama run llama3
```

### 3. Projeyi Klonlayın

```bash
git clone https://github.com/barisbayrakk/AI-Data-Analyst-Platform.git
cd AI-Data-Analyst-Platform
```

### 4. Backend (Sunucu) Kurulumu

Yeni bir terminal sekmesinde backend klasörüne gidin:

```bash
cd backend

# Sanal ortam oluşturma
python -m venv .venv

# Sanal ortamı aktifleştirme (Windows)
.\.venv\Scripts\activate

# Sanal ortamı aktifleştirme (Mac/Linux)
# source .venv/bin/activate

# Bağımlılıkları Yükleyin
pip install -r requirements.txt

# Backend'i Başlatın
uvicorn main:app --reload --port 8000
```

### 5. Frontend (Arayüz) Kurulumu

Yeni bir terminal sekmesi daha açın ve frontend klasörüne gidin:

```bash
cd frontend

# Bağımlılıkları yükleyin
npm install

# Geliştirme sunucusunu başlatın
npm run dev
```

Uygulama başarıyla başlatıldıktan sonra tarayıcınızda `http://localhost:5173` adresine giderek platformu kullanmaya başlayabilirsiniz!
