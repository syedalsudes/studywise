# Studywise

Studywise is a full-stack, English-language AI study assistant. It answers general questions, supports multi-turn conversations, and can use uploaded PDFs as optional study context.

## First-time setup

1. Install Node.js 18 or newer and Python 3.11 or newer (Python 3.12 is supported).
2. Run `npm install` in the project folder.
3. Create and activate a clean Python environment in PowerShell: `py -3.12 -m venv .venv`, then `.\.venv\Scripts\Activate.ps1`.
4. Run `python -m pip install --upgrade pip`, then `python -m pip install -r backend/requirements.txt`.
5. Copy `.env.example` to a file named `.env` in the project root and add your `GEMINI_API_KEY`. Get a key from [Google AI Studio](https://aistudio.google.com/app/apikey). MongoDB is optional; leave `MONGODB_URI` empty to keep PDF text and metadata locally.
6. Start the API in one terminal from the project folder: `.\start-backend.ps1`. The script explicitly uses the project's `.venv` Python and watches only `backend/`.
7. Start the web app in a second terminal: `npm run dev`.
8. Open `http://localhost:3000`.

PDFs are parsed locally with PyPDF and indexed in a small JSON file using lightweight text matching. The matching passages are sent to Gemini with each question, so PDF upload and ordinary chat do not depend on local machine-learning runtimes or a separate embedding API. Uploads must be text-based PDFs under 20 MB. Scanned PDFs need OCR before upload. Uploaded files and the document index are kept under `backend/`.

## Features

- Answers general questions even when no study documents are uploaded.
- Accepts multiple PDFs by picker, sidebar, or drag and drop. Extracts and indexes text with PyPDF and lightweight local matching.
- Adds relevant uploaded passages to answers and identifies source filenames.
- Keeps chat history and study materials in browser storage, sends recent conversation turns for follow-up questions, and lets you delete individual chats.
- Uses MongoDB for optional document metadata.
- Responsive interface with errors surfaced when the API or credentials are unavailable.

## Configuration

| Variable | Default | Purpose |
| --- | --- | --- |
| `GEMINI_API_KEY` | Required | Enables general and document-grounded AI answers |
| `GEMINI_MODEL` | `gemini-flash-latest` | Gemini model used for chat |
| `GEMINI_FALLBACK_MODEL` | `gemini-3.5-flash-lite` | Backup model tried after temporary Gemini overload, rate-limit, or deadline errors |
| `NEXT_PUBLIC_API_URL` | `http://localhost:8000` | FastAPI URL used by the browser |
| `MONGODB_URI` | Empty | Optional MongoDB connection for document metadata |
| `MONGODB_DATABASE` | `study_assistant` | MongoDB database name |
| `DOCUMENT_INDEX_PATH` | `backend/study_index.json` | Persistent local PDF text index |
| `UPLOAD_DIR` | `backend/uploads` | PDF file storage |
| `CORS_ORIGINS` | `http://localhost:3000` | Comma-separated web origins allowed by the API |

## API

- `GET /api/health` — API health status
- `POST /api/documents/upload` — upload a PDF as multipart form field `file`, with optional `session_id`
- `DELETE /api/documents/{document_id}?session_id=...` — remove a PDF and its indexed chunks
- `POST /api/chat` — JSON body with `question`, `session_id`, and optional `history`

FastAPI interactive documentation is at `http://localhost:8000/docs`. Use the root `.env` file for both the Next.js public API URL and backend secrets. A separate `.env.local` file is not needed for this project.

Run `npm run typecheck` to check TypeScript types and `npm run build` to create a production build.

For public deployment, configure durable private file/vector storage and authentication before accepting user uploads. The local starter stores conversations in the browser and does not include account login.
