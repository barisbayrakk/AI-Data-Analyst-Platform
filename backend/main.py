import os
import sys

# Ensure backend root is in sys.path
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from api.routes import (
    ai_insights,
    anomalies,
    charts,
    chat,
    clustering,
    data_explorer,
    datasets,
    eda,
    forecasting,
    health,
    models,
    preprocessing,
    quality,
    trends,
)

app = FastAPI(
    title="AI Data Analyst API",
    description="AI Data Analyst uygulaması için FastAPI arka plan servisi",
    version="1.0.0"
)

# Frontend ile iletişim için CORS ayarı
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173", "http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Route tanımlamaları
app.include_router(health.router)
app.include_router(datasets.router)
app.include_router(quality.router)
app.include_router(preprocessing.router)
app.include_router(eda.router)
app.include_router(anomalies.router)
app.include_router(forecasting.router)
app.include_router(models.router)
app.include_router(clustering.router)
app.include_router(ai_insights.router)
app.include_router(data_explorer.router)
app.include_router(charts.router)
app.include_router(chat.router)
app.include_router(trends.router)

@app.get("/")
def read_root():
    return {
        "success": True,
        "message": "AI Data Analyst API çalışıyor"
    }
