# Studywise

Studywise is a Next.js study assistant with a FastAPI backend. It answers general questions, reads uploaded PDFs, and uses Gemini to answer questions about study materials.

## Project structure

```text
src/
  app/                 Next.js routes, layout, and global styles
  components/          Chat, sidebar, and dialog components
  lib/                 Shared frontend types and API helpers
backend/
  main.py              FastAPI application and routes
  config.py            Environment settings and paths
  chat.py              Gemini chat and progress streaming
  documents.py         PDF upload, opening, and deletion
  pdf.py               Text extraction and Gemini OCR
  storage.py           Document index and optional MongoDB metadata
  requirements.txt     Python dependencies
next.config.mjs        Next.js configuration
start-backend.ps1      Local Windows backend launcher
```

## Run locally

Install Node.js and Python 3.12, then run these commands from the project root in PowerShell.

```powershell
npm ci
py -3.12 -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r backend/requirements.txt
Copy-Item .env.example .env
```

Add your Gemini key to the root `.env` file. Keep the local API URL as `http://localhost:8000`. If you already have a working `.env`, keep it and skip the copy command.

Start the backend in one terminal.

```powershell
.\start-backend.ps1
```

Start the frontend in another terminal.

```powershell
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). The API documentation is at [http://localhost:8000/docs](http://localhost:8000/docs).

## Deploy the backend on Render

Push the repository to GitHub, then create a **Web Service** in the [Render dashboard](https://dashboard.render.com/). Select the Python runtime and use these settings.

| Setting | Value |
| --- | --- |
| Root Directory | Leave empty |
| Build Command | `pip install -r backend/requirements.txt` |
| Start Command | `uvicorn backend.main:app --host 0.0.0.0 --port $PORT` |
| Health Check Path | `/api/health` |

Add these environment variables in Render. Replace the placeholders with your own values.

```env
PYTHON_VERSION=3.12.10
GEMINI_API_KEY=your_gemini_api_key
GEMINI_MODEL=gemini-flash-latest
GEMINI_FALLBACK_MODEL=gemini-3.5-flash-lite
CORS_ORIGINS=https://your-project.vercel.app
DOCUMENT_INDEX_PATH=/var/data/study_index.json
UPLOAD_DIR=/var/data/uploads
```

Use your working Gemini model if it differs. `GEMINI_OCR_MODEL` is optional and defaults to `GEMINI_MODEL`. `MONGODB_URI` and `MONGODB_DATABASE` are optional and only store document metadata.

For persistent PDFs, attach a Render persistent disk mounted at `/var/data`. Persistent disks require a paid service. Without a disk, local files can disappear on restart or redeploy. See the [Render disk guide](https://render.com/docs/disks).

Deploy and copy the service URL. Open `https://your-service.onrender.com/api/health` to check the API.

## Deploy the frontend on Vercel

Import the same GitHub repository in [Vercel](https://vercel.com/new/import). Select **Next.js** and leave the Root Directory at `./`. Use the default build and output settings. Remove any custom Output Directory override.

Add this environment variable in Vercel for Production and any Preview environments you use.

```env
NEXT_PUBLIC_API_URL=https://your-service.onrender.com
```

Deploy, then copy the actual Vercel production URL. Update `CORS_ORIGINS` on Render to that exact origin and redeploy the backend. You can add multiple origins separated by commas for preview deployments.

Gemini credentials belong in Render. Never put them in a `NEXT_PUBLIC_` variable. Vercel applies environment changes to new deployments, so redeploy the frontend after changing its API URL.

## Deployment notes

- Hosted builds use the standard Next.js `.next` output directory. Windows development retains a local OneDrive workaround.
- Existing local PDFs and chat history do not automatically move to the hosted service. Upload PDFs again on the live site.
- Scanned pages are sent to Gemini for text recognition and can consume API quota. Password-protected PDFs need to be unlocked before upload. The upload limit is 20 MB.
- Chat history is stored in the browser. The application has no account login.

## Useful commands

```powershell
npm run typecheck
npm run build
```

The API exposes `/api/health`, `/api/documents/upload`, `/api/documents/{document_id}/file`, `/api/chat`, and `/api/chat/stream`.
