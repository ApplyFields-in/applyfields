'use client';

import React, { createContext, useContext, useSyncExternalStore } from 'react';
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

const STORAGE_KEY = 'applyfields_locale';
const isLanguage = (v: string | null): v is SupportedLanguage => v === 'en' || v === 'te' || v === 'hi';

/** The saved language, re-read when setLocale changes it here or another tab does. Server render and hydration use 'en'. */
function subscribeLocale(onChange: () => void) {
  window.addEventListener('locale-changed', onChange);
  window.addEventListener('storage', onChange);
  return () => {
    window.removeEventListener('locale-changed', onChange);
    window.removeEventListener('storage', onChange);
  };
}
function readLocale(): SupportedLanguage {
  const saved = localStorage.getItem(STORAGE_KEY);
  return isLanguage(saved) ? saved : 'en';
}

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const locale = useSyncExternalStore(subscribeLocale, readLocale, (): SupportedLanguage => 'en');

  const setLocale = (lang: SupportedLanguage) => {
    if (typeof window !== 'undefined') {
      localStorage.setItem(STORAGE_KEY, lang);
      document.cookie = `NEXT_LOCALE=${lang}; path=/; max-age=31536000; SameSite=Lax`;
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
