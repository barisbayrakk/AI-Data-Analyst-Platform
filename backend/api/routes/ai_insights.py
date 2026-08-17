from fastapi import APIRouter, HTTPException

from ml.anomaly_detection import AnomalyDetector
from ml.forecasting import TimeSeriesForecaster
from services.capability_service import CapabilityService
from services.dataset_service import DatasetService
from services.eda_service import EDAService
from services.ollama_service import OllamaService
from services.profiling_service import ProfilingService
from services.quality_service import QualityService

router = APIRouter(prefix="/api/ai-insights", tags=["AI Insights"])

@router.get("/{dataset_id}")
def get_ai_insights(dataset_id: str, model: str = "llama3"):
    """Python analiz sonuçlarını derleyip Ollama lokal LLM üzerinden AI içgörüleri üretir"""
    df = DatasetService.get_dataset(dataset_id)
    if df is None:
        raise HTTPException(status_code=404, detail="Veri seti bulunamadı.")

    try:
        profile = ProfilingService.profile_dataset(df)
        quality = QualityService.evaluate_quality(df)
        EDAService.analyze(df)
        capabilities = CapabilityService.detect_capabilities(df)

        anomalies_summary = None
        if capabilities["capabilities"]["anomaly_detection"]:
            anom_res = AnomalyDetector.detect_anomalies(df)
            anomalies_summary = anom_res["summary"]

        forecast_summary = None
        if capabilities["capabilities"]["forecasting"]:
            fc_res = TimeSeriesForecaster.forecast(df, days_ahead=30)
            forecast_summary = fc_res["summary"]

        # Yapılandırılmış analiz özeti
        analysis_summary = {
            "dataset_info": profile["overview"],
            "data_quality": {
                "score": quality["quality_score"],
                "status": quality["status"]
            },
            "anomalies": anomalies_summary,
            "forecast": forecast_summary
        }

        insights_res = OllamaService.generate_insights(analysis_summary, model_name=model)
        return {
            "success": True,
            "data": insights_res
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"AI içgörüleri üretilirken hata oluştu: {e!s}")
