'use client';

import { useSyncExternalStore } from 'react';

const CHANGED = 'af-stored-change';

function subscribe(onChange: () => void) {
  window.addEventListener(CHANGED, onChange);
  window.addEventListener('storage', onChange); // other tabs
  return () => {
    window.removeEventListener(CHANGED, onChange);
    window.removeEventListener('storage', onChange);
  };
}

/**
 * A localStorage string that re-renders when it changes (here or in another tab). The server render
 * and hydration see null, so the HTML matches; the saved value shows right after.
 */
export function useStored(key: string): [string | null, (value: string | null) => void] {
  const value = useSyncExternalStore(subscribe, () => localStorage.getItem(key), () => null);
  const set = (next: string | null) => {
    if (next === null) localStorage.removeItem(key);
    else localStorage.setItem(key, next);
    window.dispatchEvent(new Event(CHANGED));
  };
  return [value, set];
}
