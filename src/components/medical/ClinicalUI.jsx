import { AlertTriangle, CheckCircle2, Clock, X } from 'lucide-react';
import { useTranslation } from '../../lib/TranslationContext';

const statusStyles = {
  Normal:       'bg-[#ECFDF3] text-[#15803D] border-[rgba(22,163,74,0.22)]',
  Kardiomegali: 'bg-[#FEF2F2] text-[#B91C1C] border-[rgba(220,38,38,0.22)]',
  Review:       'bg-[#FFFBEB] text-[#B45309] border-[rgba(180,83,9,0.22)]',
};

export function GBadge({ status }) {
  const { t } = useTranslation();
  const key = status === 'Kardiomegali' ? 'Kardiomegali'
    : status === 'Normal' ? 'Normal'
    : 'Review';
  const cls = statusStyles[key];
  const label = key === 'Normal' ? t('res_normal') : key === 'Kardiomegali' ? t('res_cardio') : status;

  return (
    <span className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs font-medium ${cls}`}>
      {key === 'Normal' && <CheckCircle2 className="w-3.5 h-3.5" strokeWidth={1.5} />}
      {key === 'Kardiomegali' && <AlertTriangle className="w-3.5 h-3.5" strokeWidth={1.5} />}
      {key === 'Review' && <Clock className="w-3.5 h-3.5" strokeWidth={1.5} />}
      {label}
    </span>
  );
}

export { GBadge as StatusBadge };

const buttonVariants = {
  primary:   'bg-[#2563EB] text-white border border-[#1D4ED8] hover:bg-[#1D4ED8]',
  secondary: 'bg-white text-[#111827] border border-[rgba(17,24,39,0.14)] hover:bg-[#ECF2FA] hover:border-[rgba(37,99,235,0.24)]',
  danger:    'bg-[#DC2626] text-white border border-[#B91C1C] hover:bg-[#B91C1C]',
  ghost:     'bg-transparent text-[#4B5565] border border-transparent hover:bg-[#ECF2FA]',
};

export function GButton({ variant = 'primary', className = '', children, ...props }) {
  return (
    <button
      className={`inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-medium cursor-pointer
        transition-colors duration-150 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50
        focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB]
        ${buttonVariants[variant]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}

export { GButton as Button };

export function GMetricCard({ title, value, description, mist = false }) {
  return (
    <article className={`${mist ? 'card-mist-bg' : 'bg-[#F6F8FB]'} border border-[rgba(17,24,39,0.08)] rounded-2xl p-6 interactive-card`}>
      <p className="text-[13px] font-medium text-[#4B5565]">{title}</p>
      <p className="mt-2.5 text-[30px] leading-none font-semibold tracking-[-0.02em] text-[#111827] font-mono-num">
        {value}
      </p>
      {description && (
        <p className="mt-3 text-xs leading-relaxed text-[#6B7487]">{description}</p>
      )}
    </article>
  );
}

export { GMetricCard as MetricCard };

export function GModal({ isOpen, onClose, children }) {
  const { t } = useTranslation();
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[80] flex items-center justify-center p-4"
      style={{ background: 'rgba(17, 24, 39, 0.45)', backdropFilter: 'blur(3px)' }}
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div className="w-full max-w-lg rounded-2xl bg-white shadow-[0_12px_32px_rgba(0,0,0,0.12)] border border-[rgba(17,24,39,0.08)] animate-scale-in">
        <div className="flex items-center justify-between px-6 py-4 border-b border-[rgba(17,24,39,0.08)]">
          <div className="flex items-center gap-2.5">
            <AlertTriangle className="w-4 h-4 text-[#B45309]" strokeWidth={1.5} />
            <div>
              <h3 className="text-sm font-medium text-[#111827]">{t('modal_title')}</h3>
              <p className="text-xs text-[#6B7487]">{t('modal_sub')}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center rounded-lg text-[#6B7487] hover:bg-[#ECEFF6] hover:text-[#111827] transition-colors cursor-pointer"
            aria-label={t('modal_close_aria')}
          >
            <X className="w-4 h-4" strokeWidth={1.5} />
          </button>
        </div>
        <div className="px-6 py-5">{children}</div>
      </div>
    </div>
  );
}

export { GModal as MedicalModal };
