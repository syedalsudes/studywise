import os
from pathlib import Path

from dotenv import load_dotenv

API_DIR = Path(__file__).resolve().parent
load_dotenv(API_DIR.parent / ".env")
load_dotenv(API_DIR / ".env", override=False)

UPLOAD_DIR = Path(os.getenv("UPLOAD_DIR", str(API_DIR / "uploads")))
VECTOR_DIR = Path(os.getenv("CHROMA_PERSIST_DIRECTORY", str(API_DIR / "chroma_data")))
INDEX_PATH = Path(os.getenv("DOCUMENT_INDEX_PATH", str(API_DIR / "study_index.json")))
CORS_ORIGINS = [
    origin.strip().rstrip("/")
    for origin in os.getenv("CORS_ORIGINS", "http://localhost:3000,http://127.0.0.1:3000").split(",")
    if origin.strip()
]

UPLOAD_DIR.mkdir(parents=True, exist_ok=True)
