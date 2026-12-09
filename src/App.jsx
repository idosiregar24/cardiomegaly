import { useState } from 'react';
import TopNav from './components/TopNav';
import ThoraxScanner from './components/ThoraxScanner';
import {
  CapabilitiesBento,
  StaggeredMetrics,
  WorkflowSteps,
} from './components/ShowcaseSections';
import AnalyticsRecords from './components/AnalyticsRecords';
import BiodataTim from './components/BiodataTim';
import Footer from './components/Footer';
import SettingsModal from './components/SettingsModal';
import { TranslationProvider, useTranslation } from './lib/TranslationContext';
import logoRsj from './assets/logo-vertikal-rsj.png';

const STACK_LOGOS = [
  {
    name: 'RSJ Tampan Riau',
    hideLabel: true,
    renderIcon: () => (
      <img src={logoRsj} alt="RSJ Tampan Riau" className="h-7 w-auto object-contain" />
    ),
  },
  {
    name: 'TensorFlow',
    renderIcon: () => (
      <svg viewBox="0 0 24 24" className="w-4 h-4 shrink-0" aria-hidden="true">
        <path fill="#FF6F00" d="M1.292 5.856L11.54 0v24l-4.095-2.378V7.603l-6.168 3.564.015-5.31zm21.43 5.311l-.014-5.31L12.46 0v24l4.095-2.378V14.87l3.092 1.788-.018-4.618-3.074-1.756V7.603l6.168 3.564z" />
      </svg>
    ),
  },
  {
    name: 'React',
    renderIcon: () => (
      <svg viewBox="0 0 24 24" className="w-4 h-4 shrink-0" aria-hidden="true">
        <circle cx="12" cy="12" r="2.05" fill="#087EA4" />
        <g stroke="#087EA4" strokeWidth="1.2" fill="none">
          <ellipse rx="10" ry="4.2" cx="12" cy="12" />
          <ellipse rx="10" ry="4.2" cx="12" cy="12" transform="rotate(60 12 12)" />
          <ellipse rx="10" ry="4.2" cx="12" cy="12" transform="rotate(120 12 12)" />
        </g>
      </svg>
    ),
  },
  {
    name: 'Supabase',
    renderIcon: () => (
      <svg viewBox="0 0 24 24" className="w-4 h-4 shrink-0" aria-hidden="true">
        <path fill="#3ECF8E" d="M13.352 21.843c-.562.707-1.696.32-1.71-.584l-.197-11.27h8.842c1.6 0 2.49 1.855 1.495 3.108l-8.43 8.746z" />
        <path fill="#249361" d="M10.648 2.157c.562-.707 1.696-.32 1.71.584l.087 11.27H3.713c-1.6 0-2.49-1.855-1.495-3.108l8.43-8.746z" />
      </svg>
    ),
  },
];

