import { Activity, ArrowUpRight, ShieldAlert, SlidersHorizontal } from 'lucide-react';
import Reveal from './Reveal';
import { useTranslation } from '../lib/TranslationContext';

const MODEL_SPECS = [
  'DenseNet121 (.keras)',
  'Grad-CAM · conv5_block16',
  'Input 256×256 RGB',
  'Normal / Cardiomegaly',
];

const STACK_ITEMS = [
  'React 19 + Vite',
  'Flask + TensorFlow',
  'SQLite 3 (Home Server)',
  'Docker Container',
];

export default function Footer({ onScrollTo, onOpenSettings }) {
  const { t } = useTranslation();

  const navItems = [
    { id: 'demo',         label: t('nav_demo') },
    { id: 'capabilities', label: t('nav_capabilities') },
    { id: 'metrics',      label: t('met_pill') },
    { id: 'workflow',     label: t('nav_workflow') },
    { id: 'analytics',    label: t('nav_analytics') },
    { id: 'team',         label: t('nav_team') },
  ];

  return (
    <footer className="bg-[#F6F8FB] border-t border-[rgba(17,24,39,0.08)] pt-14 pb-10 px-6 no-print">
      <div className="max-w-5xl mx-auto space-y-12">
        <Reveal>
          <div className="rounded-2xl border border-[rgba(17,24,39,0.08)] card-mist-bg p-6 sm:p-8 flex flex-col md:flex-row md:items-center md:justify-between gap-6">
            <div className="max-w-xl">
              <p className="text-xs font-mono-num text-[#2563EB] font-medium">
                {t('ft_eyebrow')}
              </p>
              <h2 className="mt-1.5 text-xl sm:text-2xl font-semibold tracking-[-0.02em] text-[#111827]">
                {t('ft_cta_title')}
              </h2>
              <p className="mt-1.5 text-xs sm:text-sm text-[#4B5565]">
                {t('ft_cta_sub')}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={() => onScrollTo('demo')}
                className="pill-btn-primary h-10 px-5 text-[13px]"
              >
                {t('ft_btn_scanner')}
                <ArrowUpRight className="w-4 h-4" strokeWidth={1.75} />
              </button>
              <button
                type="button"
                onClick={onOpenSettings}
                className="pill-btn-secondary h-10 px-4 text-[13px]"
              >
                <SlidersHorizontal className="w-3.5 h-3.5 text-[#4B5565]" strokeWidth={1.5} />
                {t('ft_btn_settings')}
              </button>
            </div>
          </div>
        </Reveal>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-10">
          <div className="md:col-span-5 space-y-4">
            <button
              type="button"
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
              className="flex items-center gap-2 bg-transparent border-none cursor-pointer p-0 text-left"
            >
              <Activity className="w-5 h-5 text-[#2563EB]" strokeWidth={1.9} />
              <span className="text-base font-semibold tracking-[-0.015em] text-[#111827]">
                Cardiomegaly
              </span>
            </button>

            <p className="text-xs leading-relaxed text-[#4B5565] max-w-sm">
              {t('ft_brand_desc')}
            </p>

            <div className="rounded-xl border border-[rgba(17,24,39,0.08)] bg-white p-3.5 flex items-start gap-2.5 max-w-sm">
              <ShieldAlert className="w-4 h-4 text-[#B45309] shrink-0 mt-0.5" strokeWidth={1.5} />
              <p className="text-[11px] leading-relaxed text-[#4B5565]">
                <strong className="font-medium text-[#111827]">{t('ft_disclaimer_title')}</strong> {t('ft_disclaimer_body')}
              </p>
            </div>
          </div>

          <div className="md:col-span-2">
            <h3 className="text-xs font-semibold text-[#111827] mb-3.5">{t('ft_col_nav')}</h3>
            <ul className="space-y-2.5">
              {navItems.map((item) => (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={() => onScrollTo(item.id)}
                    className="text-xs text-[#4B5565] hover:text-[#2563EB] transition-colors bg-transparent border-none p-0 cursor-pointer text-left"
                  >
                    {item.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-3">
            <h3 className="text-xs font-semibold text-[#111827] mb-3.5">{t('ft_col_spec')}</h3>
            <ul className="space-y-2.5">
              {MODEL_SPECS.map((item) => (
                <li key={item} className="text-xs font-mono-num text-[#4B5565]">
                  {item}
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-2">
            <h3 className="text-xs font-semibold text-[#111827] mb-3.5">{t('ft_col_stack')}</h3>
            <ul className="space-y-2.5">
              {STACK_ITEMS.map((item) => (
                <li key={item} className="text-xs text-[#4B5565]">
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="pt-6 border-t border-[rgba(17,24,39,0.08)] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-[#6B7487]">
          <p>{t('ft_copy')}</p>
          <div className="flex items-center gap-2 font-mono-num">
            <span className="w-1.5 h-1.5 rounded-full bg-[#2563EB]" />
            <span>{t('ft_status')}</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
