// API Standart Yanıt Tipi
export interface ApiResponse<T = unknown> {
  success: boolean;
  message: string;
  data?: T;
}

// Sağlık Kontrolü Yanıt Tipi
export interface HealthStatus {
  status: string;
  service: string;
  version: string;
}

// Veri Seti Özet Bilgisi
export interface DatasetSummary {
  dataset_id: string;
  filename: string;
  file_size: number;
  row_count: number;
  column_count: number;
  upload_date?: string;
  status: string;
}

// Sütun Detay Bilgisi
export interface ColumnDetail {
  column: string;
  data_type: 'numeric' | 'categorical' | 'datetime';
  raw_type: string;
  missing_count: number;
  missing_rate: number;
  unique_count: number;
}

// Profilleme Sonucu
export interface ProfileData {
  overview: {
    row_count: number;
    column_count: number;
    total_missing: number;
    duplicate_rows: number;
    numeric_cols_count: number;
    categorical_cols_count: number;
    datetime_cols_count: number;
    constant_cols_count: number;
  };
  columns: ColumnDetail[];
  column_types: {
    numeric: string[];
    categorical: string[];
    datetime: string[];
    constant: string[];
  };
  numeric_stats: Record<string, { mean: number; std: number; min: number; max: number }>;
  sample_data: Record<string, unknown>[];
}

// Veri Kalitesi Tipi
export interface QualityIssue {
  category: string;
  severity: 'high' | 'medium' | 'low';
  description: string;
  deduction: number;
}

export interface DataQualityResult {
  quality_score: number;
  status: 'excellent' | 'good' | 'moderate' | 'poor' | 'critical';
  total_issues: number;
  issues: QualityIssue[];
  metrics: {
    missing_rate: number;
    duplicate_rate: number;
    constant_columns_count: number;
    outlier_count: number;
  };
}

// Ön İşleme Önerisi Tipi
export interface PreprocessingRecommendation {
  action_id: string;
  title: string;
  description: string;
  affected_rows?: number;
  affected_columns?: string[];
}

// EDA Sonuç Tipleri
export interface EDAData {
  numeric_cols: string[];
  categorical_cols: string[];
  numeric_summary: Record<string, {
    count: number;
    mean: number;
    std: number;
    min: number;
    q25: number;
    median: number;
    q75: number;
    max: number;
  }>;
  categorical_summary: Record<string, {
    unique_count: number;
    top_categories: { category: string; count: number }[];
  }>;
  correlation: {
    columns: string[];
    matrix: number[][];
  };
  time_series_trend: { date: string; value: number }[];
}

// Anomali Tespiti Tipleri
export interface AnomalyResult {
  summary: {
    total_records: number;
    normal_count: number;
    anomaly_count: number;
    anomaly_rate: number;
  };
  anomalies: Record<string, unknown>[];
  chart_data: { record_id?: string; date: string; value: number; is_anomaly: boolean; anomaly_score?: number }[];
}

// Tahminleme (Forecasting) & Model Karşılaştırma Tipleri
export interface ModelMetric {
  model_name: string;
  mae: number;
  rmse: number;
  r2: number;
  is_best: boolean;
}

export interface FeatureImportanceItem {
  feature: string;
  importance: number;
}

export interface ForecastResult {
  summary: {
    forecast_days: number;
    total_forecast_value: number;
    avg_daily_forecast: number;
    best_model: string;
    best_r2_score: number;
  };
  historical: { date: string; actual_value: number }[];
  forecast: { date: string; forecast_value: number }[];
  model_comparison: ModelMetric[];
  feature_importance: FeatureImportanceItem[];
}

// AI Insights Tipi
export interface AIInsightsResult {
  available: boolean;
  message: string;
  insights: string[];
  recommendations: string[];
}

// Chat Tipleri
export interface ChatMessage {
  role: 'user' | 'assistant' | 'system';
  content: string;
}

export interface ChatResponse {
  response: string;
}

// Trend Sonuçları
export interface TrendMetric {
  current: number;
  previous: number;
  percentage: number;
  column?: string; // mean_value için eklendi
}

export interface TrendForecastMetric {
  current_forecast_sum: number;
  last_30d_actual_sum: number;
  percentage: number;
}

export interface TrendResult {
  has_date: boolean;
  metrics?: {
    row_count?: TrendMetric;
    quality_score?: TrendMetric;
    mean_value?: TrendMetric | null;
    anomaly_count?: TrendMetric;
    forecast?: TrendForecastMetric | null;
  };
}

