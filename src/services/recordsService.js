/**
 * Client service for the Home Server SQLite 3 medical records & radiograph API (/records-api).
 */

const RECORDS_API_BASE = (import.meta.env.VITE_RECORDS_API_URL || '').trim().replace(/\/+$/, '');

const apiUrl = (path) => `${RECORDS_API_BASE}${path}`;

const parseJsonResponse = async (response, fallbackLabel) => {
  const rawText = await response.text();
  try {
    return JSON.parse(rawText);
  } catch {
    const trimmed = rawText.trim();
    if (trimmed.startsWith('<')) {
      throw new Error(
        `Endpoint /records-api belum terhubung ke SQLite (HTTP ${response.status} HTML). Jalankan deploy/install-nginx.sh di Home Server.`
      );
    }
    throw new Error(`${fallbackLabel} (HTTP ${response.status})`);
  }
};

const fileToDataUrl = (file) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('Gagal membaca berkas citra.'));
    reader.readAsDataURL(file);
  });

/**
 * Upload the reviewed chest X-Ray image to the Home Server upload store.
 * @param {File} imageFile
 * @param {string} patientIdentifier
 * @returns {Promise<string>} Public/relative image URL
 */
export const uploadClassificationImage = async (imageFile, patientIdentifier) => {
  if (!imageFile || !patientIdentifier) {
    throw new Error('Missing imageFile or patientIdentifier for image upload.');
  }

  const extension = imageFile.name.split('.').pop()?.toLowerCase() || 'jpg';
  const dataUrl = await fileToDataUrl(imageFile);

  const response = await fetch(apiUrl('/records-api/upload'), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      patientId: patientIdentifier,
      extension,
      dataUrl,
    }),
  });

  const payload = await parseJsonResponse(response, 'Upload gagal');
  if (!response.ok || payload.status !== 'success') {
    throw new Error(payload.message || `Upload failed (${response.status})`);
  }

  return `${RECORDS_API_BASE}${payload.image_url}`;
};

/**
 * Insert a validated examination log into Home Server SQLite 3.
 * @param {object} payload
 * @returns {Promise<object>}
 */
export const insertClassificationLogAfterReview = async (payload) => {
  const requiredFields = [
    'patient_identifier',
    'image_url',
    'ai_prediction',
    'confidence_score',
    'doctor_validation',
    'validated_by',
  ];

  const missingField = requiredFields.find((field) => {
    const value = payload?.[field];
    return value === undefined || value === null || value === '';
  });

  if (missingField) {
    throw new Error(`Missing required classification log field: ${missingField}`);
  }

  const response = await fetch(apiUrl('/records-api/logs'), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });

  const result = await parseJsonResponse(response, 'Gagal menyimpan log');
  if (!response.ok || result.status !== 'success') {
    throw new Error(result.message || `Failed to save log (${response.status})`);
  }

  return result.data;
};

/**
 * Fetch all classification logs from Home Server SQLite 3.
 * @returns {Promise<Array>}
 */
export const fetchHistoryFromSql = async () => {
  const response = await fetch(apiUrl('/records-api/logs'), { method: 'GET' });
  const result = await parseJsonResponse(response, 'Gagal memuat riwayat');
  if (!response.ok || result.status !== 'success') {
    throw new Error(result.message || `Failed to fetch logs (${response.status})`);
  }
  return result.data || [];
};

/**
 * Delete a classification log from Home Server SQLite 3.
 * @param {string} id
 * @returns {Promise<boolean>}
 */
export const deleteLogFromSql = async (id) => {
  if (!id) throw new Error('Missing ID for deleting log.');
  const response = await fetch(apiUrl(`/records-api/logs/${encodeURIComponent(id)}`), {
    method: 'DELETE',
  });
  const result = await parseJsonResponse(response, 'Gagal menghapus log');
  if (!response.ok || result.status !== 'success') {
    throw new Error(result.message || `Failed to delete log (${response.status})`);
  }
  return true;
};
