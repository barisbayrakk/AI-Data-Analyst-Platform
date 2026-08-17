from typing import Any

import numpy as np
import pandas as pd


class QualityService:
    @staticmethod
    def evaluate_quality(df: pd.DataFrame) -> dict[str, Any]:
        """Veri kalitesini puanlar (0-100) ve detaylı kalite raporu oluşturur"""
        total_rows = len(df)
        total_cols = len(df.columns)
        
        if total_rows == 0 or total_cols == 0:
            return {
                "quality_score": 0,
                "status": "critical",
                "issues": [{"type": "empty", "severity": "high", "description": "Veri seti boş."}]
            }

        score = 100.0
        issues: list[dict[str, Any]] = []

        # 1. Eksik Değer Analizi (Max 30 puan düşüş)
        total_cells = total_rows * total_cols
        missing_count = int(df.isna().sum().sum())
        missing_rate = missing_count / total_cells if total_cells > 0 else 0

        if missing_rate > 0:
            deduction = round(missing_rate * 30, 1)
            score -= deduction
            issues.append({
                "category": "Eksik Veri",
                "severity": "high" if missing_rate > 0.1 else "medium",
                "description": f"Toplam {missing_count} eksik hücre bulundu (%{round(missing_rate * 100, 2)}).",
                "deduction": deduction
            })

        # 2. Yinelenen Satır Analizi (Max 25 puan düşüş)
        duplicate_count = int(df.duplicated().sum())
        duplicate_rate = duplicate_count / total_rows if total_rows > 0 else 0

        if duplicate_rate > 0:
            deduction = round(duplicate_rate * 25, 1)
            score -= deduction
            issues.append({
                "category": "Yinelenen Veri",
                "severity": "medium" if duplicate_rate > 0.05 else "low",
                "description": f"{duplicate_count} adet yinelenen (duplicate) satır tespit edildi.",
                "deduction": deduction
            })

        # 3. Sabit (Varyanssız) Sütun Analizi (Sütun başına 5 puan düşüş)
        constant_cols = [col for col in df.columns if df[col].nunique() <= 1]
        if constant_cols:
            deduction = len(constant_cols) * 5.0
            score -= deduction
            issues.append({
                "category": "Sabit Sütunlar",
                "severity": "medium",
                "description": f"Ayırt edici bilgi taşımayan {len(constant_cols)} sabit sütun tespit edildi: {', '.join(constant_cols)}",
                "deduction": deduction
            })

        # 4. Potansiyel Aykırı Değer (Outlier) Analizi (IQR Yöntemi ile, Max 15 puan düşüş)
        numeric_cols = df.select_dtypes(include=[np.number]).columns
        outlier_count = 0
        for col in numeric_cols:
            q1 = df[col].quantile(0.25)
            q3 = df[col].quantile(0.75)
            iqr = q3 - q1
            if iqr > 0:
                lower = q1 - 1.5 * iqr
                upper = q3 + 1.5 * iqr
                outliers = df[(df[col] < lower) | (df[col] > upper)]
                outlier_count += len(outliers)

        if outlier_count > 0:
            outlier_rate = outlier_count / (total_rows * len(numeric_cols)) if numeric_cols.size > 0 else 0
            deduction = round(min(outlier_rate * 15, 15.0), 1)
            score -= deduction
            issues.append({
                "category": "Aykırı Değerler",
                "severity": "low",
                "description": f"Sayısal sütunlarda toplam {outlier_count} olası aykırı değer saptandı.",
                "deduction": deduction
            })

        final_score = max(0, min(100, round(score)))

        # Durum belirleme
        if final_score >= 85:
            status = "excellent"
        elif final_score >= 70:
            status = "good"
        elif final_score >= 50:
            status = "moderate"
        else:
            status = "poor"

        return {
            "quality_score": final_score,
            "status": status,
            "total_issues": len(issues),
            "issues": issues,
            "metrics": {
                "missing_rate": round(missing_rate * 100, 2),
                "duplicate_rate": round(duplicate_rate * 100, 2),
                "constant_columns_count": len(constant_cols),
                "outlier_count": outlier_count
            }
        }
