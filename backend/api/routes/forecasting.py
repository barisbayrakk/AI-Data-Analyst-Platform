from fastapi import APIRouter, HTTPException

from ml.forecasting import TimeSeriesForecaster
from services.capability_service import CapabilityService
from services.dataset_service import DatasetService

router = APIRouter(prefix="/api/forecast", tags=["Forecasting"])

@router.get("/{dataset_id}")
def get_forecast(dataset_id: str, days: int = 30):
    """Zaman serisi tahmini ve gelecek projeksiyonlarını getirir"""
    df = DatasetService.get_dataset(dataset_id)
    if df is None:
        raise HTTPException(status_code=404, detail="Veri seti bulunamadı.")

    capabilities = CapabilityService.detect_capabilities(df)
    if not capabilities["capabilities"]["forecasting"]:
        return {
            "success": False,
            "message": capabilities["reasons"]["forecasting"],
            "data": None
        }

    try:
        forecast_res = TimeSeriesForecaster.forecast(df, days_ahead=days)
        return {
            "success": True,
            "data": forecast_res
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Tahminleme sırasında hata oluştu: {e!s}")
