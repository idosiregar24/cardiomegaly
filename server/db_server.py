#!/usr/bin/env python3
"""
Lightweight SQLite 3 REST API server for Cardiomegaly clinical audit logs & X-Ray uploads.
Uses Python standard library only (zero external dependencies).
Default bind: 127.0.0.1:3010
"""

from datetime import datetime, timezone
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
import base64
import json
import mimetypes
import os
import re
import sqlite3
import uuid
from urllib.parse import urlparse

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DATA_DIR = os.environ.get("CARDIOMEGALY_DATA_DIR", os.path.join(os.path.dirname(BASE_DIR), "data"))
UPLOAD_DIR = os.path.join(DATA_DIR, "uploads")
DB_PATH = os.environ.get("CARDIOMEGALY_DB_PATH", os.path.join(DATA_DIR, "cardiomegaly.db"))
HOST = os.environ.get("RECORDS_API_HOST", "127.0.0.1")
PORT = int(os.environ.get("RECORDS_API_PORT", "3010"))

os.makedirs(UPLOAD_DIR, exist_ok=True)

ALLOWED_ORIGIN_RE = re.compile(
    r"^https?://(cardiomegaly\.idosiregar\.my\.id|localhost(:\d+)?|127\.0\.0\.1(:\d+)?)$"
)

INITIAL_SEED_LOGS = [
    ("cm-seed-1", "RM-2026-041", "Budi Santoso", 54, "/api/placeholder/1", "Kardiomegali", 94.60, 1, "dr. S. Pratama", "2026-06-14T08:30:00Z"),
    ("cm-seed-2", "RM-2026-042", "Siti Rahayu", 41, "/api/placeholder/2", "Normal", 96.20, 1, "dr. S. Pratama", "2026-06-14T09:15:00Z"),
    ("cm-seed-3", "RM-2026-043", "Hendra Wijaya", 62, "/api/placeholder/3", "Kardiomegali", 89.40, 1, "dr. A. Lestari", "2026-06-13T14:20:00Z"),
    ("cm-seed-4", "RM-2026-044", "Rina Kusuma", 29, "/api/placeholder/4", "Normal", 98.10, 1, "dr. A. Lestari", "2026-05-22T11:05:00Z"),
    ("cm-seed-5", "RM-2026-045", "Ahmad Fauzi", 48, "/api/placeholder/5", "Normal", 64.50, 0, "dr. S. Pratama", "2026-05-18T16:40:00Z"),
    ("cm-seed-6", "RM-2026-046", "Dewi Anggraini", 57, "/api/placeholder/6", "Kardiomegali", 91.80, 1, "dr. S. Pratama", "2026-04-29T10:12:00Z"),
]


def get_conn():
    """Return a SQLite connection with row dictionary access."""
    conn = sqlite3.connect(DB_PATH, timeout=15)
    conn.row_factory = sqlite3.Row
    return conn


def init_db():
    """Create schema if missing and seed initial clinical showcase records once."""
    with get_conn() as conn:
        conn.execute("PRAGMA journal_mode=WAL;")
        conn.execute(
            """
            CREATE TABLE IF NOT EXISTS classification_logs (
                id TEXT PRIMARY KEY,
                patient_identifier TEXT NOT NULL,
                patient_name TEXT,
                patient_age INTEGER,
                image_url TEXT NOT NULL,
                ai_prediction TEXT NOT NULL,
                confidence_score REAL NOT NULL,
                doctor_validation INTEGER,
                validated_by TEXT,
                validated_at TEXT,
                created_at TEXT NOT NULL
            );
            """
        )
        conn.execute(
            "CREATE INDEX IF NOT EXISTS idx_logs_created_at ON classification_logs(created_at DESC);"
        )
        count = conn.execute("SELECT COUNT(*) FROM classification_logs").fetchone()[0]
        if count == 0:
            conn.executemany(
                """
                INSERT INTO classification_logs (
                    id, patient_identifier, patient_name, patient_age, image_url,
                    ai_prediction, confidence_score, doctor_validation, validated_by, validated_at, created_at
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                """,
                [
                    (rid, pid, pname, page, img, pred, conf, val, vby, ts, ts)
                    for (rid, pid, pname, page, img, pred, conf, val, vby, ts) in INITIAL_SEED_LOGS
                ],
            )
        conn.commit()


