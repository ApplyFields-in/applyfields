'use client';

import { Suspense, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { apiPost } from '@/lib/api';
import { useAuth, type CitizenUser } from '@/lib/auth-context';

function SsoInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { login } = useAuth();
  const [failed, setFailed] = useState(false);

  const rawNext = searchParams.get('next');
  const nextTarget = rawNext && rawNext.startsWith('/') && !rawNext.startsWith('//') ? rawNext : '/';

  useEffect(() => {
    const code = new URLSearchParams(window.location.hash.slice(1)).get('code');
    history.replaceState(null, '', nextTarget === '/' ? '/sso' : `/sso?next=${encodeURIComponent(nextTarget)}`);
    if (!code) {
      router.replace(nextTarget);
      return;
    }
    void apiPost<{ user: CitizenUser; accessToken: string }>('/auth/handoff/exchange', { code }).then(async (res) => {
      if (!res.data) {
        setFailed(true);
        return;
      }
      await login(res.data.user, res.data.accessToken);
      router.replace(nextTarget);
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps -- run once on arrival
  }, []);

  return (
    <main className="flex min-h-[60vh] items-center justify-center px-4 text-center text-sm text-[#243b5b]">
      {failed ? (
        <p>
          That sign-in link expired.{' '}
          <Link href={`/login?next=${encodeURIComponent(nextTarget)}`} className="font-bold text-[#0e7bf4] underline">
            Sign in
          </Link>{' '}
          with the same ApplyFields account.
        </p>
      ) : (
        <p>Signing you in with your ApplyFields account…</p>
      )}
    </main>
  );
}

export default function SsoPage() {
  return (
    <Suspense fallback={<div className="p-12 text-center text-sm text-slate-500">Signing you in…</div>}>
      <SsoInner />
    </Suspense>
  );
}
