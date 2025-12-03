from typing import Generator

from .config import Settings, get_settings
from ..services.a2f_service import NvidiaA2FService, A2FPipelineConfig
from ..services.task_service import TaskService


def get_settings_dep() -> Settings:
    """FastAPI dependency for Settings."""
    return get_settings()


def get_a2f_service(settings: Settings | None = None) -> NvidiaA2FService:
    """
    Dependency that returns a NvidiaA2FService instance.

    In a real deployment, this service would hold GPU context and potentially
    loaded model state. We intentionally keep one instance to avoid
    re-initializing expensive GPU resources per request.
    """
    if settings is None:
        settings = get_settings()
    return NvidiaA2FService(
        model_dir=settings.A2F_MODEL_DIR,
        gpu_device=settings.A2F_GPU_DEVICE,
        storage_dir=settings.STORAGE_DIR,
        pipeline_config=A2FPipelineConfig(),
    )


_task_service = TaskService()


def get_task_service() -> TaskService:
    """
    Dependency that returns the task management service.

    This is an in-memory implementation; for production, replace this with
    a Redis-backed or database-backed implementation.
    """
    return _task_service


def get_db() -> Generator[None, None, None]:
    """
    Placeholder for DB session dependency.

    Implement SQLAlchemy session or other DB binding here when needed.
    """
    try:
        yield
    finally:
        ...


