from fastapi import APIRouter

router = APIRouter(prefix="/api/health", tags=["Health"])

@router.get("/")
def health_check():
    """Sistem ve API sağlık kontrolü"""
    return {
        "status": "healthy",
        "service": "AI Data Analyst API",
        "version": "1.0.0"
    }
