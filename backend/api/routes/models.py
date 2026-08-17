from fastapi import APIRouter, HTTPException

from ml.forecasting import TimeSeriesForecaster
from services.capability_service import CapabilityService
from services.dataset_service import DatasetService

router = APIRouter(prefix="/api/models", tags=["Model Comparison"])

@router.get("/{dataset_id}")
def get_model_comparison(dataset_id: str):
    """Eğitilen modellerin performans metriklerini ve Feature Importance değerlerini getirir"""
    df = DatasetService.get_dataset(dataset_id)
    if df is None:
        raise HTTPException(status_code=404, detail="Veri seti bulunamadı.")

    capabilities = CapabilityService.detect_capabilities(df)
    if not capabilities["capabilities"]["forecasting"]:
        return {
            "success": False,
            "message": "Model karşılaştırma analizi için zaman serisi verisi gereklidir.",
            "data": None
        }

    try:
        results = TimeSeriesForecaster.forecast(df, days_ahead=7)
        return {
            "success": True,
            "data": {
                "model_comparison": results["model_comparison"],
                "feature_importance": results["feature_importance"],
                "best_model": results["summary"]["best_model"]
            }
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Model karşılaştırma hatası: {e!s}")
