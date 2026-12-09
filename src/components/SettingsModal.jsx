import { useCallback, useEffect, useState } from 'react';
import { CheckCircle2, RefreshCw, SlidersHorizontal, X } from 'lucide-react';
import { useTranslation } from '../lib/TranslationContext';
import { BASE_URL, LOCAL_URL, fetchModelInfo, getApiConfig, saveApiConfig } from '../services/api';

export default function SettingsModal({ isOpen, onClose, onConfigUpdated }) {
  const { t } = useTranslation();
  const [config, setConfig] = useState(() => getApiConfig());
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [probe, setProbe] = useState({ loading: false, online: false, latencyMs: null, data: null, error: null });

  const runProbe = useCallback(async (urlToTest) => {
    setProbe(prev => ({ ...prev, loading: true }));
    const res = await fetchModelInfo(urlToTest, 6000);
    setProbe({
      loading: false,
      online: res.online,
      latencyMs: res.latencyMs,
      data: res.data,
      error: res.error || null,
    });
  }, []);

  useEffect(() => {
    if (!isOpen) return undefined;
    const current = getApiConfig();
    const timer = setTimeout(() => {
      setConfig(current);
      setSaveSuccess(false);
      runProbe(current.backendUrl);
    }, 0);
    return () => clearTimeout(timer);
  }, [isOpen, runProbe]);

  if (!isOpen) return null;

  const applyPreset = (url) => {
    const next = { ...config, backendUrl: url, useMock: false };
    setConfig(next);
    saveApiConfig(next);
    setSaveSuccess(true);
    onConfigUpdated?.();
    runProbe(url);
  };

  const handleSave = (e) => {
    e.preventDefault();
    const cleaned = { ...config, backendUrl: config.backendUrl.trim().replace(/\/+$/, ''), useMock: false };
    setConfig(cleaned);
    saveApiConfig(cleaned);
    setSaveSuccess(true);
    onConfigUpdated?.();
    runProbe(cleaned.backendUrl);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 animate-fade-in"
      style={{ background: 'rgba(17, 24, 39, 0.45)', backdropFilter: 'blur(3px)' }}
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl rounded-2xl border border-[rgba(17,24,39,0.09)] bg-white shadow-[0_12px_32px_rgba(0,0,0,0.12)] overflow-hidden max-h-[90vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-4 border-b border-[rgba(17,24,39,0.08)] flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <SlidersHorizontal className="w-4 h-4 text-[#4B5565]" strokeWidth={1.5} />
            <div>
              <h3 className="text-sm font-medium text-[#111827]">{t('set_title')}</h3>
              <p className="text-xs text-[#6B7487]">{t('set_subtitle')}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-lg flex items-center justify-center text-[#6B7487] hover:bg-[#ECEFF4] hover:text-[#111827] transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" strokeWidth={1.5} />
          </button>
        </div>

        <form onSubmit={handleSave} className="p-6 space-y-5 overflow-y-auto">
          <div>
            <div className="flex items-center justify-between gap-2 mb-3">
              <span className="text-[13px] font-medium text-[#111827]">{t('set_url_title')}</span>
              <span className="text-xs font-mono-num text-[#4B5565] flex items-center gap-1.5">
                <span
                  className="w-2 h-2 rounded-full"
                  style={{ background: probe.loading ? '#9CA3AF' : probe.online ? '#16A34A' : '#D97706' }}
                />
                {probe.loading ? t('set_checking') : probe.online ? `${t('set_online')} (${probe.latencyMs}ms)` : `${t('set_offline')} (${probe.error || 'Unreachable'})`}
              </span>
            </div>

            <div className="flex flex-wrap gap-2 mb-3">
              <button
                type="button"
                onClick={() => applyPreset(LOCAL_URL)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium border cursor-pointer transition-colors ${
                  config.backendUrl === LOCAL_URL
                    ? 'bg-[#EFF6FF] border-[#2563EB] text-[#2563EB]'
                    : 'bg-[#F6F8FB] border-[rgba(17,24,39,0.1)] text-[#4B5565] hover:bg-[#ECF2FA]'
                }`}
              >
                {t('set_preset_local')} ({LOCAL_URL})
              </button>
              <button
                type="button"
                onClick={() => applyPreset(BASE_URL)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium border cursor-pointer transition-colors ${
                  config.backendUrl === BASE_URL
                    ? 'bg-[#EFF6FF] border-[#2563EB] text-[#2563EB]'
                    : 'bg-[#F6F8FB] border-[rgba(17,24,39,0.1)] text-[#4B5565] hover:bg-[#ECF2FA]'
                }`}
              >
                {t('set_preset_cloud')}
              </button>
            </div>

            <input
              type="url"
              name="backendUrl"
              value={config.backendUrl}
              onChange={(e) => setConfig(prev => ({ ...prev, backendUrl: e.target.value }))}
              placeholder={t('set_url_ph')}
              required
              className="w-full px-3.5 py-2.5 text-sm bg-[#F6F8FB] border border-[rgba(17,24,39,0.12)] rounded-lg focus:outline-none focus:border-[#2563EB] focus:bg-white font-mono-num text-[#111827] transition-colors"
            />
            <p className="text-xs text-[#6B7487] mt-2">{t('set_url_note')}</p>
          </div>

          <div className="rounded-xl border border-[rgba(17,24,39,0.08)] bg-[#F6F8FB] p-4">
            <div className="flex items-center justify-between mb-3">
              <span className="text-[13px] font-medium text-[#111827]">{t('set_model_title')}</span>
              <button
                type="button"
                onClick={() => runProbe(config.backendUrl)}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[#2563EB] hover:underline bg-transparent border-none cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" strokeWidth={1.5} />
                {t('set_refresh')}
              </button>
            </div>
            {probe.online && probe.data ? (
              <dl className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
                <div className="bg-white rounded-lg border border-[rgba(17,24,39,0.08)] p-3">
                  <dt className="text-[#6B7487]">{t('set_model_name')}</dt>
                  <dd className="mt-1 font-medium text-[#111827]">{probe.data.nama_model}</dd>
                </div>
                <div className="bg-white rounded-lg border border-[rgba(17,24,39,0.08)] p-3">
                  <dt className="text-[#6B7487]">{t('set_model_backbone')}</dt>
                  <dd className="mt-1 font-medium text-[#111827]">{probe.data.arsitektur_backbone}</dd>
                </div>
                <div className="bg-white rounded-lg border border-[rgba(17,24,39,0.08)] p-3">
                  <dt className="text-[#6B7487]">{t('set_model_shape')}</dt>
                  <dd className="mt-1 font-mono-num text-[#111827]">{probe.data.input_shape} → {probe.data.output_shape}</dd>
                </div>
                <div className="bg-white rounded-lg border border-[rgba(17,24,39,0.08)] p-3">
                  <dt className="text-[#6B7487]">{t('set_model_layer')}</dt>
                  <dd className="mt-1 font-mono-num text-[#2563EB]">{probe.data.gradcam_layer}</dd>
                </div>
              </dl>
            ) : (
              <p className="text-xs text-[#4B5565]">
                {t('set_unreachable', { url: config.backendUrl })}
              </p>
            )}
          </div>

          <div className="flex items-center justify-between pt-1">
            <div>
              {saveSuccess && (
                <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#15803D]">
                  <CheckCircle2 className="w-4 h-4" strokeWidth={1.5} />
                  {t('set_saved')}
                </span>
              )}
            </div>
            <div className="flex items-center gap-2">
              <button type="button" onClick={onClose} className="g-btn-secondary h-9 px-4 text-xs">
                {t('close')}
              </button>
              <button type="submit" className="g-btn-primary h-9 px-5 text-xs">
                {t('set_save')}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
