import uuid
from pathlib import Path
from typing import Any

from fastapi import APIRouter, File, HTTPException, UploadFile
from fastapi.responses import FileResponse
from starlette.concurrency import run_in_threadpool

from .config import UPLOAD_DIR
from .pdf import extract_pdf_text, split_text
from .storage import delete_document_chunks, document_records, get_mongo_collection, store_document_chunks

router = APIRouter()


@router.post("/api/documents/upload")
async def upload_document(file: UploadFile = File(...), session_id: str = "default") -> dict[str, Any]:
    if not file.filename or not file.filename.lower().endswith(".pdf"):
        raise HTTPException(status_code=400, detail="Please upload a PDF file.")
    content = await file.read()
    if not content:
        raise HTTPException(status_code=400, detail="The uploaded file is empty.")
    if len(content) > 20 * 1024 * 1024:
        raise HTTPException(status_code=413, detail="PDF files must be 20 MB or smaller.")

    document_id = str(uuid.uuid4())
    safe_name = Path(file.filename).name
    path = UPLOAD_DIR / f"{document_id}.pdf"
    await run_in_threadpool(path.write_bytes, content)
    try:
        pages, unreadable_pages = await run_in_threadpool(extract_pdf_text, path)
    except Exception as exc:
        path.unlink(missing_ok=True)
        detail = str(exc) if isinstance(exc, ValueError) else "This PDF could not be read."
        raise HTTPException(status_code=422, detail=detail) from exc

    chunks: list[str] = []
    for page_number, text in enumerate(pages, start=1):
        chunks.extend(split_text(text))
    if not chunks:
        path.unlink(missing_ok=True)
        raise HTTPException(status_code=422, detail="No readable text was found. Check the Gemini OCR connection or upload a clearer PDF.")

    try:
        store_document_chunks(session_id, document_id, safe_name, chunks)
    except Exception as exc:
        path.unlink(missing_ok=True)
        raise HTTPException(status_code=503, detail=f"Document indexing is unavailable: {exc}") from exc

    collection = get_mongo_collection()
    if collection is not None:
        try:
            collection.insert_one({"_id": document_id, "session_id": session_id, "filename": safe_name, "page_count": len(pages), "chunk_count": len(chunks)})
        except Exception:
            pass
    return {
        "document_id": document_id, "filename": safe_name, "page_count": len(pages),
        "chunk_count": len(chunks), "status": "ready", "unreadable_pages": unreadable_pages,
    }


@router.get("/api/documents/{document_id}/file")
def open_document(document_id: str, session_id: str) -> FileResponse:
    try:
        valid_id = str(uuid.UUID(document_id))
    except ValueError as exc:
        raise HTTPException(status_code=404, detail="Document not found.") from exc
    records = document_records(session_id, valid_id)
    path = UPLOAD_DIR / f"{valid_id}.pdf"
    if not records or not path.is_file():
        raise HTTPException(status_code=404, detail="Document not found.")
    return FileResponse(path, media_type="application/pdf", filename=records[0]["filename"], content_disposition_type="inline")


@router.delete("/api/documents/{document_id}")
def delete_document(document_id: str, session_id: str) -> dict[str, str]:
    try:
        delete_document_chunks(session_id, document_id)
    except Exception as exc:
        raise HTTPException(status_code=503, detail=f"Document storage is unavailable: {exc}") from exc

    path = UPLOAD_DIR / f"{document_id}.pdf"
    path.unlink(missing_ok=True)
    collection = get_mongo_collection()
    if collection is not None:
        try:
            collection.delete_one({"_id": document_id, "session_id": session_id})
        except Exception:
            pass
    return {"status": "deleted"}
