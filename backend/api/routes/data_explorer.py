import math

from fastapi import APIRouter, HTTPException, Query
from fastapi.responses import Response

from services.dataset_service import DatasetService

router = APIRouter(prefix="/api/explorer", tags=["Data Explorer"])

@router.get("/{dataset_id}")
def get_dataset_page(
    dataset_id: str, 
    page: int = Query(1, ge=1), 
    limit: int = Query(50, ge=1, le=500),
    sort_by: str = Query(None),
    sort_dir: str = Query("asc")
):
    """Veri setinin belirli bir sayfasını (pagination) sıralama yeteneğiyle JSON formatında döndürür"""
    df = DatasetService.get_dataset(dataset_id)
    if df is None:
        raise HTTPException(status_code=404, detail="Veri seti bulunamadı.")
        
    if sort_by and sort_by in df.columns:
        df = df.sort_values(by=sort_by, ascending=(sort_dir == "asc"))

    total_rows = len(df)
    total_pages = math.ceil(total_rows / limit)

    # DataFrame'de NaN değerleri None ile değiştir (JSON için güvenli)
    df_safe = df.replace({float('nan'): None})

    start_idx = (page - 1) * limit
    end_idx = start_idx + limit
    
    # Sadece istenen sayfa kadarını al
    page_data = df_safe.iloc[start_idx:end_idx].to_dict(orient="records")
    
    return {
        "success": True,
        "data": {
            "columns": df.columns.tolist(),
            "rows": page_data,
            "pagination": {
                "total_rows": total_rows,
                "total_pages": total_pages,
                "current_page": page,
                "limit": limit
            }
        }
    }

@router.get("/{dataset_id}/download")
def download_dataset(dataset_id: str):
    """Temizlenmiş / işlenmiş veri setini CSV formatında indirme linki olarak döner"""
    df = DatasetService.get_dataset(dataset_id)
    if df is None:
        raise HTTPException(status_code=404, detail="Veri seti bulunamadı.")
    
    # DataFrame'i CSV string'e çevir
    csv_data = df.to_csv(index=False)
    
    meta = DatasetService.get_metadata(dataset_id)
    filename = meta.get("filename", "dataset.csv") if meta else "dataset.csv"
    
    # İndirme ismi olarak clean_ öneki ekleyelim
    download_name = f"clean_{filename}" if not filename.startswith("clean_") else filename
    
    return Response(
        content=csv_data,
        media_type="text/csv",
        headers={"Content-Disposition": f'attachment; filename="{download_name}"'}
    )