function HomeShowcase() {
  const { t } = useTranslation();
  const [activeResult, setActiveResult] = useState(null);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [configVersion, setConfigVersion] = useState(0);

  const scrollTo = (id) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleViewDetail = (patient) => {
    setActiveResult(patient);
    scrollTo('demo');
  };

  return (
    <div className="min-h-screen flex flex-col bg-white text-[#111827]">
      <TopNav
        onOpenSettings={() => setSettingsOpen(true)}
        configVersion={configVersion}
      />

      {/* ══════ 1. ATMOSPHERIC SKY HERO + RISING LIVE SCANNER WINDOW ══════ */}
      <section className="hero-mist-bg pt-10 sm:pt-14 pb-10 px-6 overflow-x-clip">
        <div className="max-w-3xl mx-auto text-center no-print animate-fade-in">
          <h1 className="text-[34px] sm:text-[46px] lg:text-[52px] font-semibold tracking-[-0.03em] leading-[1.08] text-[#111827]">
            {t('hero_title_line1')}
            <br />
            {t('hero_title_line2')} <span className="whitespace-nowrap">X-Ray</span> {t('hero_title_line3')}
          </h1>

          <p className="mt-3.5 text-[14px] sm:text-[15px] leading-[1.55] text-[#4B5565] max-w-2xl mx-auto">
            {t('hero_subtitle')}
          </p>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => scrollTo('demo')}
              className="pill-btn-primary h-10 px-6 text-[13px]"
            >
              {t('hero_cta_primary')}
            </button>
            <button
              type="button"
              onClick={() => scrollTo('workflow')}
              className="pill-btn-secondary h-10 px-6 text-[13px]"
            >
              {t('hero_cta_secondary')}
            </button>
          </div>
        </div>

        {/* Rising Interactive Product Window */}
        <div id="demo" className="relative max-w-5xl mx-auto mt-12 sm:mt-14 scroll-mt-20">
          <div className="hidden lg:inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/95 border border-[rgba(17,24,39,0.08)] shadow-[0_6px_18px_rgba(17,24,39,0.06)] text-xs font-medium text-[#111827] absolute -top-9 left-10 no-print">
            <span className="w-2 h-2 rounded-full bg-[#2563EB]" />
            {t('chip_model')}
          </div>
          <div className="hidden lg:inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/95 border border-[rgba(17,24,39,0.08)] shadow-[0_6px_18px_rgba(17,24,39,0.06)] text-xs font-medium text-[#111827] absolute -top-9 right-10 no-print">
            <span className="w-2 h-2 rounded-full bg-[#15803D]" />
            {t('chip_gradcam')}
          </div>

          <div className="hidden xl:inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/95 border border-[rgba(17,24,39,0.08)] shadow-[0_6px_18px_rgba(17,24,39,0.06)] text-xs font-mono-num text-[#4B5565] whitespace-nowrap absolute top-28 right-full mr-4 z-10 no-print">
            <span className="w-2 h-2 rounded-full bg-[#B45309]" />
            {t('chip_input')}
          </div>
          <div className="hidden xl:inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/95 border border-[rgba(17,24,39,0.08)] shadow-[0_6px_18px_rgba(17,24,39,0.06)] text-xs font-mono-num text-[#4B5565] whitespace-nowrap absolute top-28 left-full ml-4 z-10 no-print">
            <span className="w-2 h-2 rounded-full bg-[#16A34A]" />
            {t('chip_audit')}
          </div>

          <div className="animate-fade-in">
            <ThoraxScanner
              initialResult={activeResult}
              onClearInitialResult={() => setActiveResult(null)}
              configVersion={configVersion}
            />
          </div>
        </div>
      </section>

      {/* ══════ 2. ENDORSED / TECH STACK STRIP ══════ */}
      <section className="border-y border-[rgba(17,24,39,0.08)] bg-white py-8 px-6 no-print">
        <div className="max-w-5xl mx-auto flex flex-col lg:flex-row items-center justify-between gap-6">
          <p className="text-xs leading-relaxed text-[#6B7487] text-center lg:text-left lg:pr-6 lg:border-r lg:border-[rgba(17,24,39,0.1)] max-w-[230px]">
            {t('stack_label')}
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 w-full lg:w-auto lg:flex-1">
            {STACK_LOGOS.map((item) => (
              <div
                key={item.name}
                className="h-12 rounded-full border border-[rgba(17,24,39,0.09)] bg-white flex items-center justify-center gap-2 px-4 text-xs font-medium text-[#374151]"
              >
                {item.renderIcon()}
                {!item.hideLabel && <span className="truncate">{item.name}</span>}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ══════ MAIN SECTIONS ══════ */}
      <main className="flex-1 max-w-5xl w-full mx-auto px-6 py-16 sm:py-20 space-y-24">
        <div className="no-print">
          <CapabilitiesBento />
        </div>

        <div className="no-print">
          <StaggeredMetrics />
        </div>

        <div className="no-print">
          <WorkflowSteps />
        </div>

        <section id="analytics" className="scroll-mt-20 no-print">
          <AnalyticsRecords onViewDetail={handleViewDetail} />
        </section>

        <div className="no-print">
          <BiodataTim />
        </div>
      </main>

      <Footer
        onScrollTo={scrollTo}
        onOpenSettings={() => setSettingsOpen(true)}
      />

      <SettingsModal
        isOpen={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        onConfigUpdated={() => setConfigVersion(v => v + 1)}
      />
    </div>
  );
}

function App() {
  return (
    <TranslationProvider>
      <HomeShowcase />
    </TranslationProvider>
  );
}

export default App;
