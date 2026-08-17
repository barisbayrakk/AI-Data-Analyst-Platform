from typing import Any

import numpy as np
import pandas as pd


class EDAService:
    @staticmethod
    def analyze(df: pd.DataFrame) -> dict[str, Any]:
        """Keşifsel Veri Analizi (EDA) hesaplamalarını gerçekleştirir"""
        numeric_cols = df.select_dtypes(include=[np.number]).columns.tolist()
        categorical_cols = df.select_dtypes(include=['object', 'category']).columns.tolist()
        
        # 1. Sayısal Analiz
        numeric_analysis = {}
        if numeric_cols:
            desc = df[numeric_cols].describe().T
            for col in numeric_cols:
                row = desc.loc[col]
                numeric_analysis[col] = {
                    "count": int(row["count"]),
                    "mean": round(float(row["mean"]), 2) if not np.isnan(row["mean"]) else None,
                    "std": round(float(row["std"]), 2) if not np.isnan(row["std"]) else None,
                    "min": round(float(row["min"]), 2) if not np.isnan(row["min"]) else None,
                    "q25": round(float(row["25%"]), 2) if not np.isnan(row["25%"]) else None,
                    "median": round(float(row["50%"]), 2) if not np.isnan(row["50%"]) else None,
                    "q75": round(float(row["75%"]), 2) if not np.isnan(row["75%"]) else None,
                    "max": round(float(row["max"]), 2) if not np.isnan(row["max"]) else None,
                }

        # 2. Kategorik Analiz (En çok tekrar eden ilk 10 değer)
        categorical_analysis = {}
        for col in categorical_cols:
            top_counts = df[col].value_counts().head(10).to_dict()
            categorical_analysis[col] = {
                "unique_count": int(df[col].nunique()),
                "top_categories": [{"category": str(k), "count": int(v)} for k, v in top_counts.items()]
            }

        # 3. Korelasyon Matrisi (Pearson)
        correlation_matrix = {}
        if len(numeric_cols) >= 2:
            corr_df = df[numeric_cols].corr().fillna(0).round(2)
            correlation_matrix = {
                "columns": numeric_cols,
                "matrix": corr_df.values.tolist()
            }

        # 4. Zaman Serisi Eğilim Analizi (Var ise)
        datetime_cols = []
        for col in df.columns:
            if "datetime" in str(df[col].dtype) or col.lower() in ["date", "tarih", "time", "created_at"]:
                datetime_cols.append(col)

        time_series_data = []
        if datetime_cols and numeric_cols:
            date_col = datetime_cols[0]
            num_col = numeric_cols[0]
            try:
                temp_df = df[[date_col, num_col]].copy()
                temp_df[date_col] = pd.to_datetime(temp_df[date_col], errors='coerce')
                temp_df = temp_df.dropna().sort_values(date_col)
                # Günlük bazda grupla (max 60 nokta)
                grouped = temp_df.groupby(temp_df[date_col].dt.date)[num_col].sum().tail(60)
                time_series_data = [
                    {"date": str(k), "value": round(float(v), 2)}
                    for k, v in grouped.items()
                ]
            except Exception:
                time_series_data = []

        return {
            "numeric_cols": numeric_cols,
            "categorical_cols": categorical_cols,
            "numeric_summary": numeric_analysis,
            "categorical_summary": categorical_analysis,
            "correlation": correlation_matrix,
            "time_series_trend": time_series_data
        }
