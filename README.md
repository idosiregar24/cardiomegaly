# Cardiomegaly — Chest X-Ray Screening (DenseNet121 + Grad-CAM)

A full-stack **Clinical Decision Support** web application for automated **Cardiomegaly** screening from chest X-Ray radiographs, featuring **DenseNet121** deep learning classification, **Grad-CAM** visual explainability, **human-in-the-loop** physician validation, and persistent clinical analytics backed by **SQLite 3** on Home Server.

> **Medical Disclaimer:** This system is a research and clinical decision support prototype. Model predictions and Grad-CAM heatmaps are intended to assist clinical review and do not replace formal diagnosis by a licensed radiologist or physician.

---

## Key Features

- **Real-Time Chest X-Ray Inference (`DenseNet121`):** Classifies `256×256` RGB thorax radiographs into `Normal` or `Kardiomegali` with per-class probability scores and measured inference latency (`inference_ms`).
- **Explainable AI with Grad-CAM:** Generates an overlaid `COLORMAP_JET` attention heatmap targeting the final convolutional layer (`conv5_block16_2_conv`) inside `densenet121` so clinicians can inspect which anatomical regions drove the prediction.
- **1-Click Demo Samples:** Includes built-in sample chest X-Ray images (`Normal` and `Cardiomegaly`) in the scanner workspace so reviewers can test end-to-end inference and Grad-CAM immediately without needing local radiographs.
- **Human-in-the-Loop Clinical Validation:** Clinicians can confirm or override the AI prediction, record examiner notes, print/export a formatted PDF report, and persist audit logs to **SQLite 3** (`classification_logs`).
- **Live Clinical Analytics Dashboard:** Displays real-time examination totals, finding distribution, physician agreement rates, monthly trends, and searchable medical record history.
- **Bilingual UI (ID / EN) & Configurable Inference Endpoint:** Switch seamlessly between Indonesian and English, and toggle between a local Flask server and the cloud Hugging Face Spaces deployment via the **Settings** panel.

---

## System Architecture

```mermaid
flowchart LR
    UI["React + Vite Frontend<br/>(Tailwind CSS v4 · Recharts)"] -->|"POST /api/v1/scan-thorax<br/>(multipart/form-data)"| API["Flask + TensorFlow API<br/>(DenseNet121 + Grad-CAM)"]
    API -->|"Prediction + Base64 Grad-CAM<br/>+ inference_ms"| UI
    UI -->|"X-Ray Uploads + Audit Logs<br/>(/records-api)"| DB["Home Server SQLite 3<br/>(server/db_server.py)"]
```

### Tech Stack

| Layer | Technology |
| --- | --- |
| **Frontend** | React 19, Vite, Tailwind CSS v4, Recharts, `@supabase/supabase-js` |
| **Backend API** | Python 3.11, Flask, Flask-CORS, OpenCV (`opencv-python-headless`), Gunicorn |
| **Deep Learning** | TensorFlow / Keras (`DenseNet121_Cardiomegali_HighRes_v2`, `cnn_kardiomegali_256px.keras`) |
| **Database & Storage** | SQLite 3 + local X-Ray upload store (`server/db_server.py`) |
| **Container / Cloud** | Docker (`python:3.11-slim` on port `7860` for Hugging Face Spaces) |

---

## Project Structure

```text
├── backend/
│   ├── app.py                        # Flask API server (/health, /api/v1/model-info, /api/v1/scan-thorax)
│   ├── cnn_kardiomegali_256px.keras  # Trained DenseNet121 model (256x256 RGB -> 2 classes)
│   ├── Dockerfile                    # Production container (Gunicorn on port 7860)
│   ├── requirements.txt              # Python dependencies
│   └── tests/
│       └── test_api.py               # API smoke tests
├── src/
│   ├── assets/                       # Sample X-Ray images & documentation media
│   ├── components/
│   │   ├── TopNav.jsx                # Sticky top navigation with live API health pill & language toggle
│   │   ├── ThoraxScanner.jsx         # Rising hero app window: upload, 1-click samples, Grad-CAM & PDF report
│   │   ├── ShowcaseSections.jsx      # Bento capabilities, staggered metrics & 3-step radiograph workflow
│   │   ├── AnalyticsRecords.jsx      # Real-time Supabase metrics, Recharts analytics & medical record history
│   │   ├── SettingsModal.jsx         # Modal for Local/Cloud endpoint presets & live model probe
│   │   ├── BiodataTim.jsx            # Contributor profiles & roles
│   │   └── Footer.jsx                # Pre-footer CTA, clinical disclaimer & architecture links
│   ├── locales/                      # Bilingual dictionaries (id.js, en.js)
│   ├── services/
│   │   ├── api.js                    # Flask inference & model-info client
│   │   └── recordsService.js         # SQLite 3 medical records & upload client
├── server/
│   └── db_server.py                  # Stdlib Python SQLite 3 REST API (port 3010)
├── deploy/
│   ├── cardiomegaly.idosiregar.my.id.conf  # Nginx vhost (static dist + /records-api proxy)
│   └── install-nginx.sh              # Idempotent aaPanel Nginx installer
├── .env.example                      # Environment variable template
├── index.html
├── package.json
└── vite.config.js
```

---

## API Endpoints

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/health` | Lightweight server & Grad-CAM readiness check |
| `GET` | `/api/v1/model-info` | Returns active model name, backbone, input/output shapes, classes, and Grad-CAM target layer |
| `POST` | `/api/v1/scan-thorax` | Accepts `image` file and `id_pasien`, returns class probabilities, `inference_ms`, and Base64 Grad-CAM PNG |

---

## Local Setup

### 1. Backend (Flask + TensorFlow)

> **Windows Note:** Because TensorFlow includes deeply nested C++ header paths, creating the virtual environment in a short path (e.g., `C:\venvs\cardiomegaly`) avoids Windows `MAX_PATH` extraction errors.

```bash
python -m venv .venv
# Windows PowerShell: .\.venv\Scripts\Activate.ps1
# macOS / Linux:      source .venv/bin/activate

pip install -r backend/requirements.txt
cd backend
python app.py
```

The backend runs on `http://localhost:5000`. Verify it with:

```bash
python backend/tests/test_api.py
```

### 2. Frontend (React + Vite)

```bash
# Optional: start the local SQLite 3 audit-log API (port 3010)
python server/db_server.py

# In another terminal, start the frontend
npm install
npm run dev
```

Open the local URL printed by Vite (e.g., `http://localhost:5173` or `http://localhost:3000`). To point the UI to your local Flask server, open **Settings** in the app and select the **`Local Flask (http://localhost:5000)`** preset.

---

## Docker (Production / Hugging Face Spaces)

```bash
cd backend
docker build -t cardiomegaly-backend .
docker run -p 7860:7860 cardiomegaly-backend
```
