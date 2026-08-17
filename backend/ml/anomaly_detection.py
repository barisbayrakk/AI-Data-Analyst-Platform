from typing import Any

import numpy as np
import pandas as pd
from sklearn.ensemble import IsolationForest


class AnomalyDetector:
    @staticmethod
    def detect_anomalies(df: pd.DataFrame, contamination: Any = "auto") -> dict[str, Any]:
        """Isolation Forest algoritması ile aykırı değer/anomali tespiti yapar"""
        all_numeric = df.select_dtypes(include=[np.number]).columns.tolist()
        
        numeric_cols = [
            col for col in all_numeric
            if not str(col).lower().endswith(('_id', 'id', 'index', 'no'))
            and str(col).lower() not in ['id', 'index', 'no', 'uuid', 'uid']
        ]
        
        if not numeric_cols:
            numeric_cols = all_numeric
        
        if not numeric_cols:
            raise ValueError("Anomali tespiti için sayısal sütun bulunamadı.")

        # Eksik verileri medyan ile doldur
        clean_df = df[numeric_cols].fillna(df[numeric_cols].median())

        model = IsolationForest(contamination=contamination, random_state=42)
        preds = model.fit_predict(clean_df) # 1: Normal, -1: Anomali
        scores = model.decision_function(clean_df) # Anomali skoru (daha düşük = daha aykırı)

        df_copy = df.copy()
        df_copy["is_anomaly"] = (preds == -1)
        df_copy["anomaly_score"] = np.round(scores, 4)

        # ID / Kimlik sütununu tespit et
        id_col = None
        for c in df.columns:
            c_str = str(c).lower().strip().replace('_', ' ')
            if 'id' in c_str.split() or c_str.endswith((' id', ' no')) or c_str.startswith('id ') or c_str == 'id':
                id_col = c
                break

        if not id_col:
            for c in df.columns:
                c_str = str(c).lower().strip()
                if 'id' in c_str or 'no' in c_str or 'code' in c_str:
                    id_col = c
                    break

        row_ids = []
        for idx, row in df_copy.iterrows():
            if id_col and not pd.isna(row[id_col]) and str(row[id_col]).strip() != "":
                row_ids.append(str(row[id_col]).strip())
            else:
                row_ids.append(f"Kayıt #{idx + 1}")
        df_copy["record_id"] = row_ids

        total_records = len(df_copy)
        anomalies_df = df_copy[df_copy["is_anomaly"]]
        anomaly_count = len(anomalies_df)
        normal_count = total_records - anomaly_count
        anomaly_rate = round((anomaly_count / total_records) * 100, 2) if total_records > 0 else 0

        # Tüm anomali skorlarını (en negatiften başlayarak) sırala ve gönder
        all_anomalies = anomalies_df.sort_values(by="anomaly_score").fillna("")
        anomalies_list = all_anomalies.to_dict(orient="records")

        # Zaman serisi görselleştirmesi için veriyi hazırla (tarih var ise)
        date_cols = [c for c in df.columns if "datetime" in str(df[c].dtype) or c.lower() in ["date", "tarih", "created_at", "time"]]
        chart_data = []
        if date_cols and numeric_cols:
            d_col = date_cols[0]
            v_col = numeric_cols[0]

            # Tarihe göre sıralı tüm veriyi hazırla
            all_points = []
            for idx, row in df_copy.iterrows():
                all_points.append({
                    "record_id": str(row["record_id"]),
                    "date": str(row[d_col]),
                    "value": round(float(row[v_col]), 2) if not pd.isna(row[v_col]) else 0,
                    "is_anomaly": bool(row["is_anomaly"]),
                    "anomaly_score": float(row["anomaly_score"]) if not pd.isna(row["anomaly_score"]) else 0
                })

            # En kritik anomalilerin record_id'lerini belirle (tabloda gösterilecek top 20)
            top_anomaly_ids = set()
            if anomalies_list:
                for a in anomalies_list[:20]:
                    rid = a.get("record_id", "")
                    if rid:
                        top_anomaly_ids.add(str(rid))

            # Eğer toplam veri 200'den azsa hepsini gönder
            if len(all_points) <= 200:
                chart_data = all_points
            else:
                # Tarihe göre eşit aralıklarla 100 normal nokta seç
                normal_points = [p for p in all_points if p["record_id"] not in top_anomaly_ids]
                anomaly_points = [p for p in all_points if p["record_id"] in top_anomaly_ids]

                # Normal noktalardan eşit aralıklarla örnekle
                step = max(1, len(normal_points) // 100)
                sampled_normals = normal_points[::step][:100]

                # Anomali noktalarını da ekle ve tarihe göre sırala
                combined = sampled_normals + anomaly_points

                # Tarihe göre sıralamaya çalış (string tarih formatları için)
                try:
                    combined.sort(key=lambda x: pd.to_datetime(x["date"], dayfirst=False, errors='coerce') or x["date"])
                except Exception:
                    pass  # Sıralama başarısız olursa orijinal sırayı koru

                chart_data = combined

        return {
            "summary": {
                "total_records": total_records,
                "normal_count": normal_count,
                "anomaly_count": anomaly_count,
                "anomaly_rate": anomaly_rate
            },
            "anomalies": anomalies_list,
            "chart_data": chart_data
        }
