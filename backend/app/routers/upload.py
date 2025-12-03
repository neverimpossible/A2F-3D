from fastapi import APIRouter, Depends, HTTPException, UploadFile, status

from ..core.config import Settings, get_settings
from ..models.schemas import ProcessAudioResponse, UploadFaceResponse
from ..utils.file_storage import build_media_url, save_upload_file

router = APIRouter(tags=["upload"])


@router.post(
    "/upload-face",
    response_model=UploadFaceResponse,
    status_code=status.HTTP_201_CREATED,
)
async def upload_face(
    file: UploadFile,
    settings: Settings = Depends(get_settings),
) -> UploadFaceResponse:
    """Upload a static face image to be used for lip-sync."""
    if file.content_type not in ("image/jpeg", "image/png", "image/webp"):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Unsupported image format. Use JPEG/PNG/WebP.",
        )

    face_id, path = save_upload_file(file, subdir="faces", prefix="face")
    image_url = build_media_url(path)
    return UploadFaceResponse(face_id=face_id, image_url=image_url)


@router.post(
    "/process-audio",
    response_model=ProcessAudioResponse,
    status_code=status.HTTP_201_CREATED,
)
async def process_audio(
    file: UploadFile,
    settings: Settings = Depends(get_settings),
) -> ProcessAudioResponse:
    """
    Upload raw PCM/WAV audio to be used for lip-sync.

    In production, normalize audio (sample rate, mono) to match A2F expectations.
    """
    if file.content_type not in (
        "audio/wav",
        "audio/x-wav",
        "audio/mpeg",
        "audio/webm",
        "audio/ogg",
    ):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Unsupported audio format. Use WAV/MP3/OGG/WEBM.",
        )

    audio_id, path = save_upload_file(file, subdir="audio", prefix="audio")
    audio_url = build_media_url(path)
    return ProcessAudioResponse(audio_id=audio_id, audio_url=audio_url)


