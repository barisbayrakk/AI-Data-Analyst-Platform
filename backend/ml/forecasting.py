from typing import Any

import numpy as np
import pandas as pd
from sklearn.ensemble import RandomForestRegressor
from sklearn.linear_model import LinearRegression
from sklearn.metrics import mean_absolute_error, r2_score, root_mean_squared_error
from xgboost import XGBRegressor


class TimeSeriesForecaster:
    @staticmethod
    def forecast(df: pd.DataFrame, days_ahead: int = 30) -> dict[str, Any]:
        """Zaman serisi tahmini ve model karşılaştırması gerçekleştirir"""
        # Tarih ve sayısal sütunları tespit et
        date_cols = [c for c in df.columns if "datetime" in str(df[c].dtype) or c.lower() in ["date", "tarih", "created_at"]]
        all_numeric = df.select_dtypes(include=[np.number]).columns.tolist()
        
        numeric_cols = [
            col for col in all_numeric
            if not str(col).lower().endswith(('_id', 'id', 'index', 'no'))
            and str(col).lower() not in ['id', 'index', 'no', 'uuid', 'uid']
        ]
        
        if not numeric_cols:
            numeric_cols = all_numeric

        if not date_cols or not numeric_cols:
            raise ValueError("Tahminleme için uygun tarih veya sayısal sütun bulunamadı.")

        date_col = date_cols[0]
        target_col = numeric_cols[0]

        # Tarihe göre sırala ve günlük bazda topla
        temp_df = df[[date_col, target_col]].copy()
        temp_df[date_col] = pd.to_datetime(temp_df[date_col], errors='coerce')
        temp_df = temp_df.dropna().sort_values(date_col)

        ts_df = temp_df.groupby(temp_df[date_col].dt.date)[target_col].sum().reset_index()
        ts_df.columns = ["date", "value"]

        if len(ts_df) < 15:
            raise ValueError("Tahminleme modeli eğitmek için zaman serisinde en az 15 günlük veri gereklidir.")

        # Zaman Özellikleri (Feature Engineering)
        ts_df["date"] = pd.to_datetime(ts_df["date"])
        ts_df["dayofweek"] = ts_df["date"].dt.dayofweek
        ts_df["month"] = ts_df["date"].dt.month
        ts_df["day"] = ts_df["date"].dt.day
        ts_df["lag_1"] = ts_df["value"].shift(1)
        ts_df["lag_7"] = ts_df["value"].shift(7)

        clean_ts = ts_df.dropna().copy()
        features = ["dayofweek", "month", "day", "lag_1", "lag_7"]

        X = clean_ts[features]
        y = clean_ts["value"]

        # Train / Test split (%80 Train, %20 Test)
        split_idx = int(len(X) * 0.8)
        X_train, X_test = X.iloc[:split_idx], X.iloc[split_idx:]
        y_train, y_test = y.iloc[:split_idx], y.iloc[split_idx:]

        models = {
            "XGBoost": XGBRegressor(n_estimators=100, learning_rate=0.05, random_state=42),
            "Random Forest": RandomForestRegressor(n_estimators=100, random_state=42),
            "Linear Regression": LinearRegression()
        }

        model_results = []
        best_model_name = ""
        best_r2 = -float("inf")
        best_model_obj = None

        for name, model in models.items():
            model.fit(X_train, y_train)
            preds = model.predict(X_test)
            mae = float(mean_absolute_error(y_test, preds))
            rmse = float(root_mean_squared_error(y_test, preds))
            r2 = float(r2_score(y_test, preds))

            if r2 > best_r2:
                best_r2 = r2
                best_model_name = name
                best_model_obj = model

            model_results.append({
                "model_name": name,
                "mae": round(mae, 2),
                "rmse": round(rmse, 2),
                "r2": round(r2, 4),
                "is_best": False
            })

        # En iyi modeli işaretle
        for res in model_results:
            if res["model_name"] == best_model_name:
                res["is_best"] = True

        # Feature Importance (Ağaç tabanlı model ise)
        feature_importance = []
        if hasattr(best_model_obj, "feature_importances_"):
            importances = best_model_obj.feature_importances_
            feature_importance = [
                {"feature": feat, "importance": round(float(imp), 4)}
                for feat, imp in zip(features, importances)
            ]
            feature_importance = sorted(feature_importance, key=lambda x: x["importance"], reverse=True)

        # Gelecek N Gün Tahmini (Recursive Forecasting)
        last_known_date = clean_ts["date"].max()
        future_predictions = []
        
        # Son 7 günün gerçek değerlerini bir listeye alalım (Sliding Window)
        recent_values = clean_ts["value"].tail(7).tolist()

        for i in range(1, days_ahead + 1):
            next_date = last_known_date + pd.Timedelta(days=i)
            
            c_lag_1 = recent_values[-1]
            c_lag_7 = recent_values[0] if len(recent_values) >= 7 else recent_values[0]
            
            feat_input = pd.DataFrame([{
                "dayofweek": next_date.dayofweek,
                "month": next_date.month,
                "day": next_date.day,
                "lag_1": c_lag_1,
                "lag_7": c_lag_7
            }])
            pred_val = float(best_model_obj.predict(feat_input)[0])
            pred_val = max(0, round(pred_val, 2))

            future_predictions.append({
                "date": next_date.strftime("%Y-%m-%d"),
                "forecast_value": pred_val
            })
            
            # Yeni tahmini ekle, listeyi kaydır
            recent_values.append(pred_val)
            if len(recent_values) > 7:
                recent_values.pop(0)

        # Geçmiş Gerçek Değerler
        historical = [
            {"date": row["date"].strftime("%Y-%m-%d"), "actual_value": round(float(row["value"]), 2)}
            for _, row in ts_df.tail(60).iterrows()
        ]

        total_forecast = sum(p["forecast_value"] for p in future_predictions)
        avg_daily = round(total_forecast / days_ahead, 2)

        return {
            "summary": {
                "forecast_days": days_ahead,
                "total_forecast_value": round(total_forecast, 2),
                "avg_daily_forecast": avg_daily,
                "best_model": best_model_name,
                "best_r2_score": round(best_r2, 4)
            },
            "historical": historical,
            "forecast": future_predictions,
            "model_comparison": model_results,
            "feature_importance": feature_importance
        }
