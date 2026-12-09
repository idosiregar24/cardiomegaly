import { useState } from 'react';
import {
  CheckCheck,
  Cpu,
  Database,
  Eye,
  MoreVertical,
  Plus,
  Server,
  Stethoscope,
} from 'lucide-react';
import Reveal from './Reveal';
import { useTranslation } from '../lib/TranslationContext';
import imgNormal from '../assets/Dataset Normal & Kardiomegalitas/Normal.JPG';
import imgCardio from '../assets/Dataset Normal & Kardiomegalitas/Kardiomegalitas.JPG';

export function CapabilitiesBento() {
  const { t } = useTranslation();
  const scrollTo = (id) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  };

  const sampleLogs = [
    { id: 'RM-2026-014', initials: 'PA', label: `${t('res_cardio')} · 91.4%`, status: 'cardio', time: '09:15' },
    { id: 'RM-2026-013', initials: 'PB', label: `${t('res_normal')} · 95.8%`, status: 'normal', time: '11:20' },
    { id: 'RM-2026-012', initials: 'PC', label: t('cap3_log_review'),          status: 'review', time: '14:10' },
    { id: 'RM-2026-011', initials: 'PD', label: `${t('res_normal')} · 89.6%`, status: 'normal', time: '08:45' },
  ];

  const pipelineOverview = [
    { name: t('cap4_row1_name'), spec: '256×256 RGB',          badge: t('cap4_row1_badge'), dot: '#2563EB' },
    { name: t('cap4_row2_name'), spec: 'conv5_block16_2_conv', badge: t('cap4_row2_badge'), dot: '#15803D' },
    { name: t('cap4_row3_name'), spec: 'classification_logs',  badge: t('cap4_row3_badge'), dot: '#B45309' },
  ];

  return (
    <section id="capabilities" className="scroll-mt-20">
      <Reveal>
        <div className="text-center max-w-2xl mx-auto mb-12">
          <h2 className="text-[28px] sm:text-[36px] font-semibold tracking-[-0.025em] leading-[1.15] text-[#111827]">
            {t('cap_title')}
          </h2>
          <p className="mt-3 text-sm sm:text-base text-[#4B5565]">
            {t('cap_sub')}
          </p>
        </div>
      </Reveal>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Card 1: Top Left */}
        <Reveal delay={40} className="lg:col-span-4 flex">
          <article className="w-full rounded-2xl border border-[rgba(17,24,39,0.08)] bg-[#F6F8FB] p-6 flex flex-col justify-between gap-6 interactive-card">
            <div>
              <h3 className="text-base font-semibold text-[#111827]">{t('cap1_title')}</h3>
              <p className="mt-1.5 text-xs leading-relaxed text-[#4B5565]">
                {t('cap1_desc')}
              </p>
            </div>

            <div className="rounded-xl border border-[rgba(17,24,39,0.08)] bg-white p-4 space-y-3.5 shadow-[0_2px_8px_rgba(17,24,39,0.03)]">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-[11px] text-[#6B7487]">{t('cap1_meta_label')}</p>
                  <p className="text-base font-semibold text-[#111827] font-mono-num">{t('cap1_meta_val')}</p>
                </div>
                <button
                  type="button"
                  onClick={() => scrollTo('analytics')}
                  className="inline-flex items-center gap-1 rounded-md border border-[rgba(17,24,39,0.1)] bg-[#F6F8FB] hover:bg-[#ECF2FA] px-2 py-1 text-[11px] font-medium text-[#111827] cursor-pointer transition-colors"
                >
                  <Eye className="w-3 h-3 text-[#6B7487]" strokeWidth={1.5} />
                  {t('cap1_detail')}
                </button>
              </div>

              <div className="space-y-2 text-[11px]">
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-2 text-[#4B5565]">
                    <span className="w-2 h-2 rounded-full bg-[#2563EB]" />
                    {t('cap1_r1')}
                  </span>
                  <span className="font-mono-num text-[#111827]">86.5%</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-2 text-[#4B5565]">
                    <span className="w-2 h-2 rounded-full bg-[#15803D]" />
                    {t('cap1_r2')}
                  </span>
                  <span className="font-mono-num text-[#111827]">CTR &lt;= 50%</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-2 text-[#4B5565]">
                    <span className="w-2 h-2 rounded-full bg-[#B91C1C]" />
                    {t('cap1_r3')}
                  </span>
                  <span className="font-mono-num text-[#111827]">CTR &gt; 50%</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-2 text-[#4B5565]">
                    <span className="w-2 h-2 rounded-full bg-[#B45309]" />
                    {t('cap1_r4')}
                  </span>
                  <span className="font-mono-num text-[#111827]">&lt; 70%</span>
                </div>
              </div>

              <div className="h-2.5 rounded-full bg-[#ECF2FA] overflow-hidden flex gap-0.5">
                <div className="bg-[#2563EB] h-full rounded-l-full" style={{ width: '44%' }} />
                <div className="bg-[#15803D] h-full" style={{ width: '24%' }} />
                <div className="bg-[#B91C1C] h-full" style={{ width: '22%' }} />
                <div className="bg-[#B45309] h-full rounded-r-full" style={{ width: '10%' }} />
              </div>
            </div>
          </article>
        </Reveal>

        {/* Card 2: Top Mid */}
        <Reveal delay={90} className="lg:col-span-4 flex">
          <article className="w-full rounded-2xl border border-[rgba(17,24,39,0.08)] bg-[#F6F8FB] p-6 flex flex-col justify-between gap-6 interactive-card">
            <div>
              <h3 className="text-base font-semibold text-[#111827]">{t('cap2_title')}</h3>
              <p className="mt-1.5 text-xs leading-relaxed text-[#4B5565]">
                {t('cap2_desc')}
              </p>
            </div>

            <div className="rounded-xl border border-[rgba(17,24,39,0.08)] bg-white p-4 space-y-3 shadow-[0_2px_8px_rgba(17,24,39,0.03)]">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-[#111827]">{t('cap2_card_title')}</span>
                <Stethoscope className="w-3.5 h-3.5 text-[#6B7487]" strokeWidth={1.5} />
              </div>

              <div className="rounded-lg border border-[rgba(17,24,39,0.08)] bg-[#F6F8FB] p-3 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="px-2 py-0.5 rounded bg-[#EFF6FF] text-[#2563EB] text-[10px] font-medium">
                    DenseNet121
                  </span>
                  <span className="rounded bg-[#ECFDF3] px-2 py-0.5 text-[10px] font-medium text-[#15803D]">
                    {t('cap2_status')}
                  </span>
                </div>
                <p className="text-xs font-medium text-[#111827] leading-snug">
                  {t('cap2_task')}
                </p>
                <p className="text-[11px] text-[#6B7487]">{t('cap2_doc')}</p>
              </div>

              <button
                type="button"
                onClick={() => scrollTo('demo')}
                className="w-full h-9 rounded-lg bg-[#EFF6FF] hover:bg-[#DBEAFE] text-xs font-medium text-[#2563EB] inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
              >
                <Plus className="w-3.5 h-3.5" strokeWidth={1.75} />
                {t('cap2_cta')}
              </button>
            </div>
          </article>
        </Reveal>

        {/* Card 3: Right Tall */}
        <Reveal delay={140} className="lg:col-span-4 lg:row-span-2 flex">
          <article className="w-full rounded-2xl border border-[rgba(17,24,39,0.08)] card-mist-bg p-6 flex flex-col justify-between gap-6 interactive-card">
            <div>
              <h3 className="text-base font-semibold text-[#111827]">{t('cap3_title')}</h3>
              <p className="mt-1.5 text-xs leading-relaxed text-[#4B5565]">
                {t('cap3_desc')}
              </p>
            </div>

            <div className="relative pt-2">
              <div className="mx-3 h-3 rounded-t-xl border border-b-0 border-[rgba(17,24,39,0.06)] bg-white/75" />
              <div className="rounded-xl border border-[rgba(17,24,39,0.08)] bg-white p-4 space-y-1 shadow-[0_4px_14px_rgba(17,24,39,0.04)]">
                <div className="flex items-center justify-between pb-2.5 border-b border-[rgba(17,24,39,0.06)]">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-semibold text-[#111827]">{t('cap3_card_title')}</span>
                    <span className="w-4 h-4 rounded-full bg-[#2563EB] text-white text-[10px] font-mono-num flex items-center justify-center">
                      4
                    </span>
                  </div>
                  <MoreVertical className="w-3.5 h-3.5 text-[#6B7487]" strokeWidth={1.5} />
                </div>

                {sampleLogs.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between py-2.5 border-b last:border-b-0 border-[rgba(17,24,39,0.05)] text-xs"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div
                        className="w-7 h-7 rounded-lg flex items-center justify-center text-[10px] font-mono-num font-medium shrink-0"
                        style={{
                          background:
                            item.status === 'normal'
                              ? '#ECFDF3'
                              : item.status === 'cardio'
                                ? '#FEF2F2'
                                : '#FFFBEB',
                          color:
                            item.status === 'normal'
                              ? '#15803D'
                              : item.status === 'cardio'
                                ? '#B91C1C'
                                : '#B45309',
                        }}
                      >
                        {item.initials}
                      </div>
                      <div className="min-w-0">
                        <p className="font-mono-num font-medium text-[#111827] truncate">{item.id}</p>
                        <p className="text-[11px] text-[#6B7487] truncate">{item.label}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5 text-[11px] font-mono-num text-[#6B7487] shrink-0">
                      <CheckCheck className="w-3.5 h-3.5 text-[#2563EB]" strokeWidth={1.5} />
                      <span>{item.time}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </article>
        </Reveal>

        {/* Card 4: Bottom Left Wide */}
        <Reveal delay={180} className="lg:col-span-8 flex">
          <article className="w-full rounded-2xl border border-[rgba(17,24,39,0.08)] card-mist-bg p-6 grid grid-cols-1 md:grid-cols-12 gap-6 items-center interactive-card">
            <div className="md:col-span-5 space-y-2.5">
              <h3 className="text-base font-semibold text-[#111827]">{t('cap4_title')}</h3>
              <p className="text-xs leading-relaxed text-[#4B5565]">
                {t('cap4_desc')}
              </p>
              <div className="pt-2 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-[#4B5565]">
                <span className="inline-flex items-center gap-1.5 whitespace-nowrap"><Cpu className="w-3.5 h-3.5" strokeWidth={1.5} /> DenseNet121</span>
                <span className="inline-flex items-center gap-1.5 whitespace-nowrap"><Eye className="w-3.5 h-3.5" strokeWidth={1.5} /> Grad-CAM</span>
                <span className="inline-flex items-center gap-1.5 whitespace-nowrap"><Database className="w-3.5 h-3.5" strokeWidth={1.5} /> Supabase</span>
              </div>
            </div>

            <div className="md:col-span-7 rounded-xl border border-[rgba(17,24,39,0.08)] bg-white overflow-hidden shadow-[0_2px_8px_rgba(17,24,39,0.03)]">
              <div className="px-4 py-2.5 border-b border-[rgba(17,24,39,0.06)] flex items-center justify-between text-xs font-medium text-[#111827]">
                <span>{t('cap4_card_title')}</span>
                <span className="font-mono-num text-[11px] text-[#6B7487]">{t('cap4_env')}</span>
              </div>
              <div className="divide-y divide-[rgba(17,24,39,0.06)] text-xs">
                {pipelineOverview.map((row) => (
                  <div key={row.name} className="px-4 py-3 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="w-2 h-2 rounded-full shrink-0" style={{ background: row.dot }} />
                      <div className="min-w-0">
                        <p className="font-medium text-[#111827] truncate">{row.name}</p>
                        <p className="text-[11px] font-mono-num text-[#6B7487] truncate">{row.spec}</p>
                      </div>
                    </div>
                    <span className="px-2.5 py-1 rounded-md bg-[#F6F8FB] border border-[rgba(17,24,39,0.08)] font-mono-num text-[11px] text-[#111827] shrink-0">
                      {row.badge}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </article>
        </Reveal>
      </div>
    </section>
  );
}

export function StaggeredMetrics() {
  const { t } = useTranslation();

  const stats = [
    { figure: t('met_s1_fig'), desc: t('met_s1_desc') },
    { figure: t('met_s2_fig'), desc: t('met_s2_desc') },
    { figure: t('met_s3_fig'), desc: t('met_s3_desc') },
  ];

  const techStrip = [
    { label: 'DenseNet121', Icon: Cpu },
    { label: 'Grad-CAM',    Icon: Eye },
    { label: 'Flask API',   Icon: Server },
    { label: 'Supabase',    Icon: Database },
  ];

  return (
    <Reveal>
      <section
        id="metrics"
        className="scroll-mt-20 rounded-3xl border border-[rgba(17,24,39,0.07)] px-6 py-10 sm:px-10 sm:py-14"
        style={{
          background:
            'radial-gradient(90% 90% at 92% 12%, rgba(219, 234, 254, 0.78) 0%, rgba(244, 248, 253, 0.92) 55%, #F8FAFC 100%)',
        }}
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-4 space-y-4">
            <span className="inline-flex items-center px-3 py-1 rounded-full border border-[rgba(17,24,39,0.14)] bg-white/80 text-xs font-medium text-[#4B5565]">
              {t('met_pill')}
            </span>
            <h2 className="text-[28px] sm:text-[32px] font-semibold tracking-[-0.025em] leading-[1.16] text-[#111827]">
              {t('met_title1')}
              <br />
              {t('met_title2')}
            </h2>
          </div>

          <div className="lg:col-span-8">
            <p className="text-[16px] sm:text-[18px] leading-[1.6] text-[#111827]">
              {t('met_summary')}
            </p>

            <p className="mt-4 text-xs font-medium text-[#4B5565]">
              <span className="font-semibold text-[#111827] font-mono-num">DenseNet121_Cardiomegali_HighRes_v2</span>
              {' · '}
              <span className="text-[#2563EB]">{t('met_case')}</span>
            </p>

            <div className="mt-9 grid grid-cols-1 sm:grid-cols-3 gap-8">
              {stats.map((item) => (
                <div key={item.figure}>
                  <p className="text-[36px] sm:text-[42px] leading-none font-semibold tracking-[-0.03em] text-[#111827] font-mono-num">
                    {item.figure}
                  </p>
                  <p className="mt-3 text-xs leading-relaxed text-[#4B5565]">
                    {item.desc}
                  </p>
                </div>
              ))}
            </div>

            <div className="mt-9 pt-6 border-t border-[rgba(17,24,39,0.08)] grid grid-cols-2 sm:grid-cols-4 gap-4">
              {techStrip.map(({ label, Icon }) => (
                <div key={label} className="flex items-center gap-2 text-xs font-medium text-[#111827]">
                  <span className="w-6 h-6 rounded-full bg-[#EFF6FF] text-[#2563EB] flex items-center justify-center shrink-0">
                    <Icon className="w-3.5 h-3.5" strokeWidth={1.6} />
                  </span>
                  <span className="truncate">{label}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </Reveal>
  );
}

export function WorkflowSteps() {
  const { t } = useTranslation();
  const [activeStep, setActiveStep] = useState(0);
  const [specimen, setSpecimen] = useState('cardio');

  const steps = [
    { no: '01', title: t('wf_s1_title'), desc: t('wf_s1_desc') },
    { no: '02', title: t('wf_s2_title'), desc: t('wf_s2_desc') },
    { no: '03', title: t('wf_s3_title'), desc: t('wf_s3_desc') },
  ];

  return (
    <section id="workflow" className="scroll-mt-20">
      <Reveal>
        <div className="text-center max-w-2xl mx-auto mb-12">
          <h2 className="text-[28px] sm:text-[36px] font-semibold tracking-[-0.025em] leading-[1.15] text-[#111827]">
            {t('wf_title')}
          </h2>
          <p className="mt-3 text-sm sm:text-base text-[#4B5565]">
            {t('wf_sub')}
          </p>
        </div>
      </Reveal>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        <Reveal delay={60} className="lg:col-span-6">
          <div className="rounded-2xl border border-[rgba(17,24,39,0.08)] card-mist-bg p-5 interactive-card">
            <div className="rounded-xl border border-[rgba(17,24,39,0.12)] bg-[#090D14] p-4 text-[#EEF0F5]">
              <div className="flex items-center justify-between gap-2 pb-3 border-b border-white/10">
                <span className="text-xs font-mono-num text-[#9CA3AF]">
                  {specimen === 'normal' ? t('wf_spec_normal') : t('wf_spec_cardio')}
                </span>
                <div className="flex gap-1.5">
                  <button
                    type="button"
                    onClick={() => setSpecimen('normal')}
                    className={`px-2.5 py-1 rounded text-xs font-medium cursor-pointer transition-colors ${
                      specimen === 'normal' ? 'bg-white text-[#111827]' : 'bg-white/10 text-[#9CA3AF] hover:bg-white/20'
                    }`}
                  >
                    {t('res_normal')}
                  </button>
                  <button
                    type="button"
                    onClick={() => setSpecimen('cardio')}
                    className={`px-2.5 py-1 rounded text-xs font-medium cursor-pointer transition-colors ${
                      specimen === 'cardio' ? 'bg-white text-[#111827]' : 'bg-white/10 text-[#9CA3AF] hover:bg-white/20'
                    }`}
                  >
                    {t('res_cardio')}
                  </button>
                </div>
              </div>

              <div className="mt-3 aspect-[4/3] w-full rounded-lg overflow-hidden bg-[#090D14] flex items-center justify-center">
                <img
                  src={specimen === 'normal' ? imgNormal : imgCardio}
                  alt={specimen === 'normal' ? t('wf_spec_normal') : t('wf_spec_cardio')}
                  className="w-full h-full object-contain transition-opacity duration-300"
                />
              </div>
            </div>
          </div>
        </Reveal>

        <Reveal delay={120} className="lg:col-span-6 space-y-4">
          {steps.map((step, idx) => {
            const isActive = activeStep === idx;
            return (
              <button
                key={step.no}
                type="button"
                onClick={() => setActiveStep(idx)}
                className={`w-full text-left rounded-2xl border p-5 transition-all duration-200 cursor-pointer flex items-start gap-4 ${
                  isActive
                    ? 'card-mist-bg border-[rgba(37,99,235,0.28)] shadow-[0_6px_18px_rgba(37,99,235,0.06)]'
                    : 'bg-white border-[rgba(17,24,39,0.08)] hover:bg-[#F6F8FB]'
                }`}
              >
                <span
                  className={`w-7 h-7 rounded-full shrink-0 flex items-center justify-center text-xs font-mono-num font-medium transition-colors ${
                    isActive ? 'bg-[#2563EB] text-white' : 'bg-[#EFF6FF] text-[#2563EB]'
                  }`}
                >
                  {step.no}
                </span>
                <div>
                  <h3 className="text-sm font-semibold text-[#111827]">{step.title}</h3>
                  <p className="mt-1 text-xs leading-relaxed text-[#4B5565]">{step.desc}</p>
                </div>
              </button>
            );
          })}
        </Reveal>
      </div>
    </section>
  );
}
