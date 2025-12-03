from datetime import datetime
from enum import Enum
from typing import Optional

from pydantic import BaseModel, HttpUrl


class UploadFaceResponse(BaseModel):
    """Response payload for uploaded face image."""

    face_id: str
    image_url: HttpUrl


class ProcessAudioResponse(BaseModel):
    """Response payload for uploaded audio."""

    audio_id: str
    audio_url: HttpUrl


class GenerateLipsyncRequest(BaseModel):
    """Request payload to start a lipsync generation job."""

    face_id: str
    audio_id: str


class GenerateLipsyncResponse(BaseModel):
    """Response containing the created job identifier."""

    job_id: str
    status: str


class JobStatusEnum(str, Enum):
    """Enumeration of possible job statuses."""

    PENDING = "PENDING"
    PROCESSING = "PROCESSING"
    COMPLETED = "COMPLETED"
    FAILED = "FAILED"


class JobStatusResponse(BaseModel):
    """Status and metadata for an asynchronous lipsync job."""

    job_id: str
    status: JobStatusEnum
    progress: int
    message: Optional[str] = None
    result_video_url: Optional[HttpUrl] = None
    created_at: datetime
    updated_at: datetime


