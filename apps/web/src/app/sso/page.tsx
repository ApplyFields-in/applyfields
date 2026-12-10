'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import type { UserSummary } from '@applyfields/types';
import { apiPost } from '@/lib/api';
import { safeNextPath } from '@/lib/sites';

/**
 * apply.applyfields.com / career.applyfields.com: arrival from the main site's /sso/out with a one-time
 * code in the URL fragment (never sent to a server or in Referer). Trades it for this site's own
 * session on the same account, then opens the page the visitor was going to.
 */
export default function SsoArrivalPage() {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const code = new URLSearchParams(window.location.hash.slice(1)).get('code');
    const next = safeNextPath(new URLSearchParams(window.location.search).get('next'));
    history.replaceState(null, '', '/sso'); // drop the code from the address bar and history
    if (!code) return window.location.replace(next);
    void apiPost<{ user: UserSummary; accessToken: string }>('/auth/handoff/exchange', { code }).then((res) => {
      if (!res.data) return setFailed(true);
      localStorage.setItem('currentUser', JSON.stringify(res.data.user));
      localStorage.setItem('accessToken', res.data.accessToken);
      window.location.replace(next); // full load, so server-rendered parts see the new session too
    });
  }, []);

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#F0F4F8] px-4 text-center text-sm text-[#243b5b]">
      {failed ? (
        <p>
          That sign-in link has expired.{' '}
          <Link href="/login" className="font-bold text-[#0e7bf4] underline">
            Sign in again
          </Link>{' '}
          with your ApplyFields account.
        </p>
      ) : (
        <p>Signing you in with your ApplyFields account…</p>
      )}
    </main>
  );
}
