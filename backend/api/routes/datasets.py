from fastapi import APIRouter, File, HTTPException, UploadFile
from fastapi.responses import Response

from services.dataset_service import DatasetService
from services.profiling_service import ProfilingService

router = APIRouter(prefix="/api/datasets", tags=["Datasets"])

@router.get("/status")
def datasets_status():
    """Veri seti servisi durum kontrolü"""
    return {
        "success": True,
        "message": "Veri seti servisi aktif"
    }

@router.get("/")
def list_datasets():
    """Sisteme yüklenmiş tüm veri setlerinin geçmişini döndürür"""
    datasets = DatasetService.list_datasets()
    return {
        "success": True,
        "data": datasets
    }

@router.delete("/{dataset_id}")
def delete_dataset(dataset_id: str):
    """Belirtilen veri setini kalıcı olarak siler"""
    success = DatasetService.delete_dataset(dataset_id)
    if not success:
        raise HTTPException(status_code=404, detail="Veri seti bulunamadı veya silinemedi.")
    
    return {
        "success": True,
        "message": "Veri seti başarıyla silindi."
    }


@router.post("/upload")
async def upload_dataset(file: UploadFile = File(...)):
    """CSV veya Excel formatındaki dosyaları sisteme yükler"""
    if not file.filename.endswith(('.csv', '.xlsx', '.xls')):
        raise HTTPException(
            status_code=400,
            detail="Geçersiz dosya türü. Lütfen yalnızca .csv veya .xlsx dosyaları yükleyin."
        )

    try:
        content = await file.read()
        metadata = DatasetService.save_dataset(file.filename, content)
        
        return {
            "success": True,
            "message": "Veri seti başarıyla yüklendi ve işlendi.",
            "data": metadata
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Dosya işlenirken hata oluştu: {e!s}")

@router.get("/{dataset_id}/profile")
def get_dataset_profile(dataset_id: str):
    """Veri setine ait profilleme özetini getirir"""
    df = DatasetService.get_dataset(dataset_id)
    if df is None:
        raise HTTPException(status_code=404, detail="Veri seti bulunamadı.")

    try:
        profile = ProfilingService.profile_dataset(df)
        metadata = DatasetService.get_metadata(dataset_id)
        
        return {
            "success": True,
            "data": {
                "metadata": metadata,
                "profile": profile
            }
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Profil çıkarma sırasında hata oluştu: {e!s}")

@router.get("/{dataset_id}/download")
def download_dataset(dataset_id: str):
    """Bellekteki veriyi CSV formatında indirir"""
    df = DatasetService.get_dataset(dataset_id)
    if df is None:
        raise HTTPException(status_code=404, detail="Veri seti bulunamadı.")
    
    try:
        csv_data = df.to_csv(index=False)
        return Response(
            content=csv_data,
            media_type="text/csv",
            headers={"Content-Disposition": f"attachment; filename={dataset_id}.csv"}
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Veri dışa aktarılırken hata oluştu: {e!s}")

