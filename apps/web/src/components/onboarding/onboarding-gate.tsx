'use client';

import { useEffect } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import type { PreferencesResponse } from '@applyfields/types';
import { apiGet } from '@/lib/api';
import { currentUserId, isOnboarded, markOnboarded, markTourDone } from './onboarded';

/** A new account gets this long to look around before first-sign-in setup (/welcome) opens. */
const SETUP_DELAY_MS = 150_000;
const dueKey = (id: string) => `applyfields-setup-due:${id}`;

/**
 * On every page: a signed-in person who has never finished or skipped setup is sent to /welcome
 * about 2½ minutes after their first visit, then brought back to the page they were on.
 * The deadline is stored per account, so moving between pages doesn't restart the clock.
 * A failed request never redirects.
 */
export function OnboardingGate() {
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    const id = currentUserId();
    if (!id || isOnboarded()) return;
    let cancelled = false;
    let timer: ReturnType<typeof setTimeout> | undefined;
    void apiGet<PreferencesResponse>('/me/preferences', undefined, { cache: 'no-store' }).then((res) => {
      if (cancelled || !res) return; // API down / signed out: leave the page alone
      if (res.preferences?.onboarded_at) {
        markTourDone(); // set up before (here or on another device): an existing account, no tour
        markOnboarded();
        return;
      }
      let due = Number(localStorage.getItem(dueKey(id)));
      if (!due) {
        due = Date.now() + SETUP_DELAY_MS;
        localStorage.setItem(dueKey(id), String(due));
      }
      timer = setTimeout(
        () => router.push(`/welcome?next=${encodeURIComponent(window.location.pathname + window.location.search)}`),
        Math.max(0, due - Date.now()),
      );
    });
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [router, pathname]);

  return null;
}
