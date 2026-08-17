from typing import Any
import pandas as pd
import numpy as np

from services.quality_service import QualityService
from ml.anomaly_detection import AnomalyDetector
from ml.forecasting import TimeSeriesForecaster


class TrendService:
    @staticmethod
    def calculate_trends(df: pd.DataFrame) -> dict[str, Any]:
        """Veri setindeki tarih sütununu bulup son 30 gün ve önceki 30 günü kıyaslar"""
        
        # 1. Tarih sütununu bul
        date_col = None
        for col in df.columns:
            if "datetime" in str(df[col].dtype) or col.lower() in ["date", "tarih", "time", "created_at"]:
                date_col = col
                break
                
        if not date_col:
            return {"has_date": False}
            
        # 2. Veriyi tarihe göre hazırla
        df_temp = df.copy()
        df_temp[date_col] = pd.to_datetime(df_temp[date_col], errors='coerce')
        df_temp = df_temp.dropna(subset=[date_col])
        
        if df_temp.empty:
            return {"has_date": False}
            
        max_date = df_temp[date_col].max()
        
        # current_period = son 30 gün
        current_start = max_date - pd.Timedelta(days=30)
        current_df = df_temp[(df_temp[date_col] > current_start) & (df_temp[date_col] <= max_date)]
        
        # previous_period = ondan önceki 30 gün
        previous_start = current_start - pd.Timedelta(days=30)
        previous_df = df_temp[(df_temp[date_col] > previous_start) & (df_temp[date_col] <= current_start)]
        
        # Helper: Yüzde değişimi hesapla
        def calc_pct(curr, prev):
            if prev == 0 and curr == 0:
                return 0.0
            if prev == 0:
                return 100.0 if curr > 0 else -100.0
            return round(((curr - prev) / prev) * 100, 1)

        trends = {"has_date": True, "metrics": {}}

        # A. Toplam Kayıt Trendi
        curr_count = len(current_df)
        prev_count = len(previous_df)
        trends["metrics"]["row_count"] = {
            "current": curr_count,
            "previous": prev_count,
            "percentage": calc_pct(curr_count, prev_count)
        }
        
        # B. Veri Kalitesi Trendi
        curr_q = QualityService.evaluate_quality(current_df)["quality_score"] if curr_count > 0 else 0
        prev_q = QualityService.evaluate_quality(previous_df)["quality_score"] if prev_count > 0 else 0
        trends["metrics"]["quality_score"] = {
            "current": curr_q,
            "previous": prev_q,
            "percentage": calc_pct(curr_q, prev_q)
        }
        
        # C. Ortalama Değer Trendi
        numeric_cols = df_temp.select_dtypes(include=[np.number]).columns.tolist()
        first_num_col = None
        for col in numeric_cols:
            if not str(col).lower().endswith(('_id', 'id', 'index', 'no')) and str(col).lower() not in ['id', 'index', 'no', 'uuid', 'uid']:
                first_num_col = col
                break
                
        if not first_num_col and numeric_cols:
            first_num_col = numeric_cols[0]
            
        if first_num_col:
            curr_mean = current_df[first_num_col].mean() if curr_count > 0 else 0
            prev_mean = previous_df[first_num_col].mean() if prev_count > 0 else 0
            if pd.isna(curr_mean): curr_mean = 0
            if pd.isna(prev_mean): prev_mean = 0
            
            trends["metrics"]["mean_value"] = {
                "column": first_num_col,
                "current": round(float(curr_mean), 2),
                "previous": round(float(prev_mean), 2),
                "percentage": calc_pct(float(curr_mean), float(prev_mean))
            }
        else:
            trends["metrics"]["mean_value"] = None

        # D. Anomali Sayısı Trendi (Tüm veri setinde hesapla, sonra tarihe göre filtrele)
        try:
            anom_result = AnomalyDetector.detect_anomalies(df_temp)
            anom_df = pd.DataFrame(anom_result["anomalies"])
            if not anom_df.empty and date_col in anom_df.columns:
                anom_df[date_col] = pd.to_datetime(anom_df[date_col], errors='coerce')
                curr_anom = len(anom_df[(anom_df[date_col] > current_start) & (anom_df[date_col] <= max_date)])
                prev_anom = len(anom_df[(anom_df[date_col] > previous_start) & (anom_df[date_col] <= current_start)])
            else:
                curr_anom, prev_anom = 0, 0
        except Exception:
            curr_anom, prev_anom = 0, 0
            
        trends["metrics"]["anomaly_count"] = {
            "current": curr_anom,
            "previous": prev_anom,
            "percentage": calc_pct(curr_anom, prev_anom)
        }
        
        # E. Tahmin (Forecast) Kıyaslaması (Gelecek 30 gün tahmini toplamı vs. Son 30 gün gerçekleşen)
        try:
            fc_result = TimeSeriesForecaster.forecast(df_temp)
            fc_df = pd.DataFrame(fc_result["forecast"])
            
            if not fc_df.empty:
                curr_forecast_sum = fc_df["predicted_value"].sum()
                # Son 30 günün (current_period) gerçek toplamı (forecast'ın v_col sütununa göre yapıldığı düşünülerek)
                v_col = first_num_col if first_num_col else numeric_cols[0]
                prev_actual_sum = current_df[v_col].sum() if v_col and curr_count > 0 else 0
                
                trends["metrics"]["forecast"] = {
                    "current_forecast_sum": round(float(curr_forecast_sum), 2),
                    "last_30d_actual_sum": round(float(prev_actual_sum), 2),
                    "percentage": calc_pct(float(curr_forecast_sum), float(prev_actual_sum))
                }
            else:
                trends["metrics"]["forecast"] = None
        except Exception:
             trends["metrics"]["forecast"] = None
             
        return trends
