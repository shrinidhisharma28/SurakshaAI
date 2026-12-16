"""Environment-backed paths and model settings for the backend."""

import os
from pathlib import Path

from dotenv import load_dotenv

BACKEND_ROOT = Path(__file__).resolve().parents[1]
PROJECT_ROOT = BACKEND_ROOT.parent
load_dotenv(BACKEND_ROOT / ".env", override=False)


def configured_path(variable: str, default: Path) -> Path:
    """Resolve a configured path; relative values are relative to backend/."""
    value = os.getenv(variable)
    path = Path(value).expanduser() if value else default
    if not path.is_absolute():
        path = BACKEND_ROOT / path
    return path.resolve()


CHROMA_PATH = configured_path(
    "SURAKSHAAI_CHROMA_PATH",
    BACKEND_ROOT / "storage" / "chroma_db",
)
MODEL_NAME_OR_PATH = os.getenv(
    "SURAKSHAAI_EMBEDDING_MODEL",
    "sentence-transformers/all-MiniLM-L6-v2",
)
MODEL_LOCAL_FILES_ONLY = os.getenv(
    "SURAKSHAAI_MODEL_LOCAL_FILES_ONLY", "false"
).strip().lower() in {"1", "true", "yes", "on"}
try:
    MIN_RETRIEVAL_SIMILARITY = float(
        os.getenv("SURAKSHAAI_MIN_RETRIEVAL_SIMILARITY", "0.25")
    )
except ValueError:
    MIN_RETRIEVAL_SIMILARITY = 0.25
if not -1.0 <= MIN_RETRIEVAL_SIMILARITY <= 1.0:
    MIN_RETRIEVAL_SIMILARITY = 0.25
RAW_DATA_PATH = configured_path(
    "SURAKSHAAI_RAW_DATA_DIR",
    PROJECT_ROOT / "data" / "raw",
)
