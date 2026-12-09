/**
 * API Service untuk Sistem Klasifikasi Kardiomegali
 *
 * Menjembatani Frontend React dengan Backend Flask + TensorFlow (DenseNet121 + Grad-CAM).
 */

const envApiUrl = import.meta.env.VITE_API_BASE_URL?.trim();
export const BASE_URL =
  envApiUrl ||
  (typeof window !== 'undefined' && window.location.hostname === 'cardiomegaly.idosiregar.my.id'
    ? window.location.origin
    : 'https://idosiregar2-cardiomegaly-backend.hf.space');
export const LOCAL_URL = 'http://localhost:5000';

const DEFAULT_CONFIG = {
  backendUrl: BASE_URL,
  useMock: false,
  selectedModel: 'DenseNet121_Cardiomegali_HighRes_v2',
};

export const getApiConfig = () => {
  const saved = localStorage.getItem('cardiomegaly_config');
  if (saved) {
    try {
      const parsed = JSON.parse(saved);
      if (parsed.selectedModel && parsed.selectedModel.includes('Maturation')) {
        localStorage.removeItem('cardiomegaly_config');
        return DEFAULT_CONFIG;
      }
      return { ...DEFAULT_CONFIG, ...parsed };
    } catch {
      return DEFAULT_CONFIG;
    }
  }
  return DEFAULT_CONFIG;
};

export const saveApiConfig = (config) => {
  localStorage.setItem('cardiomegaly_config', JSON.stringify(config));
};

/**
 * Memeriksa status koneksi dan metadata model aktif dari backend Flask.
 * @param {string} [overrideUrl] - URL opsional untuk pengetesan endpoint
 * @param {number} [timeoutMs=6000] - Batas waktu tunggu dalam milidetik
 * @returns {Promise<{online: boolean, latencyMs: number, data: object|null, error?: string}>}
 */
export const fetchModelInfo = async (overrideUrl, timeoutMs = 6000) => {
  const config = getApiConfig();
  const targetUrl = (overrideUrl || config.backendUrl || BASE_URL).replace(/\/+$/, '');
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  const start = performance.now();

  try {
    const response = await fetch(`${targetUrl}/api/v1/model-info`, {
      method: 'GET',
      signal: controller.signal,
    });
    const latencyMs = Math.round(performance.now() - start);
    if (!response.ok) {
      return { online: false, latencyMs, data: null, error: `HTTP ${response.status}` };
    }
    const json = await response.json();
    return { online: true, latencyMs, data: json.data || json };
  } catch (err) {
    const latencyMs = Math.round(performance.now() - start);
    return {
      online: false,
      latencyMs,
      data: null,
      error: err.name === 'AbortError' ? 'Timeout' : (err.message || 'Unreachable'),
    };
  } finally {
    clearTimeout(timer);
  }
};

/**
 * Mengirim gambar rontgen thorax dan ID pasien ke backend Flask untuk dianalisis.
 * @param {File} imageFile - File gambar rontgen (.png / .jpg)
 * @param {string} idPasien - ID Pasien
 * @returns {Promise<object>} Respons JSON dari backend beserta clientDurationMs
 */
export const scanThorax = async (imageFile, idPasien) => {
  const formData = new FormData();
  formData.append('image', imageFile);
  formData.append('id_pasien', idPasien);

  const config = getApiConfig();
  const activeUrl = (config.backendUrl || BASE_URL).replace(/\/+$/, '');
  const start = performance.now();

  const response = await fetch(`${activeUrl}/api/v1/scan-thorax`, {
    method: 'POST',
    body: formData,
  });

  if (!response.ok) {
    throw new Error(`Server returned status ${response.status}`);
  }

  const json = await response.json();
  const clientDurationMs = Math.round(performance.now() - start);
  return { ...json, clientDurationMs };
};
