'use client';

import React, { createContext, useContext, useEffect, useSyncExternalStore } from 'react';
import { getStoredConsent } from '@/lib/cookies/use-cookie-consent';
import { readLocale, saveLocale } from './locale-store';
import {
  translations,
  type SupportedLanguage,
  type TranslationKey,
} from './translations';

interface LanguageContextType {
  locale: SupportedLanguage;
  language: SupportedLanguage;
  setLocale: (lang: SupportedLanguage) => void;
  setLanguage: (lang: SupportedLanguage) => void;
  t: (key: TranslationKey, fallback?: string) => string;
}

const LanguageContext = createContext<LanguageContextType>({
  locale: 'en',
  language: 'en',
  setLocale: () => {},
  setLanguage: () => {},
  t: (key: TranslationKey, fallback?: string) => fallback || key,
});

/** False only after someone chose cookies without "Remember my choices". */
const mayRemember = () => getStoredConsent()?.functional !== false;

/** The saved language, re-read when setLocale changes it here or another tab does. Server render and hydration use 'en'. */
function subscribeLocale(onChange: () => void) {
  window.addEventListener('locale-changed', onChange);
  window.addEventListener('storage', onChange);
  return () => {
    window.removeEventListener('locale-changed', onChange);
    window.removeEventListener('storage', onChange);
  };
}

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const locale = useSyncExternalStore(subscribeLocale, () => readLocale() ?? 'en', (): SupportedLanguage => 'en');

  // The cookie choice was made or changed: keep the saved language for a year, or only until the browser closes.
  useEffect(() => {
    const apply = () => {
      const saved = readLocale();
      if (saved) saveLocale(saved, mayRemember());
    };
    if (!mayRemember()) apply(); // refused before this rule existed
    window.addEventListener('cookie-consent-changed', apply);
    return () => window.removeEventListener('cookie-consent-changed', apply);
  }, []);

  const setLocale = (lang: SupportedLanguage) => {
    if (typeof window !== 'undefined') {
      saveLocale(lang, mayRemember());
      window.dispatchEvent(new CustomEvent('locale-changed', { detail: lang }));
    }
  };

  const t = (key: TranslationKey, fallback?: string): string => {
    const langDict = translations[locale] || translations.en;
    const value = langDict[key];
    if (value) return value;
    return translations.en[key] || fallback || key;
  };

  return (
    <LanguageContext.Provider value={{ locale, language: locale, setLocale, setLanguage: setLocale, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  return useContext(LanguageContext);
}
