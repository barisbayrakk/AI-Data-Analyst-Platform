from fastapi import APIRouter, HTTPException, Depends
from services.dataset_service import DatasetService
from services.trend_service import TrendService

router = APIRouter(prefix="/api/trends", tags=["Trends"])

@router.get("/{dataset_id}")
async def get_trends(dataset_id: str):
    """
    Belirtilen veri seti için KPI trendlerini (önceki döneme göre % değişimler) hesaplar.
    """
    df = DatasetService.get_dataset(dataset_id)
    if df is None:
        raise HTTPException(status_code=404, detail="Dataset not found or could not be loaded")
        
    try:
        trends = TrendService.calculate_trends(df)
        return {
            "success": True,
            "data": trends
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Trend hesaplanırken hata oluştu: {str(e)}")
