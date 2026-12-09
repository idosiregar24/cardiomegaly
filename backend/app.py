# -*- coding: utf-8 -*-
"""
Backend API Server — Sistem Klasifikasi Kardiomegali
Model: DenseNet121_Cardiomegali_HighRes_v2 (.onnx / .keras)
Input: 256×256 RGB | Output: 2 kelas (Normal / Kardiomegali)
"""

import os
import time
import cv2
import base64
import numpy as np
from flask import Flask, request, jsonify
from flask_cors import CORS

app = Flask(__name__)

# CORS: Izinkan domain produksi & localhost development
_cors_origins = os.environ.get(
    "CORS_ORIGINS",
    "https://cardiomegaly.idosiregar.my.id,http://cardiomegaly.idosiregar.my.id,https://cardiomegaly.vercel.app,https://cardiomegaly-inky.vercel.app,http://localhost:5173,http://localhost:5174,http://localhost:3000"
).split(",")
CORS(app, origins=_cors_origins, supports_credentials=False)


# ==========================================
# 1. KONFIGURASI & MEMUAT MODEL (ONNX / TF)
# ==========================================
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
KERAS_FILENAME = "cnn_kardiomegali_256px.keras"
ONNX_FILENAME = "cnn_kardiomegali_256px.onnx"
HEAD_FILENAME = "cnn_gradcam_head.npz"

KERAS_PATH = os.path.join(BASE_DIR, KERAS_FILENAME)
ONNX_PATH = os.path.join(BASE_DIR, ONNX_FILENAME)
HEAD_PATH = os.path.join(BASE_DIR, HEAD_FILENAME)

INPUT_SIZE = (256, 256)  # RGB 256×256
CLASS_NAMES = ["Normal", "Kardiomegali"]
MODEL_NAME = "DenseNet121_Cardiomegali_HighRes_v2"
MODEL_INPUT_SHAPE = "(None, 256, 256, 3)"
MODEL_OUTPUT_SHAPE = "(None, 2)"
GRADCAM_LAYER_NAME = "conv5_block16_2_conv"

BACKEND_MODE = os.environ.get("INFERENCE_BACKEND", "auto").strip().lower()
TEMP_DIR = os.path.join(BASE_DIR, "static", "temp")
os.makedirs(TEMP_DIR, exist_ok=True)

ort_session = None
gradcam_head = None
tf = None
tf_model = None
ACTIVE_RUNTIME = None
MODEL_FILENAME = KERAS_FILENAME


def _init_onnx_runtime():
    """Muat model ONNX + bobot head NumPy untuk inferensi hemat memori."""
    import onnxruntime as ort
    sess_opts = ort.SessionOptions()
    sess_opts.intra_op_num_threads = int(os.environ.get("OMP_NUM_THREADS", "2"))
    session = ort.InferenceSession(ONNX_PATH, sess_options=sess_opts, providers=["CPUExecutionProvider"])
    head_npz = np.load(HEAD_PATH)
    return session, {k: head_npz[k] for k in head_npz.files}


def _init_tf_runtime():
    """Muat model Keras penuh via TensorFlow."""
    import tensorflow as tf_lib
    if not os.path.exists(KERAS_PATH):
        raise FileNotFoundError(
            f"[FATAL] Model tidak ditemukan di: {KERAS_PATH}\n"
            f"Pastikan file '{KERAS_FILENAME}' berada di folder backend/."
        )
    loaded = tf_lib.keras.models.load_model(KERAS_PATH)
    densenet_sub = next((l for l in loaded.layers if l.name == "densenet121"), None)
    layer_name = None
    if densenet_sub is not None:
        for sub in reversed(densenet_sub.layers):
            if "conv" in sub.name and hasattr(sub, "kernel"):
                layer_name = sub.name
                break
    return tf_lib, loaded, layer_name


