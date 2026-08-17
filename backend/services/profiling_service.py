from typing import Any

import numpy as np
import pandas as pd


class ProfilingService:
    @staticmethod
    def profile_dataset(df: pd.DataFrame) -> dict[str, Any]:
        """Veri setinin profilleme analizini gerçekleştirir"""
        row_count = len(df)
        col_count = len(df.columns)

        # Eksik ve yinelenen kayıtlar
        total_missing = int(df.isna().sum().sum())
        duplicate_rows = int(df.duplicated().sum())

        numeric_cols = []
        categorical_cols = []
        datetime_cols = []
        constant_cols = []

        columns_detail = []

        for col in df.columns:
            dtype_str = str(df[col].dtype)
            missing_count = int(df[col].isna().sum())
            unique_count = int(df[col].nunique())

            # Sabit sütun kontrolü
            if unique_count <= 1:
                constant_cols.append(col)

            # Tarih dönüşümü denemesi / tespiti
            is_date = False
            if "datetime" in dtype_str:
                is_date = True
            elif df[col].dtype == "object":
                # Belirli formattaki string tarih kolonlarını tespit et
                try:
                    sample_series = df[col].dropna().head(20)
                    if not sample_series.empty:
                        pd.to_datetime(sample_series, errors='raise')
                        is_date = True
                except Exception:
                    is_date = False

            if is_date:
                datetime_cols.append(col)
                col_type = "datetime"
            elif pd.api.types.is_numeric_dtype(df[col]):
                numeric_cols.append(col)
                col_type = "numeric"
            else:
                categorical_cols.append(col)
                col_type = "categorical"

            columns_detail.append({
                "column": col,
                "data_type": col_type,
                "raw_type": dtype_str,
                "missing_count": missing_count,
                "missing_rate": round(missing_count / row_count * 100, 2) if row_count > 0 else 0,
                "unique_count": unique_count
            })

        # Sayısal sütunlar için temel istatistikler
        stats = {}
        if numeric_cols:
            num_df = df[numeric_cols].describe().T
            for col, row in num_df.iterrows():
                stats[col] = {
                    "mean": round(float(row["mean"]), 2) if not np.isnan(row["mean"]) else None,
                    "std": round(float(row["std"]), 2) if not np.isnan(row["std"]) else None,
                    "min": round(float(row["min"]), 2) if not np.isnan(row["min"]) else None,
                    "max": round(float(row["max"]), 2) if not np.isnan(row["max"]) else None,
                }

        # İlk 10 örnek satır (JSON uyumlu hale getirerek)
        sample_df = df.head(10).fillna("")
        sample_records = sample_df.to_dict(orient="records")

        return {
            "overview": {
                "row_count": row_count,
                "column_count": col_count,
                "total_missing": total_missing,
                "duplicate_rows": duplicate_rows,
                "numeric_cols_count": len(numeric_cols),
                "categorical_cols_count": len(categorical_cols),
                "datetime_cols_count": len(datetime_cols),
                "constant_cols_count": len(constant_cols)
            },
            "columns": columns_detail,
            "column_types": {
                "numeric": numeric_cols,
                "categorical": categorical_cols,
                "datetime": datetime_cols,
                "constant": constant_cols
            },
            "numeric_stats": stats,
            "sample_data": sample_records
        }
