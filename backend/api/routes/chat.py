
from fastapi import APIRouter, HTTPException, Query
from pydantic import BaseModel

from services.dataset_service import DatasetService
from services.eda_service import EDAService
from services.ollama_service import OllamaService

router = APIRouter(prefix="/api/chat", tags=["Chat"])

class ChatMessage(BaseModel):
    role: str
    content: str

class ChatRequest(BaseModel):
    message: str
    history: list[ChatMessage] = []

@router.post("/{dataset_id}")
def chat_with_dataset(
    dataset_id: str, 
    req: ChatRequest,
    model: str = Query("qwen2.5:3b")
):
    """Veri setinin profiline dayanarak kullanıcı sorularını yanıtlar"""
    df = DatasetService.get_dataset(dataset_id)
    if df is None:
        raise HTTPException(status_code=404, detail="Veri seti bulunamadı.")
    
    try:
        # EDA özetini çıkararak yapay zekaya göndereceğiz
        eda_summary = EDAService.analyze(df)
        
        # Sadece bağlam için gerekli kısımları alalım ki token limiti dolmasın
        context_data = {
            "numeric_columns": eda_summary.get("numeric_cols", []),
            "categorical_columns": eda_summary.get("categorical_cols", []),
            "numeric_stats": eda_summary.get("numeric_summary", {}),
            "categorical_stats": eda_summary.get("categorical_summary", {})
        }
        
        # Modeli dict formatına çevir
        history_dicts = [{"role": msg.role, "content": msg.content} for msg in req.history]
        
        # Ollama ile sohbet başlat
        response_text = OllamaService.chat_with_data(
            analysis_summary=context_data,
            history=history_dicts,
            message=req.message,
            model_name=model
        )
        
        return {
            "success": True,
            "data": {
                "response": response_text
            }
        }
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Sohbet sırasında hata oluştu: {e!s}")
