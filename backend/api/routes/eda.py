from fastapi import APIRouter, HTTPException

from services.dataset_service import DatasetService
from services.eda_service import EDAService

router = APIRouter(prefix="/api/eda", tags=["EDA"])

@router.get("/{dataset_id}")
def get_eda_analysis(dataset_id: str):
    """Veri setine ait Keşifsel Veri Analizi (EDA) verilerini getirir"""
    df = DatasetService.get_dataset(dataset_id)
    if df is None:
        raise HTTPException(status_code=404, detail="Veri seti bulunamadı.")

    try:
        eda_data = EDAService.analyze(df)
        return {
            "success": True,
            "data": eda_data
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"EDA analizi sırasında hata oluştu: {e!s}")
