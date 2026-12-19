from dataclasses import dataclass
import os


@dataclass(frozen=True)
class AppSettings:
    app_name: str
    app_version: str
    environment: str
    cors_origins: tuple[str, ...]
    max_monte_carlo_draws: int = 25_000
    max_bootstrap_resamples: int = 10_000


def load_settings() -> AppSettings:
    raw_origins = os.getenv("CORS_ORIGINS", "http://localhost:5173,http://127.0.0.1:5173")
    origins = tuple(origin.strip() for origin in raw_origins.split(",") if origin.strip())
    return AppSettings(
        app_name="Stefano Librizzi API",
        app_version=os.getenv("APP_VERSION", "0.1.0"),
        environment=os.getenv("APP_ENV", "local"),
        cors_origins=origins,
    )
