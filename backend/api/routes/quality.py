from fastapi import APIRouter, HTTPException

from services.dataset_service import DatasetService
from services.quality_service import QualityService

router = APIRouter(prefix="/api/quality", tags=["Data Quality"])

@router.get("/{dataset_id}")
def get_data_quality(dataset_id: str):
    """Veri setine ait veri kalitesi puanını ve sorun detaylarını getirir"""
    df = DatasetService.get_dataset(dataset_id)
    if df is None:
        raise HTTPException(status_code=404, detail="Veri seti bulunamadı.")

    try:
        quality_res = QualityService.evaluate_quality(df)
        return {
            "success": True,
            "data": quality_res
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Kalite analizi sırasında hata oluştu: {e!s}")
