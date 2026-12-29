'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { apiPost } from '@/lib/api';
import { useAuth, type CitizenUser } from '@/lib/auth-context';
import { useLanguage } from '@/lib/i18n';

/**
 * Landing page for "Services" links on applyfields.com: trades the one-time code in the URL
 * fragment for a session on this site (same account), then opens the portal.
 */
export default function SsoPage() {
  const router = useRouter();
  const { login } = useAuth();
  const { tr } = useLanguage();
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const code = new URLSearchParams(window.location.hash.slice(1)).get('code');
    history.replaceState(null, '', '/sso'); // drop the code from the address bar and history
    if (!code) return router.replace('/');
    void apiPost<{ user: CitizenUser; accessToken: string }>('/auth/handoff/exchange', { code }).then((res) => {
      if (!res.data) return setFailed(true);
      login(res.data.user, res.data.accessToken);
      router.replace('/');
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps -- run once on arrival
  }, []);

  return (
    <main className="flex min-h-[60vh] items-center justify-center px-4 text-center text-sm text-zinc-700">
      {failed ? (
        <p>
          {tr('That sign-in link expired.', 'ఆ లింక్ గడువు ముగిసింది. అదే ApplyFields ఖాతాతో')}{' '}
          <Link href="/login" className="font-bold text-zinc-900 underline">
            {tr('Sign in', 'సైన్ ఇన్ చేయండి')}
          </Link>{' '}
          {tr('with the same ApplyFields account.', '')}
        </p>
      ) : (
        <p>{tr('Signing you in with your ApplyFields account…', 'మీ ApplyFields ఖాతాతో సైన్ ఇన్ అవుతోంది…')}</p>
      )}
    </main>
  );
}
