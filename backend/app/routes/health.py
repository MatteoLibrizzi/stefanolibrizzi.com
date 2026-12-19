from datetime import datetime, timezone
import platform
from fastapi import APIRouter

from app.config import load_settings

router = APIRouter(tags=["system"])


@router.get("/health")
def get_health() -> dict[str, str]:
    settings = load_settings()
    return {
        "status": "ok",
        "service": settings.app_name,
        "version": settings.app_version,
        "environment": settings.environment,
        "python": platform.python_version(),
        "timestamp": datetime.now(timezone.utc).isoformat(),
    }
