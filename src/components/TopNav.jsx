import { useCallback, useEffect, useState } from 'react';
import { Activity, Menu, SlidersHorizontal, X } from 'lucide-react';
import { LanguageSwitcherInline } from './LanguageSwitcher';
import { fetchModelInfo } from '../services/api';
import { useTranslation } from '../lib/TranslationContext';

export default function TopNav({ onOpenSettings, configVersion }) {
  const { t } = useTranslation();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [apiHealth, setApiHealth] = useState({ checked: false, online: false, latencyMs: null });

  const navLinks = [
    { id: 'demo',         label: t('nav_demo') },
    { id: 'capabilities', label: t('nav_capabilities') },
    { id: 'workflow',     label: t('nav_workflow') },
    { id: 'analytics',    label: t('nav_analytics') },
    { id: 'team',         label: t('nav_team') },
  ];

  const checkHealth = useCallback(async () => {
    const res = await fetchModelInfo(undefined, 5000);
    setApiHealth({
      checked: true,
      online: res.online,
      latencyMs: res.latencyMs,
    });
  }, []);

  useEffect(() => {
    const timer = setTimeout(checkHealth, 0);
    return () => clearTimeout(timer);
  }, [checkHealth, configVersion]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const scrollTo = (id) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
    setMenuOpen(false);
  };

  return (
    <header
      className="sticky top-0 z-40 w-full transition-colors duration-150"
      style={{
        background: scrolled ? 'rgba(255, 255, 255, 0.94)' : 'rgba(255, 255, 255, 0.9)',
        backdropFilter: 'blur(12px)',
        borderBottom: scrolled ? '1px solid rgba(17, 24, 39, 0.08)' : '1px solid transparent',
      }}
    >
      <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between gap-6">
        <button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          className="flex items-center gap-2 bg-transparent border-none cursor-pointer text-left"
        >
          <Activity className="w-5 h-5 text-[#2563EB]" strokeWidth={1.9} />
          <span className="text-[16px] font-semibold tracking-[-0.015em] text-[#111827]">
            Cardiomegaly
          </span>
        </button>

        <nav className="hidden md:flex items-center gap-7">
          {navLinks.map((link) => (
            <button
              key={link.id}
              type="button"
              onClick={() => scrollTo(link.id)}
              className="text-[13px] font-medium text-[#4B5565] hover:text-[#111827] transition-colors duration-150 bg-transparent border-none cursor-pointer"
            >
              {link.label}
            </button>
          ))}
        </nav>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={onOpenSettings}
            className="inline-flex items-center gap-1.5 px-2.5 h-8 rounded-full bg-transparent hover:bg-[#F6F7FB] text-xs text-[#6B7487] cursor-pointer transition-colors duration-150 font-mono-num"
            title={t('nav_api_title')}
          >
            <span
              className="w-1.5 h-1.5 rounded-full shrink-0"
              style={{
                background: !apiHealth.checked ? '#9CA3AF' : apiHealth.online ? '#16A34A' : '#B45309',
              }}
            />
            <span className="hidden sm:inline">
              {!apiHealth.checked ? 'API' : apiHealth.online ? `${apiHealth.latencyMs}ms` : t('nav_api_offline')}
            </span>
            <SlidersHorizontal className="w-3.5 h-3.5" strokeWidth={1.5} />
          </button>

          <div className="hidden sm:flex">
            <LanguageSwitcherInline />
          </div>

          <button
            type="button"
            onClick={() => scrollTo('demo')}
            className="hidden lg:inline-flex pill-btn-dark h-9 px-5"
          >
            {t('nav_try_demo')}
          </button>

          <button
            type="button"
            onClick={() => setMenuOpen(v => !v)}
            className="md:hidden w-9 h-9 rounded-lg bg-white border border-[rgba(17,24,39,0.1)] flex items-center justify-center cursor-pointer text-[#4B5565]"
            aria-label="Toggle menu"
          >
            {menuOpen ? <X className="w-4 h-4" strokeWidth={1.5} /> : <Menu className="w-4 h-4" strokeWidth={1.5} />}
          </button>
        </div>
      </div>

      {menuOpen && (
        <div className="md:hidden border-t border-[rgba(17,24,39,0.08)] bg-white px-6 py-3 space-y-1">
          {navLinks.map((link) => (
            <button
              key={link.id}
              type="button"
              onClick={() => scrollTo(link.id)}
              className="block w-full text-left py-2.5 text-sm text-[#111827] border-b border-[rgba(17,24,39,0.06)] bg-transparent border-x-0 border-t-0 cursor-pointer"
            >
              {link.label}
            </button>
          ))}
          <div className="pt-3 pb-1 flex items-center justify-between gap-3">
            <LanguageSwitcherInline />
            <button
              type="button"
              onClick={() => scrollTo('demo')}
              className="pill-btn-dark h-9 px-4"
            >
              {t('nav_try_demo')}
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