_can_onnx = os.path.exists(ONNX_PATH) and os.path.exists(HEAD_PATH)
if BACKEND_MODE == "onnx" or (BACKEND_MODE == "auto" and _can_onnx):
    try:
        ort_session, gradcam_head = _init_onnx_runtime()
        ACTIVE_RUNTIME = "onnxruntime"
        MODEL_FILENAME = ONNX_FILENAME
        print(f"[INFO] Model ONNX '{MODEL_NAME}' dimuat dari: {ONNX_PATH}")
    except Exception as exc:
        if BACKEND_MODE == "onnx":
            raise
        print(f"[WARN] Gagal memuat ONNX Runtime ({exc}), fallback ke TensorFlow.")

if ACTIVE_RUNTIME is None:
    tf, tf_model, detected_layer = _init_tf_runtime()
    ACTIVE_RUNTIME = "tensorflow"
    MODEL_FILENAME = KERAS_FILENAME
    MODEL_NAME = tf_model.name
    MODEL_INPUT_SHAPE = str(tf_model.input_shape)
    MODEL_OUTPUT_SHAPE = str(tf_model.output_shape)
    if detected_layer:
        GRADCAM_LAYER_NAME = detected_layer
    print(f"[INFO] Model TF '{MODEL_NAME}' berhasil dimuat dari: {KERAS_PATH}")


# ==========================================
# 2. INFERENSI, GRAD-CAM & OVERLAY
# ==========================================
def _compute_numpy_gradcam(conv_outputs, densenet_features, head):
    """Hitung gradien eksak Grad-CAM terhadap conv5_block16_2_conv dengan NumPy."""
    h0 = densenet_features.mean(axis=(1, 2))
    z1 = h0 @ head["W1"] + head["b1"]
    a1 = np.maximum(0.0, z1)
    b1_out = head["bn128_scale"] * (a1 - head["bn128_mean"]) + head["bn128_beta"]
    z2 = b1_out @ head["W2"] + head["b2"]
    a2 = np.maximum(0.0, z2)
    logits = a2 @ head["W3"] + head["b3"]
    exp_l = np.exp(logits - np.max(logits, axis=-1, keepdims=True))
    probs = exp_l / np.sum(exp_l, axis=-1, keepdims=True)

    pred_index = int(np.argmax(probs[0]))
    d_probs = np.zeros_like(probs)
    d_probs[0, pred_index] = 1.0
    d_logits = probs * (d_probs - np.sum(probs * d_probs, axis=-1, keepdims=True))
    d_a2 = d_logits @ head["W3"].T
    d_z2 = d_a2 * (z2 > 0)
    d_b1 = d_z2 @ head["W2"].T
    d_a1 = d_b1 * head["bn128_scale"]
    d_z1 = d_a1 * (z1 > 0)
    d_h0 = d_z1 @ head["W1"].T

    spatial_area = densenet_features.shape[1] * densenet_features.shape[2]
    d_features = np.broadcast_to(d_h0[:, None, None, :] / spatial_area, densenet_features.shape)
    s = int(head["slice_start"][0])
    e = int(head["slice_end"][0])
    d_conv = d_features[:, :, :, s:e] * (densenet_features[:, :, :, s:e] > 0) * head["dn_bn_scale"][s:e]
    pooled_grads = np.mean(d_conv, axis=(0, 1, 2))

    heatmap = conv_outputs[0] @ pooled_grads
    return np.maximum(heatmap, 0.0) / (np.max(heatmap) + 1e-10)


def _predict_onnx(img_array):
    """Jalankan inferensi ONNX Runtime + Grad-CAM eksak."""
    conv_out, dn_feat, preds = ort_session.run(
        ["conv_outputs", "densenet_features", "predictions"],
        {"input_image": img_array},
    )
    heatmap = _compute_numpy_gradcam(conv_out, dn_feat, gradcam_head)
    return preds[0], heatmap


