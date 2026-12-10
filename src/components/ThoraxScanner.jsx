import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Activity,
  AlertCircle,
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  FileEdit,
  Loader2,
  Printer,
  RotateCcw,
  Upload,
} from 'lucide-react';
import { BASE_URL, getApiConfig, scanThorax } from '../services/api';
import {
  insertClassificationLogAfterReview,
  uploadClassificationImage,
} from '../services/recordsService';
import { GButton as Button, GModal as MedicalModal, GBadge as StatusBadge } from './medical/ClinicalUI';
import { useTranslation } from '../lib/TranslationContext';
import sampleNormalImg from '../assets/Dataset Normal & Kardiomegalitas/Normal.JPG';
import sampleCardioImg from '../assets/Dataset Normal & Kardiomegalitas/Kardiomegalitas.JPG';

const CONFIDENCE_THRESHOLD = 70;
const DIAGNOSIS_OPTIONS = ['Normal', 'Kardiomegali'];

const normalizeResult = (response, fallbackPatientId) => {
  const data = response?.data || response || {};
  const prediction =
    data.ai_prediction ||
    data.prediction ||
    (Number(data.label_kardiomegali) === 1 ? 'Kardiomegali' : 'Normal');

  const rawConfidence = data.confidence_score ?? data.confidence ?? data.nilai_probabilitas ?? 0;
  const confidence = Number(rawConfidence) <= 1 ? Number(rawConfidence) * 100 : Number(rawConfidence);

  return {
    patient_identifier: data.patient_identifier || data.id_pasien || fallbackPatientId,
    image_url: data.image_url || null,
    gradcam_url: data.gradcam_url || data.url_visualisasi_gradcam || null,
    ai_prediction: prediction,
    confidence_score: Number(confidence.toFixed(2)),
    normal_percentage:
      data.normal_percentage ??
      (prediction === 'Normal' ? Number(confidence.toFixed(2)) : Number((100 - confidence).toFixed(2))),
    cardiomegaly_percentage:
      data.cardiomegaly_percentage ??
      (prediction === 'Kardiomegali' ? Number(confidence.toFixed(2)) : Number((100 - confidence).toFixed(2))),
    inference_ms: data.inference_ms ?? null,
    client_duration_ms: response?.clientDurationMs ?? null,
  };
};

