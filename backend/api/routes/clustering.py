from fastapi import APIRouter, HTTPException

from ml.clustering import ClusterAnalyzer
from services.capability_service import CapabilityService
from services.dataset_service import DatasetService

router = APIRouter(prefix="/api/clustering", tags=["Clustering"])

@router.get("/{dataset_id}")
def get_clustering(dataset_id: str, n_clusters: int | None = None):
    """Veri setinde K-Means kümeleme analizi gerçekleştirir"""
    df = DatasetService.get_dataset(dataset_id)
    if df is None:
        raise HTTPException(status_code=404, detail="Veri seti bulunamadı.")

    capabilities = CapabilityService.detect_capabilities(df)
    if not capabilities["capabilities"]["clustering"]:
        return {
            "success": False,
            "message": capabilities["reasons"]["clustering"],
            "data": None
        }

    try:
        cluster_res = ClusterAnalyzer.cluster(df, n_clusters=n_clusters)
        return {
            "success": True,
            "data": cluster_res
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Kümeleme analizi sırasında hata oluştu: {e!s}")
