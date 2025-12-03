## A2F LipSync – Nvidia Audio2Face / Maxine Demo

End-to-end reference implementation for lip-syncing a high-quality digital face from a static image and audio using a clean, production-ready architecture.

### Tech Stack

- **Frontend**: React + Vite, TypeScript, Axios
- **Backend**: FastAPI, async architecture, Pydantic, background jobs
- **GPU Pipeline**: Nvidia Audio2Face / Maxine integration point encapsulated in `NvidiaA2FService`

---

### Backend Setup

```bash
cd backend
python -m venv .venv
. .venv/Scripts/activate  # Windows PowerShell: .venv\Scripts\Activate.ps1
pip install -r requirements.txt
```

Create a `.env` file (you can base it on `backend/.env.example` if present) and adjust as needed:

- `STORAGE_DIR` – where uploaded media and results are stored
- `MEDIA_URL_BASE` – public base URL for media (usually `http://localhost:8000/media`)
- `A2F_MODEL_DIR` – path to your A2F models
- `A2F_GPU_DEVICE` – GPU id or device string

Run the API:

```bash
uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
```

The API exposes:

- `POST /upload-face` – upload a static face image
- `POST /process-audio` – upload PCM/WAV/WEBM audio
- `POST /generate-lipsync` – start Nvidia A2F pipeline, returns `job_id`
- `GET /result/{job_id}` – poll job status + result video URL
- `GET /health` – health check

Media is served from `/media`.

---

### Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

The app runs by default at `http://localhost:5173` and proxies API calls to `http://localhost:8000` via `/api`.

---

### Integrating Nvidia A2F / Maxine

All GPU-specific logic is isolated in:

- `backend/app/services/a2f_service.py` → `NvidiaA2FService`

Replace the placeholder ffmpeg-based video generation with actual A2F calls:

- Face fitting & retargeting
- Audio-to-blendshape inference
- Temporal smoothing & eye alignment (Maxine where applicable)
- Rendering to frames/video and encoding to MP4 (NVENC recommended)

The background worker `_run_lipsync_background` in `backend/app/routers/lipsync.py` demonstrates how to:

- Track job state (`TaskService`)
- Report progress during long GPU jobs
- Surface errors cleanly to the client

For large-scale or multi-GPU deployments, move this worker into Celery/RQ and back `TaskService` with Redis/DB.

---

### Production Notes

- Replace in-memory `TaskService` with durable storage.
- Harden CORS and auth (e.g., JWT) for multi-tenant environments.
- Introduce rate limiting and file size limits for uploads.
- Add observability (metrics, traces) around GPU jobs.
- Serve the frontend via a reverse proxy (nginx) in front of FastAPI.


