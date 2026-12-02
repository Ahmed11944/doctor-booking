'use client';

import { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react';
import { translations } from '@/i18n/translations';
import type { Lang } from '@/types';

type LanguageContextType = {
  lang: Lang;
  dir: 'rtl' | 'ltr';
  t: (key: string, params?: Record<string, string | number>) => string;
  setLang: (lang: Lang) => void;
  strings: typeof translations.ar;
};

const LanguageContext = createContext<LanguageContextType | null>(null);

export function useLanguage() {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error('useLanguage must be used within LanguageProvider');
  return ctx;
}

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>('ar');

  useEffect(() => {
    const saved = localStorage.getItem('clinic-lang');
    if (saved === 'en') setLangState('en');
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
  }, [lang]);

  const setLang = useCallback((l: Lang) => {
    setLangState(l);
    localStorage.setItem('clinic-lang', l);
  }, []);

  const currentStrings = translations[lang];
  const t = useCallback(
    (key: string, params?: Record<string, string | number>): string => {
      let val = currentStrings[key as keyof typeof currentStrings] as string || key;
      if (params) {
        Object.entries(params).forEach(([k, v]) => {
          val = val.replace(new RegExp(`\\{${k}\\}`, 'g'), String(v));
        });
      }
      return val;
    },
    [currentStrings],
  );

  return (
    <LanguageContext.Provider value={{ lang, dir: lang === 'ar' ? 'rtl' : 'ltr', t, setLang, strings: currentStrings }}>
      {children}
    </LanguageContext.Provider>
  );
}