def format_log_row(row):
    """Map SQLite row into the frontend medical record structure."""
    doctor_val = None if row["doctor_validation"] is None else bool(row["doctor_validation"])
    created_at = row["created_at"]
    validated_by = row["validated_by"]
    patient_id = row["patient_identifier"]
    if doctor_val is not None:
        notes = f"Hasil diverifikasi oleh {validated_by}: {'BENAR' if doctor_val else 'SALAH'}"
    else:
        notes = "Menunggu review medis."

    return {
        "id": row["id"],
        "patientId": patient_id,
        "patientIdentifier": patient_id,
        "name": row["patient_name"] if row["patient_name"] else f"Pasien {patient_id}",
        "age": "-" if row["patient_age"] is None else str(row["patient_age"]),
        "gender": "-",
        "date": created_at[:10],
        "createdAt": created_at,
        "status": row["ai_prediction"],
        "confidence": float(row["confidence_score"] or 0),
        "notes": notes,
        "model": "DenseNet121",
        "sqlLogId": row["id"],
        "imageUrl": row["image_url"],
        "filePreview": row["image_url"],
        "aiPrediction": row["ai_prediction"],
        "confidenceScore": float(row["confidence_score"] or 0),
        "doctorValidation": doctor_val,
        "validatedBy": validated_by,
        "validatedAt": row["validated_at"],
    }


