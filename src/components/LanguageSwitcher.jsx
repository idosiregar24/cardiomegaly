import { Globe } from 'lucide-react';
import { useTranslation } from '../lib/TranslationContext';

export function LanguageSwitcherInline() {
  const { lang, toggleLang, t } = useTranslation();
  const isEn = lang === 'en';

  return (
    <button
      type="button"
      onClick={toggleLang}
      title={`Switch to ${t('langSwitch')}`}
      className="inline-flex items-center gap-1.5 px-2.5 h-8 rounded-lg border border-[rgba(17,24,39,0.09)] bg-[#F5F7FA] hover:bg-[#ECEFF4] text-xs font-medium text-[#111827] cursor-pointer transition-colors duration-150 font-mono-num"
    >
      <Globe className="w-3.5 h-3.5 text-[#6B7487]" strokeWidth={1.5} />
      <span>{isEn ? 'EN' : 'ID'}</span>
    </button>
  );
}

export default LanguageSwitcherInline;
