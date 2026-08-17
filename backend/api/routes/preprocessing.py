
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel

from services.dataset_service import DatasetService
from services.preprocessing_service import PreprocessingService

router = APIRouter(prefix="/api/preprocessing", tags=["Preprocessing"])

class PreprocessRequest(BaseModel):
    actions: list[str]

@router.get("/{dataset_id}/recommendations")
def get_preprocessing_recommendations(dataset_id: str):
    """Önerilen ön işleme adımlarını getirir"""
    df = DatasetService.get_dataset(dataset_id)
    if df is None:
        raise HTTPException(status_code=404, detail="Veri seti bulunamadı.")

    recommendations = PreprocessingService.get_preprocessing_recommendations(df)
    return {
        "success": True,
        "data": recommendations
    }

@router.post("/{dataset_id}/apply")
def apply_preprocessing_steps(dataset_id: str, req: PreprocessRequest):
    """Seçilen ön işleme adımlarını uygular"""
    df = DatasetService.get_dataset(dataset_id)
    if df is None:
        raise HTTPException(status_code=404, detail="Veri seti bulunamadı.")

    try:
        processed_df, summary = PreprocessingService.apply_preprocessing(df, req.actions)
        # Güncellenmiş df'i belleğe yaz
        DatasetService._datasets_store[dataset_id] = processed_df
        
        return {
            "success": True,
            "message": "Ön işleme başarıyla uygulandı.",
            "data": summary
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Ön işleme sırasında hata oluştu: {e!s}")
