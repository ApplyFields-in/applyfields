'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import { serverErrorTe } from './server-errors';

export type SupportedLocale = 'en' | 'te' | 'hi' | 'kn' | 'mr';

export interface LocaleOption {
  code: SupportedLocale;
  label: string;
  nativeLabel: string;
}

export const SUPPORTED_LOCALES: LocaleOption[] = [
  { code: 'en', label: 'English', nativeLabel: 'English' },
  { code: 'te', label: 'Telugu', nativeLabel: 'తెలుగు' },
  { code: 'hi', label: 'Hindi', nativeLabel: 'Hindi' },
  { code: 'kn', label: 'Kannada', nativeLabel: 'Kannada' },
  { code: 'mr', label: 'Marathi', nativeLabel: 'Marathi' },
];

export interface TranslationDictionary {
  myBookings: string;
  findCenters: string;
  cart: string;
  signIn: string;
  signOut: string;
  partnerDesk: string;
  activeTokens: string;
  allBookings: string;
  readyCompleted: string;
  needsCorrection: string;
  counterPin: string;
  queueStatus: string;
  estimatedWait: string;
  downloadSlip: string;
  shareWhatsApp: string;
  reschedule: string;
  uploadCorrection: string;
  languageSelect: string;
  allServices: string;
  call: string;
  seeSlots: string;
  viewOnMap: string;
}

// Words missing from a language fall back to English.
const TRANSLATIONS: { en: TranslationDictionary } & Record<SupportedLocale, Partial<TranslationDictionary>> = {
  en: {
    myBookings: 'My Bookings',
    findCenters: 'Find Centers',
    cart: 'Cart',
    signIn: 'Sign In',
    signOut: 'Sign Out',
    partnerDesk: 'Become a partner',
    activeTokens: 'Active Appointments',
    allBookings: 'All Bookings',
    readyCompleted: 'Ready & Completed',
    needsCorrection: 'Needs Correction',
    counterPin: 'Counter Presence PIN',
    queueStatus: 'Queue Status',
    estimatedWait: 'Estimated Wait',
    downloadSlip: 'Download Token Slip',
    shareWhatsApp: 'Share on WhatsApp',
    reschedule: 'Reschedule',
    uploadCorrection: 'Upload Replacement Document',
    languageSelect: 'Select Language',
    allServices: 'All services',
    call: 'Call',
    seeSlots: 'See slots',
    viewOnMap: 'View on map',
  },
  te: {
    myBookings: 'నా బుకింగ్‌లు',
    findCenters: 'కేంద్రాలను కనుగొనండి',
    cart: 'కార్ట్',
    signIn: 'సైన్ ఇన్',
    signOut: 'సైన్ అవుట్',
    partnerDesk: 'భాగస్వామి అవ్వండి',
    activeTokens: 'ప్రస్తుత బుకింగ్‌లు',
    allBookings: 'అన్ని బుకింగ్‌లు',
    readyCompleted: 'పూర్తయినవి',
    needsCorrection: 'సవరణ అవసరం',
    counterPin: 'ప్రారంభ కోడ్',
    queueStatus: 'క్యూ స్థితి',
    estimatedWait: 'వేచి ఉండాల్సిన సమయం',
    downloadSlip: 'స్లిప్ డౌన్‌లోడ్ చేయండి',
    shareWhatsApp: 'వాట్సాప్‌లో పంపండి',
    reschedule: 'సమయం మార్చండి',
    uploadCorrection: 'సరిచేసిన పత్రం అప్‌లోడ్ చేయండి',
    languageSelect: 'భాష ఎంచుకోండి',
    allServices: 'అన్ని సేవలు',
    call: 'కాల్',
    seeSlots: 'సమయాలు',
    viewOnMap: 'మ్యాప్‌లో చూడండి',
  },
  hi: {
    myBookings: 'Meri Bookings',
    findCenters: 'Kendra Khojein',
    cart: 'Cart',
    signIn: 'Sign In Karein',
    signOut: 'Sign Out',
    partnerDesk: 'Become a partner',
    activeTokens: 'Sakriya Bookings',
    allBookings: 'Sabhi Bookings',
    readyCompleted: 'Taiyar Aur Poorn',
    needsCorrection: 'Sudhar Aavashyak',
    counterPin: 'Counter Presence PIN',
    queueStatus: 'Katar Ki Sthiti',
    estimatedWait: 'Anumanit Samay',
    downloadSlip: 'Slip Download Karein',
    shareWhatsApp: 'WhatsApp Par Bhejein',
    reschedule: 'Samay Badlein',
    uploadCorrection: 'Sudhar Dastavej Upload Karein',
    languageSelect: 'Bhasha Chunein',
  },
  kn: {
    myBookings: 'Nanna Bookinggalu',
    findCenters: 'Kendragalannu Huduki',
    cart: 'Cart',
    signIn: 'Sign In Maadi',
    signOut: 'Sign Out',
    partnerDesk: 'Become a partner',
    activeTokens: 'Sakriya Bookinggalu',
    allBookings: 'Ella Bookinggalu',
    readyCompleted: 'Siddhavagide',
    needsCorrection: 'Tiddupadi Bekagide',
    counterPin: 'Counter Presence PIN',
    queueStatus: 'Sarathiya Sthiti',
    estimatedWait: 'Kayuttiruva Samaya',
    downloadSlip: 'Slip Download Maadi',
    shareWhatsApp: 'WhatsApp nalli Hanchikolli',
    reschedule: 'Samaya Badalisi',
    uploadCorrection: 'Tiddidada Dakhaleyannu Upload Maadi',
    languageSelect: 'Bhashe Aayke Maadi',
  },
  mr: {
    myBookings: 'Majhya Bookings',
    findCenters: 'Kendre Shodha',
    cart: 'Cart',
    signIn: 'Sign In Kara',
    signOut: 'Sign Out',
    partnerDesk: 'Become a partner',
    activeTokens: 'Sakriya Bookings',
    allBookings: 'Sarva Bookings',
    readyCompleted: 'Tayar Aani Purna',
    needsCorrection: 'Durusti Aavashyak',
    counterPin: 'Counter Presence PIN',
    queueStatus: 'Rangeni Sthiti',
    estimatedWait: 'Andajit Vel',
    downloadSlip: 'Slip Download Kara',
    shareWhatsApp: 'WhatsApp Var Pathva',
    reschedule: 'Vel Badla',
    uploadCorrection: 'Durust Dastavej Upload Kara',
    languageSelect: 'Bhasha Nivada',
  },
};