function FileDropzone({
  filePreview,
  selectedFile,
  dragActive,
  isAnalyzing,
  processingStep,
  inputRef,
  onDrop,
  onDrag,
  onFile,
  onRemove,
  t,
}) {
  const stepKeys = ['scan_step_1', 'scan_step_2', 'scan_step_3'];
  const currentStepText = t(stepKeys[processingStep % stepKeys.length]);

  return (
    <div
      onClick={() => {
        if (!isAnalyzing) inputRef.current?.click();
      }}
      onDragEnter={isAnalyzing ? undefined : onDrag}
      onDragOver={isAnalyzing ? undefined : onDrag}
      onDragLeave={isAnalyzing ? undefined : onDrag}
      onDrop={isAnalyzing ? undefined : onDrop}
      aria-busy={isAnalyzing}
      className={`flex min-h-[296px] items-center justify-center rounded-xl border border-dashed p-6 transition-colors duration-150 ${
        isAnalyzing
          ? 'cursor-wait border-[rgba(37,99,235,0.4)] bg-[#F5F9FF]'
          : dragActive
            ? 'cursor-pointer border-[#2563EB] bg-[#EFF6FF]'
            : 'cursor-pointer border-[rgba(17,24,39,0.16)] bg-[#F6F8FB] hover:border-[rgba(37,99,235,0.32)] hover:bg-[#ECF2FA]'
      }`}
    >
      <input
        ref={inputRef}
        type="file"
        accept="image/png,image/jpeg,image/jpg"
        disabled={isAnalyzing}
        onChange={(event) => onFile(event.target.files?.[0])}
        className="hidden"
      />

      {!selectedFile ? (
        <div className="pointer-events-none text-center max-w-xs">
          <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl bg-white text-[#4B5565] border border-[rgba(17,24,39,0.09)]">
            <Upload className="w-4 h-4" strokeWidth={1.5} />
          </div>
          <p className="mt-3.5 text-sm font-medium text-[#111827]">{t('scan_drop_title')}</p>
          <p className="mt-1 text-xs text-[#6B7487]">{t('scan_drop_sub')}</p>
        </div>
      ) : (
        <div className="text-center w-full max-w-sm">
          <div className={`relative mx-auto flex h-44 w-44 items-center justify-center overflow-hidden rounded-xl border bg-[#090D14] transition-colors ${
            isAnalyzing ? 'border-[#2563EB] shadow-[0_0_0_3px_rgba(37,99,235,0.14)]' : 'border-[rgba(17,24,39,0.12)]'
          }`}>
            {filePreview && (
              <img
                src={filePreview}
                alt={t('res_xray')}
                className={`max-h-full max-w-full object-contain transition-opacity duration-300 ${isAnalyzing ? 'opacity-85' : 'opacity-100'}`}
              />
            )}

            {isAnalyzing && (
              <div className="pointer-events-none absolute inset-0" aria-hidden="true">
                {/* Corner alignment brackets */}
                <span className="absolute top-2 left-2 h-3 w-3 border-t-2 border-l-2 border-[#60A5FA]" />
                <span className="absolute top-2 right-2 h-3 w-3 border-t-2 border-r-2 border-[#60A5FA]" />
                <span className="absolute bottom-2 left-2 h-3 w-3 border-b-2 border-l-2 border-[#60A5FA]" />
                <span className="absolute bottom-2 right-2 h-3 w-3 border-b-2 border-r-2 border-[#60A5FA]" />

                {/* Sweeping vertical scan beam */}
                <div className="animate-xray-scan absolute inset-x-0 flex flex-col items-center">
                  <div className="h-[2px] w-full bg-[#60A5FA] shadow-[0_0_12px_3px_rgba(59,130,246,0.75)]" />
                  <div className="h-8 w-full bg-gradient-to-b from-[rgba(59,130,246,0.22)] to-transparent" />
                </div>
              </div>
            )}
          </div>

          <p className="mt-3 truncate text-xs font-medium text-[#111827] font-mono-num">{selectedFile.name}</p>

          {isAnalyzing ? (
            <div className="mt-3 mx-auto max-w-xs space-y-2 animate-fade-in">
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#DBEAFE]">
                <div className="animate-indeterminate-bar h-full w-2/5 rounded-full bg-[#2563EB]" />
              </div>
              <div className="flex items-center justify-center gap-2 text-xs font-medium text-[#1D4ED8]">
                <span className="relative flex h-2 w-2 shrink-0">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#3B82F6] opacity-75" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-[#2563EB]" />
                </span>
                <span>{currentStepText}</span>
              </div>
              <p className="text-[11px] text-[#6B7487]">{t('scan_processing_note')}</p>
            </div>
          ) : (
            <button
              type="button"
              onClick={(event) => {
                event.stopPropagation();
                onRemove();
              }}
              className="mt-2 rounded-lg border border-[rgba(220,38,38,0.22)] bg-[#FEF2F2] px-3 py-1.5 text-xs font-medium text-[#B91C1C] hover:bg-[#FEE2E2] transition-colors cursor-pointer"
            >
              {t('scan_remove')}
            </button>
          )}
        </div>
      )}
    </div>
  );
}

function ResultPanel({
  result,
  filePreview,
  finalDiagnosis,
  setFinalDiagnosis,
  validatedBy,
  setValidatedBy,
  isSaving,
  onSaveAndReset,
  onDiscard,
  error,
  t,
}) {
  const isLowConfidence = result.confidence_score < CONFIDENCE_THRESHOLD;
  const doctorValidation = finalDiagnosis === result.ai_prediction;
  const knowledge = (finalDiagnosis || result.ai_prediction) === 'Kardiomegali'
    ? t('res_knowledge_cardio', { id: result.patient_identifier })
    : t('res_knowledge_normal', { id: result.patient_identifier });

  const patientName = result.patient_name || '-';
  const patientAge = result.patient_age ?? '-';

  return (
    <div className="space-y-5 animate-fade-in">
      <div className="flex flex-wrap items-center justify-between gap-3 no-print">
        <Button type="button" variant="secondary" onClick={onDiscard}>
          <ArrowLeft className="w-4 h-4" strokeWidth={1.5} />
          {t('res_back')}
        </Button>
        <div className="flex items-center gap-3">
          {result.inference_ms !== null && (
            <span className="text-xs font-mono-num text-[#4B5565] bg-[#F6F7FB] border border-[rgba(17,24,39,0.08)] px-3 py-1.5 rounded-lg">
              Inference {result.inference_ms}ms
            </span>
          )}
          <Button type="button" variant="secondary" onClick={() => window.print()}>
            <Printer className="w-4 h-4" strokeWidth={1.5} />
            {t('res_print')}
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
        <section className="rounded-xl border border-[rgba(17,24,39,0.08)] bg-[#F6F7FB] p-5 xl:col-span-5">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-medium text-[#111827]">{t('res_exam_images')}</h3>
            <span className="text-xs font-mono-num text-[#6B7487]">256×256 RGB</span>
          </div>
          <div className="mt-4 grid grid-cols-2 gap-3.5">
            <div>
              <p className="mb-2 text-xs text-[#4B5565]">{t('res_xray')}</p>
              <div className="flex aspect-square items-center justify-center overflow-hidden rounded-xl border border-[rgba(17,24,39,0.12)] bg-[#090D14]">
                {filePreview && <img src={filePreview} alt={t('res_xray')} className="max-h-full max-w-full object-contain" />}
              </div>
            </div>
            <div>
              <p className="mb-2 text-xs text-[#4B5565]">{t('res_gradcam')}</p>
              <div className="flex aspect-square items-center justify-center overflow-hidden rounded-xl border border-[rgba(17,24,39,0.12)] bg-[#090D14]">
                {result.gradcam_url ? (
                  <img src={result.gradcam_url} alt={t('res_gradcam')} className="max-h-full max-w-full object-contain" />
                ) : (
                  <p className="px-4 text-center text-xs text-[#6B7487]">{t('res_no_gradcam')}</p>
                )}
              </div>
            </div>
          </div>
          <p className="mt-4 text-xs leading-relaxed text-[#6B7487]">
            {t('res_gradcam_note')}
          </p>
        </section>

        <section className="space-y-4 xl:col-span-7">
          <div className="rounded-xl border border-[rgba(17,24,39,0.08)] bg-white p-5">
            <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
              <div>
                <p className="text-xs text-[#6B7487]">{t('res_model_output')}</p>
                <div className="mt-2 flex flex-wrap items-center gap-3">
                  <StatusBadge status={result.ai_prediction} />
                  <span className="text-2xl font-medium text-[#111827] font-mono-num">
                    {result.confidence_score.toFixed(2)}%
                  </span>
                </div>
                <div className="mt-3 flex flex-wrap gap-x-6 gap-y-1 text-xs text-[#4B5565]">
                  <span>{t('res_patient')}: <strong className="font-medium text-[#111827]">{patientName}</strong></span>
                  <span>{t('res_age')}: <strong className="font-medium text-[#111827] font-mono-num">{patientAge === '-' ? '-' : `${patientAge} ${t('res_year_short')}`}</strong></span>
                  <span>ID: <strong className="font-medium text-[#111827] font-mono-num">{result.patient_identifier}</strong></span>
                </div>
              </div>
              {isLowConfidence && (
                <span className="rounded-md border border-[rgba(180,83,9,0.22)] bg-[#FFFBEB] px-2.5 py-1 text-xs font-medium text-[#B45309] inline-flex items-center gap-1.5">
                  <AlertTriangle className="w-3.5 h-3.5" strokeWidth={1.5} />
                  {t('res_low_conf')}
                </span>
              )}
            </div>

            <div className="mt-5 grid grid-cols-2 gap-3.5">
              <div className="rounded-xl border border-[rgba(22,163,74,0.22)] bg-[#ECFDF3] p-4">
                <p className="text-xs text-[#15803D]">{t('res_normal')}</p>
                <p className="mt-1 text-xl font-medium text-[#15803D] font-mono-num">
                  {Number(result.normal_percentage).toFixed(2)}%
                </p>
                <div className="mt-2.5 h-1.5 rounded-full bg-[rgba(22,163,74,0.18)] overflow-hidden">
                  <div className="h-full rounded-full bg-[#15803D]" style={{ width: `${result.normal_percentage}%` }} />
                </div>
              </div>
              <div className="rounded-xl border border-[rgba(220,38,38,0.22)] bg-[#FEF2F2] p-4">
                <p className="text-xs text-[#B91C1C]">{t('res_cardio')}</p>
                <p className="mt-1 text-xl font-medium text-[#B91C1C] font-mono-num">
                  {Number(result.cardiomegaly_percentage).toFixed(2)}%
                </p>
                <div className="mt-2.5 h-1.5 rounded-full bg-[rgba(220,38,38,0.18)] overflow-hidden">
                  <div className="h-full rounded-full bg-[#B91C1C]" style={{ width: `${result.cardiomegaly_percentage}%` }} />
                </div>
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-[rgba(17,24,39,0.08)] bg-white p-5">
            <h4 className="text-sm font-medium text-[#111827] mb-2.5">{t('res_summary_title')}</h4>
            <div className="border-l-2 border-[#2563EB] pl-4 py-0.5">
              <p className="text-sm leading-relaxed text-[#4B5565]">{knowledge}</p>
            </div>
            <p className="mt-3 text-xs text-[#6B7487]">{t('res_disclaimer')}</p>
          </div>

          <div className="rounded-xl border border-[rgba(17,24,39,0.08)] bg-white p-5 no-print">
            <h4 className="text-sm font-medium text-[#111827]">{t('res_valid_title')}</h4>
            <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-[#4B5565]" htmlFor="finalDiagnosis">{t('res_valid_result')}</label>
                <select
                  id="finalDiagnosis"
                  value={finalDiagnosis}
                  onChange={(event) => setFinalDiagnosis(event.target.value)}
                  className="w-full rounded-lg border border-[rgba(17,24,39,0.12)] bg-[#F6F8FB] px-3 py-2.5 text-sm font-medium text-[#111827] outline-none focus:border-[#2563EB] focus:bg-white transition-colors"
                >
                  {DIAGNOSIS_OPTIONS.map((option) => (
                    <option key={option} value={option}>
                      {option === 'Normal' ? t('res_normal') : t('res_cardio')}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-[#4B5565]" htmlFor="validatedBy">{t('res_valid_doctor')}</label>
                <input
                  id="validatedBy"
                  type="text"
                  value={validatedBy}
                  onChange={(event) => setValidatedBy(event.target.value)}
                  placeholder={t('res_valid_doctor_ph')}
                  className="w-full rounded-lg border border-[rgba(17,24,39,0.12)] bg-[#F6F8FB] px-3 py-2.5 text-sm text-[#111827] outline-none focus:border-[#2563EB] focus:bg-white transition-colors"
                />
              </div>
            </div>
            <div className={`mt-4 rounded-lg border p-3 text-xs font-medium flex items-center gap-2 ${
              doctorValidation
                ? 'border-[rgba(22,163,74,0.22)] bg-[#ECFDF3] text-[#15803D]'
                : 'border-[rgba(180,83,9,0.22)] bg-[#FFFBEB] text-[#B45309]'
            }`}>
              {doctorValidation
                ? <CheckCircle2 className="w-4 h-4 shrink-0" strokeWidth={1.5} />
                : <FileEdit className="w-4 h-4 shrink-0" strokeWidth={1.5} />}
              <span>
                {doctorValidation ? t('res_valid_match') : t('res_valid_corrected')}
              </span>
            </div>
            {error && (
              <div className="mt-4 rounded-lg border border-[rgba(220,38,38,0.22)] bg-[#FEF2F2] p-3 text-xs font-medium text-[#B91C1C] flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" strokeWidth={1.5} />
                <span>{error}</span>
              </div>
            )}
            <Button onClick={onSaveAndReset} disabled={isSaving} className="mt-4 w-full">
              {isSaving ? t('res_saving_btn') : t('res_save_btn')}
            </Button>
          </div>
        </section>
      </div>
    </div>
  );
}

export default function ThoraxScanner({ initialResult = null, onClearInitialResult, configVersion = 0 }) {
  const { t, lang } = useTranslation();
  const apiConfig = useMemo(() => {
    void configVersion;
    return getApiConfig();
  }, [configVersion]);
  const activeBackendUrl = (apiConfig.backendUrl || BASE_URL).replace(/\/+$/, '');
  const fileInputRef = useRef(null);

  const demoSamples = useMemo(() => [
    {
      key: 'normal',
      label: t('scan_sample_normal'),
      fileName: 'sample-normal-thorax.jpg',
      src: sampleNormalImg,
      patientId: 'DEMO-NRM-001',
      patientName: t('scan_sample_normal_name'),
      patientAge: '36',
    },
    {
      key: 'cardiomegaly',
      label: t('scan_sample_cardio'),
      fileName: 'sample-cardiomegaly-thorax.jpg',
      src: sampleCardioImg,
      patientId: 'DEMO-KRD-001',
      patientName: t('scan_sample_cardio_name'),
      patientAge: '48',
    },
  ], [t]);

  const [patientIdentifier, setPatientIdentifier] = useState('');
  const [patientName, setPatientName] = useState('');
  const [patientAge, setPatientAge] = useState('');
  const [selectedFile, setSelectedFile] = useState(null);
  const [filePreview, setFilePreview] = useState(null);
  const [dragActive, setDragActive] = useState(false);
  const [result, setResult] = useState(null);
  const [finalDiagnosis, setFinalDiagnosis] = useState('Normal');
  const [validatedBy, setValidatedBy] = useState(() => t('res_valid_default_doc'));
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [processingStep, setProcessingStep] = useState(0);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState('');
  const [showLowConfidenceModal, setShowLowConfidenceModal] = useState(false);

  useEffect(() => {
    if (!isAnalyzing) return undefined;
    const timer = window.setInterval(() => {
      setProcessingStep((prev) => (prev + 1) % 3);
    }, 2200);
    return () => window.clearInterval(timer);
  }, [isAnalyzing]);

  useEffect(() => () => {
    if (filePreview) URL.revokeObjectURL(filePreview);
  }, [filePreview]);

  const resetWorkflow = () => {
    if (filePreview) URL.revokeObjectURL(filePreview);
    setPatientIdentifier('');
    setPatientName('');
    setPatientAge('');
    setSelectedFile(null);
    setFilePreview(null);
    setDragActive(false);
    setResult(null);
    setFinalDiagnosis('Normal');
    setError('');
    setShowLowConfidenceModal(false);
  };

  const handleFile = (file) => {
    if (!file) return;
    const extension = file.name.split('.').pop()?.toLowerCase();
    const valid = file.type.startsWith('image/') || ['png', 'jpg', 'jpeg'].includes(extension);

    if (!valid) {
      setError(t('scan_err_format'));
      return;
    }

    if (filePreview) URL.revokeObjectURL(filePreview);
    setSelectedFile(file);
    setFilePreview(URL.createObjectURL(file));
    setError('');
  };

  const handleLoadSample = async (sample) => {
    try {
      setError('');
      const response = await fetch(sample.src);
      const blob = await response.blob();
      const sampleFile = new File([blob], sample.fileName, { type: blob.type || 'image/jpeg' });
      handleFile(sampleFile);
      if (!patientIdentifier.trim()) setPatientIdentifier(sample.patientId);
      if (!patientName.trim()) setPatientName(sample.patientName);
      if (!patientAge.trim()) setPatientAge(sample.patientAge);
    } catch (err) {
      console.error(err);
      setError(t('scan_err_sample'));
    }
  };

  const handleDrag = (event) => {
    event.preventDefault();
    event.stopPropagation();
    setDragActive(event.type === 'dragenter' || event.type === 'dragover');
  };

  const handleDrop = (event) => {
    event.preventDefault();
    event.stopPropagation();
    setDragActive(false);
    handleFile(event.dataTransfer.files?.[0]);
  };

  const handleAnalyze = async (event) => {
    event.preventDefault();
    setError('');

    if (!patientIdentifier.trim()) {
      setError(t('scan_err_id'));
      return;
    }

    if (!patientName.trim()) {
      setError(t('scan_err_name'));
      return;
    }

    const parsedAge = Number(patientAge);
    if (patientAge === '' || !Number.isFinite(parsedAge) || parsedAge < 0 || parsedAge > 120) {
      setError(t('scan_err_age'));
      return;
    }

    if (!selectedFile) {
      setError(t('scan_err_file'));
      return;
    }

    setProcessingStep(0);
    setIsAnalyzing(true);

    try {
      const response = await scanThorax(selectedFile, patientIdentifier.trim());
      const normalized = normalizeResult(response, patientIdentifier.trim());

      setResult({
        ...normalized,
        patient_name: patientName.trim(),
        patient_age: parsedAge,
      });
      setFinalDiagnosis(normalized.ai_prediction);

      if (normalized.confidence_score < CONFIDENCE_THRESHOLD) {
        setShowLowConfidenceModal(true);
      }
    } catch (err) {
      console.error(err);
      setError(t('scan_err_api'));
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleSaveAndReset = async () => {
    if (!result || !selectedFile) return;

    setError('');
    if (!validatedBy.trim()) {
      setError(t('scan_err_doctor'));
      return;
    }

    setIsSaving(true);
    try {
      const imageUrl = result.image_url || await uploadClassificationImage(selectedFile, result.patient_identifier);

      await insertClassificationLogAfterReview({
        patient_identifier: result.patient_identifier,
        patient_name: result.patient_name || patientName.trim() || null,
        patient_age: result.patient_age ?? (patientAge === '' ? null : Number(patientAge)),
        image_url: imageUrl,
        ai_prediction: result.ai_prediction,
        confidence_score: result.confidence_score,
        doctor_validation: finalDiagnosis === result.ai_prediction,
        validated_by: validatedBy.trim(),
        validated_at: new Date().toISOString(),
      });

      window.dispatchEvent(new CustomEvent('cardiomegaly:logs-updated'));
      resetWorkflow();
    } catch (err) {
      console.error(err);
      setError(err.message || t('scan_err_save'));
    } finally {
      setIsSaving(false);
    }
  };

  const detailKnowledge = initialResult
    ? (initialResult.status === 'Kardiomegali'
        ? t('res_knowledge_cardio', { id: initialResult.patientId })
        : t('res_knowledge_normal', { id: initialResult.patientId }))
    : '';

  return (
    <div
      className="rounded-2xl border border-[rgba(17,24,39,0.1)] bg-white overflow-hidden"
      style={{ boxShadow: '0 16px 44px rgba(15, 23, 42, 0.07), 0 1px 3px rgba(15, 23, 42, 0.04)' }}
    >
      {/* Window Chrome Bar */}
      <div className="px-6 py-3.5 border-b border-[rgba(17,24,39,0.08)] bg-white flex flex-wrap items-center justify-between gap-3 no-print">
        <div className="flex items-center gap-5">
          <div className="flex items-center gap-2">
            <Activity className="w-4 h-4 text-[#2563EB]" strokeWidth={1.9} />
            <span className="text-xs font-semibold text-[#111827]">Cardiomegaly</span>
          </div>
          <div className="hidden sm:flex items-center gap-4 text-xs text-[#6B7487]">
            <span className="text-[#111827] font-medium border-b-2 border-[#2563EB] py-1">{t('scan_tab_scanner')}</span>
            <span>{t('scan_tab_gradcam')}</span>
            <span>{t('scan_tab_valid')}</span>
          </div>
        </div>
        <span className="text-xs font-mono-num text-[#6B7487] truncate max-w-[220px] sm:max-w-sm">
          {activeBackendUrl}
        </span>
      </div>

      {/* Window Body */}
      <div>
        <MedicalModal isOpen={showLowConfidenceModal} onClose={() => setShowLowConfidenceModal(false)}>
          <p className="text-sm leading-relaxed text-[#4B5565]">
            {t('modal_body', { threshold: CONFIDENCE_THRESHOLD })}
          </p>
          <Button className="mt-5 w-full" onClick={() => setShowLowConfidenceModal(false)}>
            {t('modal_confirm')}
          </Button>
        </MedicalModal>

        {initialResult && !result && !isAnalyzing ? (
          <div className="p-6 space-y-5 animate-fade-in">
            <Button variant="secondary" onClick={onClearInitialResult}>
              <ArrowLeft className="w-4 h-4" strokeWidth={1.5} />
              {t('res_back_form')}
            </Button>
            <div className="rounded-xl border border-[rgba(17,24,39,0.08)] bg-[#F6F7FB] p-5 flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
              <div>
                <p className="text-xs text-[#6B7487]">{t('res_saved_detail')}</p>
                <h3 className="mt-1 text-xl font-medium text-[#111827] font-mono-num">{initialResult.patientId}</h3>
                <p className="mt-2 text-sm leading-relaxed text-[#4B5565] max-w-2xl">
                  {detailKnowledge}
                </p>
              </div>
              <StatusBadge status={initialResult.status} />
            </div>
            <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
              <div className="rounded-xl border border-[rgba(17,24,39,0.08)] bg-white p-5 lg:col-span-5">
                <h4 className="text-sm font-medium text-[#111827]">{t('res_valid_log')}</h4>
                <dl className="mt-4 space-y-3 text-xs">
                  <div className="flex justify-between gap-4"><dt className="text-[#6B7487]">{t('scan_patient_name')}</dt><dd className="font-medium text-[#111827]">{initialResult.name || '-'}</dd></div>
                  <div className="flex justify-between gap-4"><dt className="text-[#6B7487]">{t('res_conf')}</dt><dd className="font-medium text-[#111827] font-mono-num">{Number(initialResult.confidence).toFixed(2)}%</dd></div>
                  <div className="flex justify-between gap-4"><dt className="text-[#6B7487]">{t('res_valid_status')}</dt><dd className="font-medium text-[#111827]">{initialResult.doctorValidation ? t('res_agree') : t('res_corrected')}</dd></div>
                  <div className="flex justify-between gap-4"><dt className="text-[#6B7487]">{t('res_examiner')}</dt><dd className="font-medium text-[#111827]">{initialResult.validatedBy || '-'}</dd></div>
                  <div className="flex justify-between gap-4"><dt className="text-[#6B7487]">{t('res_time')}</dt><dd className="font-medium text-[#111827] font-mono-num">{initialResult.validatedAt ? new Date(initialResult.validatedAt).toLocaleString(lang === 'en' ? 'en-US' : 'id-ID') : '-'}</dd></div>
                </dl>
              </div>
              <div className="rounded-xl border border-[rgba(17,24,39,0.08)] bg-white p-5 lg:col-span-7">
                <h4 className="text-sm font-medium text-[#111827]">{t('res_stored_image')}</h4>
                <div className="mt-4 flex aspect-video items-center justify-center overflow-hidden rounded-xl border border-[rgba(17,24,39,0.12)] bg-[#090D14]">
                  {initialResult.imageUrl ? (
                    <img src={initialResult.imageUrl} alt={t('res_stored_image')} className="max-h-full max-w-full object-contain" />
                  ) : (
                    <p className="text-xs text-[#6B7487]">{t('res_no_image')}</p>
                  )}
                </div>
              </div>
            </div>
          </div>
        ) : !result ? (
          <form onSubmit={handleAnalyze} className="grid grid-cols-1 xl:grid-cols-12 divide-y xl:divide-y-0 xl:divide-x divide-[rgba(17,24,39,0.08)]">
            <section className="bg-[#FAFCFF] p-6 xl:col-span-4 flex flex-col">
              <h3 className="text-sm font-medium text-[#111827]">{t('scan_patient_data')}</h3>

              <label className="mt-4 block text-xs font-medium text-[#4B5565]" htmlFor="patientIdentifier">
                {t('scan_patient_id')}
              </label>
              <input
                id="patientIdentifier"
                value={patientIdentifier}
                onChange={(event) => setPatientIdentifier(event.target.value)}
                placeholder={t('scan_patient_id_ph')}
                className="mt-1.5 w-full rounded-lg border border-[rgba(17,24,39,0.12)] bg-white px-3.5 py-2.5 text-sm text-[#111827] font-mono-num outline-none focus:border-[#2563EB] transition-colors"
              />

              <label className="mt-4 block text-xs font-medium text-[#4B5565]" htmlFor="patientName">
                {t('scan_patient_name')}
              </label>
              <input
                id="patientName"
                value={patientName}
                onChange={(event) => setPatientName(event.target.value)}
                placeholder={t('scan_patient_name_ph')}
                className="mt-1.5 w-full rounded-lg border border-[rgba(17,24,39,0.12)] bg-white px-3.5 py-2.5 text-sm text-[#111827] outline-none focus:border-[#2563EB] transition-colors"
              />

              <label className="mt-4 block text-xs font-medium text-[#4B5565]" htmlFor="patientAge">
                {t('scan_patient_age')}
              </label>
              <input
                id="patientAge"
                type="number"
                inputMode="numeric"
                value={patientAge}
                onChange={(event) => setPatientAge(event.target.value)}
                placeholder={t('scan_patient_age_ph')}
                className="mt-1.5 w-full rounded-lg border border-[rgba(17,24,39,0.12)] bg-white px-3.5 py-2.5 text-sm text-[#111827] font-mono-num outline-none focus:border-[#2563EB] transition-colors"
                min="0"
                max="120"
              />

              {error && (
                <div className="mt-4 rounded-lg border border-[rgba(220,38,38,0.22)] bg-[#FEF2F2] p-3 text-xs font-medium text-[#B91C1C] flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" strokeWidth={1.5} />
                  <span>{error}</span>
                </div>
              )}

              <div className="mt-auto pt-5 flex gap-2.5">
                <Button type="button" variant="secondary" disabled={isAnalyzing} onClick={resetWorkflow}>
                  <RotateCcw className="w-3.5 h-3.5" strokeWidth={1.5} />
                  {t('scan_reset')}
                </Button>
                <Button type="submit" disabled={isAnalyzing || !selectedFile || !patientIdentifier.trim()} className="flex-1 whitespace-nowrap !px-3 !text-[13px]">
                  {isAnalyzing && <Loader2 className="w-4 h-4 animate-spin shrink-0" strokeWidth={1.75} />}
                  <span>{isAnalyzing ? t('scan_processing') : t('scan_analyze')}</span>
                </Button>
              </div>
            </section>

            <section className="p-6 xl:col-span-8 flex flex-col gap-4">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                <div>
                  <p className="text-xs font-medium text-[#111827]">{t('scan_quick_title')}</p>
                  <p className="text-xs text-[#6B7487]">{t('scan_quick_sub')}</p>
                </div>
                <div className="flex flex-wrap gap-2">
                  {demoSamples.map((sample) => (
                    <button
                      key={sample.key}
                      type="button"
                      disabled={isAnalyzing}
                      onClick={() => handleLoadSample(sample)}
                      className="rounded-lg border border-[rgba(17,24,39,0.12)] bg-[#F6F8FB] hover:bg-[#ECF2FA] px-3 py-1.5 text-xs font-medium text-[#111827] cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                    >
                      {sample.label}
                    </button>
                  ))}
                </div>
              </div>

              <FileDropzone
                filePreview={filePreview}
                selectedFile={selectedFile}
                dragActive={dragActive}
                isAnalyzing={isAnalyzing}
                processingStep={processingStep}
                inputRef={fileInputRef}
                onDrop={handleDrop}
                onDrag={handleDrag}
                onFile={handleFile}
                onRemove={() => {
                  if (filePreview) URL.revokeObjectURL(filePreview);
                  setSelectedFile(null);
                  setFilePreview(null);
                }}
                t={t}
              />
            </section>
          </form>
        ) : (
          <div className="p-6">
            <ResultPanel
              result={result}
              filePreview={filePreview}
              finalDiagnosis={finalDiagnosis}
              setFinalDiagnosis={setFinalDiagnosis}
              validatedBy={validatedBy}
              setValidatedBy={setValidatedBy}
              isSaving={isSaving}
              onSaveAndReset={handleSaveAndReset}
              onDiscard={resetWorkflow}
              error={error}
              t={t}
            />
          </div>
        )}
      </div>
    </div>
  );
}
