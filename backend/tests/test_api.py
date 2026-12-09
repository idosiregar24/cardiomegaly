"""Smoke tests for the Cardiomegaly Flask API endpoints."""
import os
import sys
import requests

BASE_URL = os.environ.get("API_BASE_URL", "http://127.0.0.1:5000")
SAMPLE_IMAGE = os.path.join(
    os.path.dirname(__file__),
    "..",
    "..",
    "src",
    "assets",
    "Dataset Normal & Kardiomegalitas",
    "Normal.JPG",
)


def test_health():
    res = requests.get(f"{BASE_URL}/health", timeout=10)
    assert res.status_code == 200, f"Unexpected status: {res.status_code}"
    payload = res.json()
    assert payload.get("status") == "ok"
    print("PASS /health:", payload)


def test_model_info():
    res = requests.get(f"{BASE_URL}/api/v1/model-info", timeout=10)
    assert res.status_code == 200, f"Unexpected status: {res.status_code}"
    payload = res.json()
    assert payload.get("status") == "success"
    assert "DenseNet121" in payload["data"]["arsitektur_backbone"]
    print("PASS /api/v1/model-info:", payload["data"]["nama_model"])


def test_scan_thorax():
    if not os.path.exists(SAMPLE_IMAGE):
        raise FileNotFoundError(f"Sample image not found: {SAMPLE_IMAGE}")
    with open(SAMPLE_IMAGE, "rb") as img:
        res = requests.post(
            f"{BASE_URL}/api/v1/scan-thorax",
            files={"image": ("Normal.JPG", img, "image/jpeg")},
            data={"id_pasien": "SMOKE_TEST_001"},
            timeout=60,
        )
    assert res.status_code == 200, f"Unexpected status: {res.status_code} {res.text}"
    payload = res.json()
    assert payload.get("status") == "success"
    data = payload["data"]
    assert data["deskripsi_klinis"] in ("Normal", "Kardiomegali")
    assert data["url_visualisasi_gradcam"].startswith("data:image/png;base64,")
    print(
        "PASS /api/v1/scan-thorax:",
        data["deskripsi_klinis"],
        data["persentase_keyakinan"],
        f"({data.get('inference_ms')} ms)",
    )


if __name__ == "__main__":
    try:
        test_health()
        test_model_info()
        test_scan_thorax()
    except Exception as exc:
        print("FAIL:", exc)
        sys.exit(1)
