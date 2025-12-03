from functools import lru_cache
from pathlib import Path

from pydantic import BaseSettings, Field


class Settings(BaseSettings):
    """Application settings loaded from environment variables / .env."""

    APP_NAME: str = "A2F LipSync Service"
    APP_VERSION: str = "1.0.0"
    DEBUG: bool = False

    BACKEND_HOST: str = "0.0.0.0"
    BACKEND_PORT: int = 8000

    STORAGE_DIR: Path = Field(default=Path("data/storage"))
    MEDIA_URL_BASE: str = "http://localhost:8000/media"

    A2F_MODEL_DIR: Path = Field(default=Path("models/a2f"))
    A2F_GPU_DEVICE: str = "0"

    # CORS
    CORS_ORIGINS: str = "*"

    class Config:
        env_file = ".env"
        env_file_encoding = "utf-8"


@lru_cache()
def get_settings() -> Settings:
    """Return cached application settings."""
    settings = Settings()
    settings.STORAGE_DIR.mkdir(parents=True, exist_ok=True)
    return settings


