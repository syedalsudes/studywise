import json
import os
import re
import sqlite3
import threading
import uuid
from collections import Counter
from typing import Any

from .config import INDEX_PATH, VECTOR_DIR

_mongo_client: Any = None
_index_lock = threading.RLock()


def _legacy_chroma_documents() -> list[dict[str, str]]:
    """Read old Chroma text metadata with sqlite3, without importing Chroma/ONNX."""
    database = VECTOR_DIR / "chroma.sqlite3"
    if not database.exists():
        return []
    rows: dict[str, dict[str, str]] = {}
    try:
        connection = sqlite3.connect(f"file:{database.as_posix()}?mode=ro", uri=True, timeout=2)
        try:
            for row_id, key, value in connection.execute(
                "SELECT id, key, string_value FROM embedding_metadata "
                "WHERE key IN ('chroma:document', 'session_id', 'document_id', 'filename')"
            ):
                if value is not None:
                    rows.setdefault(str(row_id), {})[key] = str(value)
        finally:
            connection.close()
    except sqlite3.Error:
        return []
    migrated = []
    for row in rows.values():
        if row.get("chroma:document") and row.get("session_id"):
            migrated.append({
                "id": f"legacy-{uuid.uuid4()}",
                "session_id": row["session_id"],
                "document_id": row.get("document_id", "legacy"),
                "filename": row.get("filename", "Study material"),
                "text": row["chroma:document"],
            })
    return migrated


def _load_document_index() -> list[dict[str, str]]:
    with _index_lock:
        if INDEX_PATH.exists():
            try:
                data = json.loads(INDEX_PATH.read_text(encoding="utf-8"))
                return data if isinstance(data, list) else []
            except (OSError, json.JSONDecodeError):
                return []
        documents = _legacy_chroma_documents()
        if documents:
            _save_document_index(documents)
        return documents


def _save_document_index(documents: list[dict[str, str]]) -> None:
    INDEX_PATH.parent.mkdir(parents=True, exist_ok=True)
    temporary = INDEX_PATH.with_suffix(INDEX_PATH.suffix + ".tmp")
    temporary.write_text(json.dumps(documents, ensure_ascii=False), encoding="utf-8")
    temporary.replace(INDEX_PATH)


def store_document_chunks(session_id: str, document_id: str, filename: str, chunks: list[str]) -> None:
    with _index_lock:
        documents = _load_document_index()
        documents.extend({
            "id": f"{document_id}-{index}", "session_id": session_id,
            "document_id": document_id, "filename": filename, "text": chunk,
        } for index, chunk in enumerate(chunks))
        _save_document_index(documents)


def document_records(session_id: str, document_id: str) -> list[dict[str, str]]:
    return [
        item for item in _load_document_index()
        if item.get("session_id") == session_id and item.get("document_id") == document_id
    ]


def select_document_context(session_id: str, question: str, document_ids: list[str]) -> list[dict[str, str]]:
    records = [item for item in _load_document_index() if item.get("session_id") == session_id]
    if not document_ids:
        named = list(dict.fromkeys(
            item["document_id"] for item in records
            if item.get("filename") and item["filename"].lower() in question.lower()
        ))
        if named:
            document_ids = named
        elif re.search(r"\b(all|both|these|the|my|uploaded|attached)\s+(pdfs|documents|files|notes)\b", question, re.I):
            document_ids = list(dict.fromkeys(item["document_id"] for item in records))[-20:]
        elif re.search(r"\b(this|that|the|uploaded|attached)\s+(pdf|document|file|notes)\b", question, re.I):
            document_ids = list(dict.fromkeys(item["document_id"] for item in records))[-1:]
    if not document_ids:
        return search_document_chunks(session_id, question, limit=8)
    ranked = search_document_chunks(session_id, question, limit=40, document_ids=set(document_ids))
    groups = []
    for document_id in document_ids:
        chunks = [item for item in records if item.get("document_id") == document_id]
        if not chunks:
            continue
        relevant = [item for item in ranked if item.get("document_id") == document_id][:3]
        positions = sorted({round(i * (len(chunks) - 1) / 4) for i in range(5)})
        groups.append(list({item["id"]: item for item in [*relevant, *(chunks[i] for i in positions)]}.values()))
    # Include passages from each selected PDF, including long documents.
    return [group[i] for i in range(8) for group in groups if i < len(group)][:24]


def search_document_chunks(
    session_id: str, question: str, limit: int = 5, document_ids: set[str] | None = None
) -> list[dict[str, str]]:
    words = [word for word in re.findall(r"[a-z0-9]{2,}", question.lower()) if word not in {
        "the", "and", "for", "with", "from", "what", "when", "where", "which", "who", "why", "how", "about", "this", "that", "are", "was", "were", "can", "could", "would", "please", "explain", "tell", "me"
    }]
    if not words:
        return []
    query = Counter(words)
    matches = []
    with _index_lock:
        documents = _load_document_index()
        for document in documents:
            if document.get("session_id") != session_id:
                continue
            if document_ids and document.get("document_id") not in document_ids:
                continue
            terms = Counter(re.findall(r"[a-z0-9]{2,}", document.get("text", "").lower()))
            score = sum(min(count, terms[word]) for word, count in query.items())
            if score:
                matches.append((score, document))
    matches.sort(key=lambda item: item[0], reverse=True)
    return [document for _, document in matches[:limit]]


def delete_document_chunks(session_id: str, document_id: str) -> None:
    with _index_lock:
        documents = _load_document_index()
        _save_document_index([
            document for document in documents
            if not (document.get("session_id") == session_id and document.get("document_id") == document_id)
        ])


def get_mongo_collection() -> Any:
    global _mongo_client
    uri = os.getenv("MONGODB_URI")
    if not uri:
        return None
    if _mongo_client is None:
        from pymongo import MongoClient
        _mongo_client = MongoClient(uri, serverSelectionTimeoutMS=2500)
    return _mongo_client[os.getenv("MONGODB_DATABASE", "study_assistant")]["documents"]
