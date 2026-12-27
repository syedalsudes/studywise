from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from .chat import router as chat_router
from .config import CORS_ORIGINS
from .documents import router as documents_router

app = FastAPI(title="Studywise API", version="1.0.0", description="PDF-grounded study assistant API")
app.add_middleware(
    CORSMiddleware,
    allow_origins=CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["GET", "POST", "DELETE"],
    allow_headers=["*"],
)
app.include_router(documents_router)
app.include_router(chat_router)


@app.get("/api/health")
def health() -> dict[str, str]:
    return {"status": "ok", "service": "studywise-api"}


@app.get("/")
def root() -> dict[str, str]:
    return {"service": "Studywise API", "status": "running", "health": "/api/health", "docs": "/docs"}