interface LanguageContextType {
  locale: SupportedLocale;
  setLocale: (lang: SupportedLocale) => void;
  t: (key: keyof TranslationDictionary, fallback?: string) => string;
  /** Page text: the Telugu when Telugu is chosen, otherwise the English. */
  tr: (en: string, te: string) => string;
  /** A server's error in the reader's language. `en` / `te` is what to say when it sent nothing we can show. */
  trError: (message: string | null | undefined, en: string, te: string) => string;
}

const LanguageContext = createContext<LanguageContextType>({
  locale: 'en',
  setLocale: () => {},
  t: (key, fallback) => fallback || key,
  tr: (en) => en,
  trError: (message, en) => message || en,
});

const STORAGE_KEY = 'applyfields_service_locale';

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [locale, setLocaleState] = useState<SupportedLocale>('en');

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem(STORAGE_KEY) as SupportedLocale | null;
      if (saved && ['en', 'te', 'hi', 'kn', 'mr'].includes(saved)) {
        queueMicrotask(() => setLocaleState(saved));
      }
    }
  }, []);

  // Screen readers and the Telugu spacing rule in globals.css read this
  useEffect(() => {
    document.documentElement.lang = locale === 'te' ? 'te' : 'en';
  }, [locale]);

  const setLocale = (lang: SupportedLocale) => {
    setLocaleState(lang);
    if (typeof window !== 'undefined') {
      localStorage.setItem(STORAGE_KEY, lang);
      window.dispatchEvent(new CustomEvent('locale-changed', { detail: lang }));
    }
  };

  const t = (key: keyof TranslationDictionary, fallback?: string): string => {
    return TRANSLATIONS[locale]?.[key] || fallback || TRANSLATIONS.en[key];
  };

  const tr = (en: string, te: string) => (locale === 'te' ? te : en);
  const trError = (message: string | null | undefined, en: string, te: string) =>
    locale === 'te' ? (serverErrorTe(message) ?? te) : message || en;

  return (
    <LanguageContext.Provider value={{ locale, setLocale, t, tr, trError }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  return useContext(LanguageContext);
}

/** A saved address's label. "Home", "Work" and "Other" are stored in English; anything else is the person's own word. */
export const addressLabel = (label: string, locale: string) =>
  (locale === 'te' && { Home: 'ఇల్లు', Work: 'ఆఫీసు', Other: 'ఇతరం' }[label]) || label;
