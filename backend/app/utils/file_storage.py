from pathlib import Path
from typing import Tuple

from fastapi import UploadFile

from ..core.config import get_settings
from .id_generator import generate_id


def save_upload_file(file: UploadFile, subdir: str, prefix: str) -> Tuple[str, Path]:
    """
    Save an uploaded file to a storage subdirectory.

    Returns (generated_id, absolute_path).
    """
    settings = get_settings()
    dir_path = settings.STORAGE_DIR / subdir
    dir_path.mkdir(parents=True, exist_ok=True)

    file_id = generate_id(prefix)
    extension = Path(file.filename or "").suffix or ".bin"
    file_path = dir_path / f"{file_id}{extension}"

    with file_path.open("wb") as f:
        f.write(file.file.read())

    return file_id, file_path


def build_media_url(path: Path) -> str:
    """Build a public media URL for a file path under STORAGE_DIR."""
    settings = get_settings()
    rel = path.as_posix().replace(settings.STORAGE_DIR.as_posix(), "").lstrip("/")
    return f"{settings.MEDIA_URL_BASE}/{rel}"


