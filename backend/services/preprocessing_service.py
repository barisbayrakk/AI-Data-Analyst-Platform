from typing import Any

import pandas as pd


class PreprocessingService:
    @staticmethod
    def get_preprocessing_recommendations(df: pd.DataFrame) -> list[dict[str, Any]]:
        """Veri setine uygulanabilecek ön işleme adımlarını belirler"""
        recommendations = []

        # 1. Yinelenen satır temizleme önerisi
        dup_count = int(df.duplicated().sum())
        if dup_count > 0:
            recommendations.append({
                "action_id": "remove_duplicates",
                "title": "Yinelenen Satırları Temizle",
                "description": f"{dup_count} adet tam eşleşen yinelenen satır silinecek.",
                "affected_rows": dup_count
            })

        # 2. Eksik değer doldurma önerisi
        missing_series = df.isna().sum()
        cols_with_missing = missing_series[missing_series > 0]
        if not cols_with_missing.empty:
            recommendations.append({
                "action_id": "fill_missing",
                "title": "Eksik Değerleri Tamamla",
                "description": f"{len(cols_with_missing)} sütundaki eksik değerler stratejik (medyan/mod) yöntemlerle doldurulacak.",
                "affected_columns": list(cols_with_missing.index)
            })

        # 3. Tarih formatı dönüştürme önerisi
        date_candidates = []
        for col in df.select_dtypes(include=['object']).columns:
            try:
                sample = df[col].dropna().head(20)
                if not sample.empty:
                    pd.to_datetime(sample, errors='raise')
                    date_candidates.append(col)
            except Exception:
                pass

        if date_candidates:
            recommendations.append({
                "action_id": "convert_dates",
                "title": "Tarih Formatlarına Dönüştür",
                "description": f"{', '.join(date_candidates)} sütunları datetime tipine dönüştürülecek.",
                "affected_columns": date_candidates
            })

        return recommendations

    @staticmethod
    def apply_preprocessing(
        df: pd.DataFrame, 
        actions: list[str]
    ) -> tuple[pd.DataFrame, dict[str, Any]]:
        """Seçilen ön işleme adımlarını uygular ve temizlenmiş dataframe döndürür"""
        processed_df = df.copy()
        summary_log = []

        # 1. Yinelenen satırları kaldır
        if "remove_duplicates" in actions:
            before_len = len(processed_df)
            processed_df = processed_df.drop_duplicates()
            removed = before_len - len(processed_df)
            summary_log.append(f"{removed} yinelenen satır silindi.")

        # 2. Eksik değerleri doldur
        if "fill_missing" in actions:
            filled_count = 0
            for col in processed_df.columns:
                if processed_df[col].isna().sum() > 0:
                    if pd.api.types.is_numeric_dtype(processed_df[col]):
                        median_val = processed_df[col].median()
                        processed_df[col] = processed_df[col].fillna(median_val)
                    else:
                        mode_val = processed_df[col].mode()
                        fill_val = mode_val[0] if not mode_val.empty else "Bilinmiyor"
                        processed_df[col] = processed_df[col].fillna(fill_val)
                    filled_count += 1
            summary_log.append(f"{filled_count} sütundaki eksik değerler dolduruldu.")

        # 3. Tarih dönüşümü
        if "convert_dates" in actions:
            converted_cols = []
            for col in processed_df.select_dtypes(include=['object']).columns:
                try:
                    sample = processed_df[col].dropna().head(20)
                    if not sample.empty:
                        pd.to_datetime(sample, errors='raise')
                        processed_df[col] = pd.to_datetime(processed_df[col], errors='coerce')
                        converted_cols.append(col)
                except Exception:
                    pass
            if converted_cols:
                summary_log.append(f"{len(converted_cols)} tarih sütunu datetime türüne çevrildi.")

        summary = {
            "initial_rows": len(df),
            "final_rows": len(processed_df),
            "actions_applied": actions,
            "log": summary_log
        }

        return processed_df, summary
