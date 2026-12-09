/**
 * TranslationContext.jsx
 * Lightweight i18n engine — no external library.
 */

import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import id from '../locales/id';
import en from '../locales/en';

const dictionaries = { id, en };

const TranslationContext = createContext(null);

export function TranslationProvider({ children }) {
  const [lang, setLang] = useState(() => {
    try {
      return localStorage.getItem('app_lang') || 'id';
    } catch {
      return 'id';
    }
  });

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  const toggleLang = useCallback(() => {
    setLang(prev => {
      const next = prev === 'id' ? 'en' : 'id';
      try {
        localStorage.setItem('app_lang', next);
      } catch {
        // Ignore storage write failure in restricted contexts
      }
      return next;
    });
  }, []);

  const t = useCallback((key, vars = {}) => {
    const dict = dictionaries[lang] || dictionaries.id;
    let str = dict[key];
    if (str === undefined) {
      str = dictionaries[lang === 'id' ? 'en' : 'id'][key] ?? key;
    }
    if (vars && typeof str === 'string') {
      Object.entries(vars).forEach(([k, v]) => {
        str = str.replace(new RegExp(`\\{${k}\\}`, 'g'), v);
      });
    }
    return str;
  }, [lang]);

  return (
    <TranslationContext.Provider value={{ t, lang, toggleLang }}>
      {children}
    </TranslationContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useTranslation() {
  const ctx = useContext(TranslationContext);
  if (!ctx) throw new Error('useTranslation must be used inside <TranslationProvider>');
  return ctx;
}