class RecordsHandler(BaseHTTPRequestHandler):
    """HTTP request handler for classification logs and radiograph uploads."""

    protocol_version = "HTTP/1.1"

    def log_message(self, format, *args):
        print(f"[SQLiteAPI] {self.address_string()} - {format % args}")

    def _send_cors_headers(self):
        origin = self.headers.get("Origin", "")
        if origin and ALLOWED_ORIGIN_RE.match(origin):
            self.send_header("Access-Control-Allow-Origin", origin)
            self.send_header("Vary", "Origin")
        self.send_header("Access-Control-Allow-Methods", "GET, POST, DELETE, OPTIONS")
        self.send_header("Access-Control-Allow-Headers", "Content-Type")

    def _send_json(self, status_code, payload):
        body = json.dumps(payload).encode("utf-8")
        self.send_response(status_code)
        self._send_cors_headers()
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def _read_json_body(self):
        length = int(self.headers.get("Content-Length", "0"))
        if length <= 0 or length > 25 * 1024 * 1024:
            raise ValueError("Invalid request body size.")
        raw = self.rfile.read(length)
        return json.loads(raw.decode("utf-8"))

    def do_OPTIONS(self):
        self.send_response(204)
        self._send_cors_headers()
        self.send_header("Content-Length", "0")
        self.end_headers()

    def do_GET(self):
        path = urlparse(self.path).path

        if path == "/records-api/health":
            with get_conn() as conn:
                count = conn.execute("SELECT COUNT(*) FROM classification_logs").fetchone()[0]
            return self._send_json(200, {"status": "ok", "db": "sqlite3", "count": count})

        if path == "/records-api/logs":
            with get_conn() as conn:
                rows = conn.execute(
                    "SELECT * FROM classification_logs ORDER BY created_at DESC"
                ).fetchall()
            return self._send_json(200, {"status": "success", "data": [format_log_row(r) for r in rows]})

        if path.startswith("/records-api/uploads/"):
            filename = os.path.basename(path[len("/records-api/uploads/"):])
            file_path = os.path.join(UPLOAD_DIR, filename)
            if not filename or not os.path.isfile(file_path):
                return self._send_json(404, {"status": "error", "message": "File not found."})
            ctype, _ = mimetypes.guess_type(file_path)
            with open(file_path, "rb") as f:
                data = f.read()
            self.send_response(200)
            self._send_cors_headers()
            self.send_header("Content-Type", ctype or "application/octet-stream")
            self.send_header("Cache-Control", "public, max-age=2592000")
            self.send_header("Content-Length", str(len(data)))
            self.end_headers()
            self.wfile.write(data)
            return

        return self._send_json(404, {"status": "error", "message": "Not found."})

    def do_POST(self):
        path = urlparse(self.path).path

        if path == "/records-api/upload":
            try:
                body = self._read_json_body()
                data_url = body.get("dataUrl") or body.get("base64Data") or ""
                patient_id = re.sub(r"[^a-zA-Z0-9_-]", "-", str(body.get("patientId", "xray")))
                ext = re.sub(r"[^a-z0-9]", "", str(body.get("extension", "jpg")).lower()) or "jpg"

                if "," in data_url:
                    data_url = data_url.split(",", 1)[1]
                raw_bytes = base64.b64decode(data_url)

                filename = f"{patient_id}-{uuid.uuid4().hex[:12]}.{ext}"
                target = os.path.join(UPLOAD_DIR, filename)
                with open(target, "wb") as f:
                    f.write(raw_bytes)

                return self._send_json(201, {"status": "success", "image_url": f"/records-api/uploads/{filename}"})
            except Exception as exc:
                return self._send_json(400, {"status": "error", "message": str(exc)})

        if path == "/records-api/logs":
            try:
                body = self._read_json_body()
                required = ["patient_identifier", "image_url", "ai_prediction", "confidence_score", "validated_by"]
                for key in required:
                    if body.get(key) in (None, ""):
                        raise ValueError(f"Missing required field: {key}")

                row_id = str(uuid.uuid4())
                now_iso = datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")
                validated_at = body.get("validated_at") or now_iso
                patient_name = str(body.get("patient_name", "")).strip() or None
                raw_age = body.get("patient_age")
                patient_age = int(raw_age) if raw_age not in (None, "") else None
                doctor_val = 1 if bool(body.get("doctor_validation")) else 0

                with get_conn() as conn:
                    conn.execute(
                        """
                        INSERT INTO classification_logs (
                            id, patient_identifier, patient_name, patient_age, image_url,
                            ai_prediction, confidence_score, doctor_validation, validated_by, validated_at, created_at
                        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                        """,
                        (
                            row_id,
                            str(body["patient_identifier"]),
                            patient_name,
                            patient_age,
                            str(body["image_url"]),
                            str(body["ai_prediction"]),
                            float(body["confidence_score"]),
                            doctor_val,
                            str(body["validated_by"]),
                            validated_at,
                            now_iso,
                        ),
                    )
                    conn.commit()
                    inserted = conn.execute(
                        "SELECT * FROM classification_logs WHERE id = ?", (row_id,)
                    ).fetchone()

                return self._send_json(201, {"status": "success", "data": format_log_row(inserted)})
            except Exception as exc:
                return self._send_json(400, {"status": "error", "message": str(exc)})

        return self._send_json(404, {"status": "error", "message": "Not found."})

    def do_DELETE(self):
        path = urlparse(self.path).path
        if not path.startswith("/records-api/logs/"):
            return self._send_json(404, {"status": "error", "message": "Not found."})

        log_id = os.path.basename(path[len("/records-api/logs/"):])
        with get_conn() as conn:
            row = conn.execute(
                "SELECT image_url FROM classification_logs WHERE id = ?", (log_id,)
            ).fetchone()
            if not row:
                return self._send_json(404, {"status": "error", "message": "Record not found."})

            conn.execute("DELETE FROM classification_logs WHERE id = ?", (log_id,))
            conn.commit()

        img_url = row["image_url"] or ""
        if img_url.startswith("/records-api/uploads/"):
            fname = os.path.basename(img_url)
            fpath = os.path.join(UPLOAD_DIR, fname)
            if os.path.isfile(fpath):
                os.remove(fpath)

        return self._send_json(200, {"status": "success"})


if __name__ == "__main__":
    init_db()
    server = ThreadingHTTPServer((HOST, PORT), RecordsHandler)
    print(f"[SQLiteAPI] Serving {DB_PATH} on http://{HOST}:{PORT}")
    server.serve_forever()