def make_gradcam_heatmap(img_array, model_ref, layer_name):
    """Generate Grad-CAM heatmap for DenseNet121 functional sublayer (TensorFlow)."""
    if layer_name is None or tf is None:
        return None
    try:
        ops = getattr(model_ref, "operations", model_ref.layers)
        densenet_layer = None
        densenet_index = -1
        for i, op in enumerate(ops):
            if op.name == "densenet121":
                densenet_layer = op
                densenet_index = i
                break

        # Samakan praproses ImageNet DenseNet121 ((x / 255 - mean) / std) sebelum sub-model
        x = tf.constant(tf.keras.applications.densenet.preprocess_input(img_array.copy()))

        target_layer = densenet_layer.get_layer(layer_name)
        densenet_grad_model = tf.keras.Model(
            inputs=densenet_layer.input,
            outputs=[target_layer.output, densenet_layer.output],
        )

        with tf.GradientTape() as tape:
            conv_outputs, densenet_features = densenet_grad_model(x, training=False)
            tape.watch(conv_outputs)
            y = densenet_features
            for op in ops[densenet_index + 1:]:
                y = op(y, training=False) if ("dropout" in op.name or "bn" in op.name) else op(y)
            pred_index = tf.argmax(y[0])
            class_channel = y[:, pred_index]

        grads = tape.gradient(class_channel, conv_outputs)
        if grads is None:
            print("[WARN] Grad-CAM: gradients are None.")
            return None

        pooled_grads = tf.reduce_mean(grads, axis=(0, 1, 2))
        heatmap = tf.squeeze(conv_outputs[0] @ pooled_grads[..., tf.newaxis])
        heatmap = tf.maximum(heatmap, 0) / (tf.reduce_max(heatmap) + 1e-10)
        return heatmap.numpy()
    except Exception as exc:
        print(f"[WARN] Grad-CAM Error: {exc}")
        return None


def _predict_tf(img_array):
    """Jalankan inferensi TensorFlow + Grad-CAM."""
    predictions = tf_model.predict(img_array, verbose=0)[0]
    heatmap = make_gradcam_heatmap(img_array, tf_model, GRADCAM_LAYER_NAME)
    return predictions, heatmap


def generate_overlay_gradcam(original_img_path, heatmap, output_path, alpha=0.4):
    """Overlay Grad-CAM heatmap onto the original image."""
    try:
        with open(original_img_path, "rb") as f:
            file_bytes = np.frombuffer(f.read(), dtype=np.uint8)
            img = cv2.imdecode(file_bytes, cv2.IMREAD_COLOR)
        if img is None:
            return False
        heatmap_resized = cv2.resize(heatmap, (img.shape[1], img.shape[0]))
        heatmap_scaled = np.uint8(255 * heatmap_resized)
        heatmap_color = cv2.applyColorMap(heatmap_scaled, cv2.COLORMAP_JET)
        superimposed_img = np.clip(heatmap_color * alpha + img, 0, 255).astype(np.uint8)

        _, img_encoded = cv2.imencode('.png', superimposed_img)
        with open(output_path, "wb") as f:
            f.write(img_encoded.tobytes())
        return True
    except Exception as exc:
        print(f"[WARN] Overlay Error: {exc}")
        return False


