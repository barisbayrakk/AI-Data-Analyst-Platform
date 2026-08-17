from typing import Any

import numpy as np
import pandas as pd


class CapabilityService:
    @staticmethod
    def detect_capabilities(df: pd.DataFrame) -> dict[str, Any]:
        """Veri setinin analiz ve makine öğrenmesi yeteneklerini tespit eder"""
        row_count = len(df)
        numeric_cols = df.select_dtypes(include=[np.number]).columns.tolist()
        
        datetime_cols = []
        for col in df.columns:
            if "datetime" in str(df[col].dtype) or col.lower() in ["date", "tarih", "time", "created_at"]:
                datetime_cols.append(col)

        # Forecasting gereksinimleri: En az 1 tarih sütunu, en az 1 sayısal sütun ve en az 15 satır
        can_forecast = len(datetime_cols) >= 1 and len(numeric_cols) >= 1 and row_count >= 15
        forecast_reason = "" if can_forecast else "Güvenilir tahminleme için uygun bir tarih sütunu, sayısal hedef değişken ve yeterli veri kaydı bulunamadı."

        # Anomali Tespiti gereksinimleri: En az 1 sayısal sütun ve en az 10 satır
        can_anomaly = len(numeric_cols) >= 1 and row_count >= 10
        anomaly_reason = "" if can_anomaly else "Anomali tespiti gerçekleştirmek için yeterli sayısal sütun bulunamadı."

        # Kümeleme (Clustering) gereksinimleri: En az 2 sayısal sütun ve en az 10 satır
        can_cluster = len(numeric_cols) >= 2 and row_count >= 10
        cluster_reason = "" if can_cluster else "Anlamlı kümeleme analizi için en az 2 sayısal özellik (feature) gereklidir."

        return {
            "capabilities": {
                "eda": True,
                "correlation": len(numeric_cols) >= 2,
                "anomaly_detection": can_anomaly,
                "forecasting": can_forecast,
                "clustering": can_cluster
            },
            "reasons": {
                "forecasting": forecast_reason,
                "anomaly_detection": anomaly_reason,
                "clustering": cluster_reason
            },
            "detected_columns": {
                "datetime": datetime_cols,
                "numeric": numeric_cols
            }
        }
