import type { SupportedLanguage } from './translations';

const KEY = 'applyfields_locale';
const isLanguage = (v?: string | null): v is SupportedLanguage => v === 'en' || v === 'te' || v === 'hi';

/** The chosen language, or null. The server reads the same NEXT_LOCALE cookie (server-api.ts). */
export function readLocale(): SupportedLanguage | null {
  const cookie = /(?:^|;\s*)NEXT_LOCALE=(\w+)/.exec(document.cookie)?.[1];
  if (isLanguage(cookie)) return cookie;
  const saved = localStorage.getItem(KEY);
  return isLanguage(saved) ? saved : null;
}

/** `remember` false ("Only needed" cookies): the choice lasts until the browser closes. */
export function saveLocale(lang: SupportedLanguage, remember: boolean) {
  document.cookie = `NEXT_LOCALE=${lang}; path=/; SameSite=Lax${remember ? '; max-age=31536000' : ''}`;
  if (remember) localStorage.setItem(KEY, lang);
  else localStorage.removeItem(KEY);
}
