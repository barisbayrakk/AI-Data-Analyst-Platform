from fastapi import APIRouter, HTTPException

from ml.anomaly_detection import AnomalyDetector
from services.capability_service import CapabilityService
from services.dataset_service import DatasetService

router = APIRouter(prefix="/api/anomalies", tags=["Anomalies"])

@router.get("/{dataset_id}")
def get_anomalies(dataset_id: str, contamination: float = 0.02):
    """Veri setinde Isolation Forest ile anomali tespiti gerçekleştirir"""
    df = DatasetService.get_dataset(dataset_id)
    if df is None:
        raise HTTPException(status_code=404, detail="Veri seti bulunamadı.")

    capabilities = CapabilityService.detect_capabilities(df)
    if not capabilities["capabilities"]["anomaly_detection"]:
        return {
            "success": False,
            "message": capabilities["reasons"]["anomaly_detection"],
            "data": None
        }

    try:
        anomaly_res = AnomalyDetector.detect_anomalies(df, contamination=contamination)
        return {
            "success": True,
            "data": anomaly_res
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Anomali tespiti sırasında hata oluştu: {e!s}")
