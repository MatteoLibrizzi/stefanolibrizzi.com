from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from mangum import Mangum

from app.config import load_settings
from app.routes.health import router as health_router
from app.routes.projects import router as projects_router
from app.routes.stats import router as stats_router


def create_app() -> FastAPI:
    settings = load_settings()
    # Keep docs and OpenAPI under /api/* so CloudFront routes them without special path rules.
    application = FastAPI(
        title=settings.app_name,
        version=settings.app_version,
        docs_url="/api/docs",
        redoc_url="/api/redoc",
        openapi_url="/api/openapi.json",
    )
    if settings.environment == "local" and settings.cors_origins:
        application.add_middleware(
            CORSMiddleware,
            allow_origins=list(settings.cors_origins),
            allow_methods=["GET", "POST", "OPTIONS"],
            allow_headers=["Content-Type", "Authorization"],
        )
    application.include_router(health_router, prefix="/api/v1")
    application.include_router(projects_router, prefix="/api/v1")
    application.include_router(stats_router, prefix="/api/v1")
    return application


app = create_app()
handler = Mangum(app, lifespan="off")