# ==========================================
# 3. ROUTE / ENDPOINT API
# ==========================================
@app.route('/api/v1/scan-thorax', methods=['POST'])
def scan_thorax():
    if 'image' not in request.files:
        return jsonify({"status": "error", "message": "Tidak ada file gambar."}), 400

    file = request.files['image']
    id_pasien = request.form.get('id_pasien', 'PASIEN_UNKNOWN').strip().replace(" ", "_")
    safe_name = os.path.basename(file.filename or "xray.png")
    temp_img_path = os.path.join(TEMP_DIR, f"raw_{id_pasien}_{safe_name}")
    file.save(temp_img_path)

    try:
        with open(temp_img_path, "rb") as f:
            file_bytes = np.frombuffer(f.read(), dtype=np.uint8)
            img_raw = cv2.imdecode(file_bytes, cv2.IMREAD_COLOR)
        if img_raw is None:
            raise ValueError("Berkas citra rusak atau format tidak didukung.")

        img_rgb = cv2.cvtColor(img_raw, cv2.COLOR_BGR2RGB)
        img_resized = cv2.resize(img_rgb, INPUT_SIZE, interpolation=cv2.INTER_AREA)
        img_array = np.expand_dims(img_resized.astype(np.float32), axis=0)

        t_start = time.perf_counter()
        if ACTIVE_RUNTIME == "onnxruntime":
            predictions, heatmap = _predict_onnx(img_array)
        else:
            predictions, heatmap = _predict_tf(img_array)
        inference_ms = (time.perf_counter() - t_start) * 1000.0

        pred_class = int(np.argmax(predictions))
        prediction_prob = float(predictions[pred_class])
        status_diagnosa = CLASS_NAMES[pred_class]

        gradcam_base64_url = None
        if heatmap is not None:
            local_output_path = os.path.join(TEMP_DIR, f"result_{id_pasien}.png")
            if generate_overlay_gradcam(temp_img_path, heatmap, local_output_path):
                with open(local_output_path, 'rb') as f:
                    gradcam_bytes = f.read()
                gradcam_base64_url = "data:image/png;base64," + base64.b64encode(gradcam_bytes).decode('utf-8')
                if os.path.exists(local_output_path):
                    os.remove(local_output_path)

        if os.path.exists(temp_img_path):
            os.remove(temp_img_path)

        normal_pct = float(predictions[0]) * 100
        cardiomegaly_pct = float(predictions[1]) * 100

        return jsonify({
            "status": "success",
            "message": "Analisis citra berhasil diproses.",
            "data": {
                "id_pasien": id_pasien,
                "label_kardiomegali": pred_class,
                "deskripsi_klinis": status_diagnosa,
                "nilai_probabilitas": prediction_prob,
                "persentase_keyakinan": f"{prediction_prob * 100:.2f}%",
                "normal_percentage": round(normal_pct, 2),
                "cardiomegaly_percentage": round(cardiomegaly_pct, 2),
                "inference_ms": round(inference_ms, 1),
                "url_visualisasi_gradcam": gradcam_base64_url,
                "model_info": {
                    "nama": MODEL_NAME,
                    "input_shape": MODEL_INPUT_SHAPE,
                    "arsitektur": "DenseNet121",
                    "runtime": ACTIVE_RUNTIME
                }
            }
        }), 200

    except Exception as exc:
        import traceback
        traceback.print_exc()
        if os.path.exists(temp_img_path):
            os.remove(temp_img_path)
        return jsonify({"status": "error", "message": f"Gagal memproses: {str(exc)}"}), 500


@app.route('/health', methods=['GET'])
def health_check():
    """Health check endpoint untuk monitoring server & cold-start."""
    return jsonify({
        "status": "ok",
        "model": MODEL_NAME,
        "runtime": ACTIVE_RUNTIME,
        "gradcam_ready": GRADCAM_LAYER_NAME is not None
    }), 200


@app.route('/api/v1/model-info', methods=['GET'])
def model_info():
    """Endpoint untuk menampilkan informasi model yang aktif."""
    return jsonify({
        "status": "success",
        "data": {
            "nama_model": MODEL_NAME,
            "file_model": MODEL_FILENAME,
            "input_shape": MODEL_INPUT_SHAPE,
            "output_shape": MODEL_OUTPUT_SHAPE,
            "arsitektur_backbone": "DenseNet121",
            "jumlah_kelas": len(CLASS_NAMES),
            "nama_kelas": CLASS_NAMES,
            "gradcam_layer": GRADCAM_LAYER_NAME,
            "resolusi_input": f"{INPUT_SIZE[0]}×{INPUT_SIZE[1]} RGB",
            "runtime": ACTIVE_RUNTIME
        }
    }), 200


if __name__ == '__main__':
    print("\n" + "=" * 60)
    print(f"  BACKEND SERVER KARDIOMEGALI — DenseNet121 ({ACTIVE_RUNTIME})")
    print(f"  Model: {MODEL_FILENAME}")
    print(f"  Input: {INPUT_SIZE[0]}×{INPUT_SIZE[1]} RGB")
    print(f"  Kelas: {CLASS_NAMES}")
    print(f"  Grad-CAM Layer: {GRADCAM_LAYER_NAME}")
    print("=" * 60)
    print("  Server berjalan di http://localhost:5000")
    print("=" * 60 + "\n")
    app.run(host='0.0.0.0', port=5000, debug=False, use_reloader=False)
