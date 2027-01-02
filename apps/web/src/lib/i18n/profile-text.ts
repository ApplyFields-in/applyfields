'use client';

import { profileText, type ProfileTextKey } from '@applyfields/types/src/profile-text';
import { useLanguage } from './language-context';

export type { ProfileTextKey };
export type ProfileText = (key: ProfileTextKey, vars?: Record<string, string | number>) => string;

/** The My Profile words in the chosen language. */
export function useProfileText(): ProfileText {
  const { locale } = useLanguage();
  return (key, vars) => profileText(locale, key, vars);
}
