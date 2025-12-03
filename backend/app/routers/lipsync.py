import logging
from pathlib import Path

from fastapi import APIRouter, BackgroundTasks, Depends, HTTPException, status

from ..core.config import Settings, get_settings
from ..core.dependencies import get_a2f_service, get_task_service
from ..models.schemas import (
    GenerateLipsyncRequest,
    GenerateLipsyncResponse,
    JobStatusEnum,
    JobStatusResponse,
)
from ..services.a2f_service import NvidiaA2FService
from ..services.task_service import JobRecord, TaskService
from ..utils.file_storage import build_media_url
from ..utils.id_generator import generate_id

logger = logging.getLogger(__name__)

router = APIRouter(tags=["lipsync"])


def _run_lipsync_background(
    job_id: str,
    face_id: str,
    audio_id: str,
    settings: Settings,
    a2f_service: NvidiaA2FService,
    task_service: TaskService,
) -> None:
    """
    Background worker callback that runs the GPU-heavy lipsync job.

    NOTE: This runs in-process using FastAPI's BackgroundTasks for simplicity.
    For production, move this to an external worker (Celery/RQ).
    """
    logger.info("Starting lipsync job (job_id=%s)", job_id)
    task_service.update_job(
        job_id,
        status=JobStatusEnum.PROCESSING,
        progress=5,
        message="Initializing GPU pipeline",
    )

    def on_progress(step: int, total_steps: int, status_enum: JobStatusEnum) -> None:
        percent = int((step / max(total_steps, 1)) * 100)
        task_service.update_job(
            job_id,
            status=status_enum,
            progress=percent,
            message=f"Step {step}/{total_steps}",
        )

    try:
        faces_dir = settings.STORAGE_DIR / "faces"
        audio_dir = settings.STORAGE_DIR / "audio"

        face_candidates = list(faces_dir.glob(f"{face_id}*"))
        audio_candidates = list(audio_dir.glob(f"{audio_id}*"))
        if not face_candidates or not audio_candidates:
            raise RuntimeError("Face or audio not found on disk")

        face_path = face_candidates[0]
        audio_path = audio_candidates[0]

        video_path = a2f_service.run_lipsync_job(
            job_id=job_id,
            face_image_path=face_path,
            audio_path=audio_path,
            on_progress=on_progress,
        )

        task_service.update_job(
            job_id,
            status=JobStatusEnum.COMPLETED,
            progress=100,
            message="Completed",
            result_video_path=str(video_path),
        )
        logger.info("Lipsync job completed (job_id=%s)", job_id)
    except Exception as exc:
        logger.exception("Lipsync job failed (job_id=%s): %s", job_id, exc)
        task_service.update_job(
            job_id,
            status=JobStatusEnum.FAILED,
            progress=100,
            message=str(exc),
        )


@router.post(
    "/generate-lipsync",
    response_model=GenerateLipsyncResponse,
    status_code=status.HTTP_202_ACCEPTED,
)
async def generate_lipsync(
    payload: GenerateLipsyncRequest,
    background_tasks: BackgroundTasks,
    settings: Settings = Depends(get_settings),
    a2f_service: NvidiaA2FService = Depends(get_a2f_service),
    task_service: TaskService = Depends(get_task_service),
) -> GenerateLipsyncResponse:
    """
    Trigger Nvidia A2F-based lip-sync generation.

    Returns a job_id, which can be polled via /result/{job_id}.
    """
    job_id = generate_id("job")
    task_service.create_job(job_id)
    background_tasks.add_task(
        _run_lipsync_background,
        job_id=job_id,
        face_id=payload.face_id,
        audio_id=payload.audio_id,
        settings=settings,
        a2f_service=a2f_service,
        task_service=task_service,
    )
    return GenerateLipsyncResponse(job_id=job_id, status=JobStatusEnum.PENDING.value)


@router.get("/result/{job_id}", response_model=JobStatusResponse)
async def get_result(
    job_id: str,
    settings: Settings = Depends(get_settings),
    task_service: TaskService = Depends(get_task_service),
) -> JobStatusResponse:
    """
    Retrieve the status of a lip-sync job, including result URL when ready.
    """
    job: JobRecord | None = task_service.get_job(job_id)
    if not job:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Job not found",
        )

    result_url: str | None = None
    if job.result_video_path:
        result_url = build_media_url(Path(job.result_video_path))

    return JobStatusResponse(
        job_id=job.job_id,
        status=job.status,
        progress=job.progress,
        message=job.message,
        result_video_url=result_url,
        created_at=job.created_at,
        updated_at=job.updated_at,
    )


