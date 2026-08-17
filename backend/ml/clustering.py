from typing import Any

import numpy as np
import pandas as pd
from sklearn.cluster import KMeans
from sklearn.decomposition import PCA
from sklearn.metrics import silhouette_score
from sklearn.preprocessing import StandardScaler


class ClusterAnalyzer:
    @staticmethod
    def cluster(df: pd.DataFrame, n_clusters: int | None = None) -> dict[str, Any]:
        """K-Means kümeleme analizi gerçekleştirir"""
        all_numeric = df.select_dtypes(include=[np.number]).columns.tolist()
        
        # ID, index gibi modelleme için anlamsız (matematiksel karşılığı olmayan) sütunları filtrele
        numeric_cols = [
            col for col in all_numeric
            if not str(col).lower().endswith(('_id', 'id', 'index', 'no'))
            and str(col).lower() not in ['id', 'index', 'no', 'uuid', 'uid']
        ]

        if not numeric_cols:
            numeric_cols = all_numeric # Eğer geriye hiçbir sütun kalmazsa mecburen hepsini kullan

        if len(numeric_cols) < 2 or len(df) < 10:
            raise ValueError("Kümeleme analizi için en az 2 sayısal sütun ve 10 satır gereklidir.")

        # Veriyi temizle ve ölçeklendir
        clean_df = df[numeric_cols].fillna(df[numeric_cols].median())
        scaler = StandardScaler()
        scaled_data = scaler.fit_transform(clean_df)

        # En uygun K değerini (Silhouette score ile) otomatik seç
        best_k = 3
        best_silhouette = -1
        max_k = min(6, len(df) - 1)

        if n_clusters is None and max_k >= 2:
            for k in range(2, max_k + 1):
                km = KMeans(n_clusters=k, random_state=42, n_init=10)
                labels = km.fit_predict(scaled_data)
                score = silhouette_score(scaled_data, labels)
                if score > best_silhouette:
                    best_silhouette = score
                    best_k = k
        elif n_clusters is not None:
            best_k = n_clusters

        # Seçilen K ile modeli eğit
        final_kmeans = KMeans(n_clusters=best_k, random_state=42, n_init=10)
        cluster_labels = final_kmeans.fit_predict(scaled_data)

        df_clustered = df.copy()
        df_clustered["cluster"] = cluster_labels

        # Küme profillerini çıkar (Merkez ortalamaları)
        cluster_profiles = {}
        cluster_distribution = []
        for c_id in range(best_k):
            c_df = df_clustered[df_clustered["cluster"] == c_id]
            size = len(c_df)
            means = c_df[numeric_cols].mean().to_dict()

            cluster_profiles[str(c_id)] = {k: round(float(v), 2) for k, v in means.items()}
            cluster_distribution.append({
                "cluster": str(c_id),
                "count": size
            })

        # PCA ile 2 boyuta indirge (Görselleştirme için)
        pca = PCA(n_components=2)
        pca_result = pca.fit_transform(scaled_data)
        
        # Sadece frontend'de çizim için örnek (max 1000 nokta)
        sample_df = pd.DataFrame({
            "pca_0": pca_result[:, 0],
            "pca_1": pca_result[:, 1],
            "cluster": cluster_labels
        })
        
        if len(sample_df) > 1000:
            sample_df = sample_df.sample(1000, random_state=42)
            
        sample_records = sample_df.to_dict(orient="records")

        return {
            "summary": {
                "n_clusters": best_k,
                "silhouette_score": round(float(best_silhouette), 4) if best_silhouette != -1 else None,
                "total_records": len(df)
            },
            "cluster_profiles": cluster_profiles,
            "cluster_distribution": cluster_distribution,
            "sample_data": sample_records,
            "numeric_columns": numeric_cols
        }
