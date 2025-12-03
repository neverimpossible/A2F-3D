from __future__ import annotations

from dataclasses import dataclass, field
from datetime import datetime
from threading import Lock
from typing import Dict, Optional

from ..models.schemas import JobStatusEnum


@dataclass
class JobRecord:
    """In-memory representation of a lipsync job."""

    job_id: str
    status: JobStatusEnum = JobStatusEnum.PENDING
    progress: int = 0
    message: Optional[str] = None
    result_video_path: Optional[str] = None
    created_at: datetime = field(default_factory=datetime.utcnow)
    updated_at: datetime = field(default_factory=datetime.utcnow)


class TaskService:
    """
    In-memory job tracking service.

    For production, replace with a Redis or database-backed implementation
    and use Celery/RQ workers for distributed GPU processing.
    """

    def __init__(self) -> None:
        self._jobs: Dict[str, JobRecord] = {}
        self._lock = Lock()

    def create_job(self, job_id: str) -> JobRecord:
        """Create and register a new job record."""
        with self._lock:
            job = JobRecord(job_id=job_id)
            self._jobs[job_id] = job
        return job

    def get_job(self, job_id: str) -> Optional[JobRecord]:
        """Return job record by id if present."""
        return self._jobs.get(job_id)

    def update_job(
        self,
        job_id: str,
        *,
        status: Optional[JobStatusEnum] = None,
        progress: Optional[int] = None,
        message: Optional[str] = None,
        result_video_path: Optional[str] = None,
    ) -> Optional[JobRecord]:
        """
        Update an existing job record and return it, or None if missing.
        """
        with self._lock:
            job = self._jobs.get(job_id)
            if not job:
                return None
            if status is not None:
                job.status = status
            if progress is not None:
                job.progress = progress
            if message is not None:
                job.message = message
            if result_video_path is not None:
                job.result_video_path = result_video_path
            job.updated_at = datetime.utcnow()
            return job


