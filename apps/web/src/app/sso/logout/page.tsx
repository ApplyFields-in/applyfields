'use client';

import { useEffect } from 'react';
import { apiPost } from '@/lib/api';
import { isOwnUrl } from '@/lib/sites';

/**
 * Signs this site out, then continues to `to` (another site's /sso/logout, or the final page).
 * Chained by signOutEverywhere() so signing out on any of applyfields.com, apply. or career.
 * signs out all three.
 */
export default function SsoLogoutPage() {
  useEffect(() => {
    const to = new URLSearchParams(window.location.search).get('to');
    localStorage.removeItem('currentUser');
    localStorage.removeItem('accessToken');
    void apiPost('/auth/logout')
      .catch(() => undefined)
      .finally(() => window.location.replace(isOwnUrl(to) ? to : '/'));
  }, []);

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#F0F4F8] px-4 text-sm text-[#243b5b]">
      <p>Signing you out…</p>
    </main>
  );
}
