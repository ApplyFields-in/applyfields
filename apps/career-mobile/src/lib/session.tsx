/**
 * Who is signed in. Optional everywhere: a student can take the quiz, read careers and ask questions
 * signed out; signing in only keeps roadmaps and ticked steps on their account.
 * Same password flow as the citizen app (apps/mobile/src/lib/auth.tsx): verified accounts are signed
 * in at once, an account that never confirmed its email/phone gets a one-time code first.
 */
import type { AuthResponse, MeResponse } from '@applyfields/types';
import { createContext, use, useCallback, useEffect, useMemo, useState } from 'react';

import { api, hasStoredSession, onSessionExpired, saveSession, setToken, unreachable } from './api';

type Tokens = AuthResponse & { accessToken?: string; refreshToken?: string };

interface SessionValue {
  me: MeResponse | null;
  loading: boolean;
  signedIn: boolean;
  startLogin: (identifier: string, password: string) => Promise<{ error: string | null; sentTo?: string }>;
  finishLogin: (identifier: string, password: string, code: string) => Promise<string | null>;
  logout: () => Promise<void>;
}

const RETRY_SECONDS = [5, 15, 30];

const SessionContext = createContext<SessionValue | null>(null);

/** Emails are lower-cased; phone numbers go as typed. */
const loginId = (id: string) => (id.trim().includes('@') ? id.trim().toLowerCase() : id.trim());

export function SessionProvider({ children }: { children: React.ReactNode }) {
  const [me, setMe] = useState<MeResponse | null>(null);
  const [loading, setLoading] = useState(true);

  const loadMe = useCallback(async (attempt: number): Promise<void> => {
    // Nothing saved → signed out at once; don't wait for the API to wake up.
    if (!(await hasStoredSession())) {
      setMe(null);
      setLoading(false);
      return;
    }
    const res = await api.get<MeResponse>('/me');
    // The server can take longer than one request to wake up, and the phone may be offline. The saved
    // session is still good then, so keep whoever is signed in and ask again in the background.
    if (unreachable(res.status)) {
      setLoading(false);
      if (attempt < RETRY_SECONDS.length) setTimeout(() => void loadMe(attempt + 1), RETRY_SECONDS[attempt] * 1000);
      return;
    }
    setMe(res.data);
    setLoading(false);
  }, []);
  const reload = useCallback(() => loadMe(0), [loadMe]);

  useEffect(() => {
    void reload();
  }, [reload]);

  // A session that died mid-use (refresh token rejected) signs the app out, not just api.ts.
  useEffect(() => onSessionExpired(() => setMe(null)), []);

  const startLogin = useCallback<SessionValue['startLogin']>(
    async (identifier, password) => {
      const res = await api.post<Tokens | { verificationRequired: true; sentTo: string }>('/auth/login', {
        identifier: loginId(identifier),
        password,
        rememberMe: true,
      });
      if (res.error || !res.data) return { error: res.error ?? 'Could not sign you in' };
      if ('verificationRequired' in res.data) return { error: null, sentTo: res.data.sentTo };
      await saveSession(res.data);
      await reload();
      return { error: null };
    },
    [reload],
  );

  const finishLogin = useCallback<SessionValue['finishLogin']>(
    async (identifier, password, code) => {
      const res = await api.post<Tokens>('/auth/login/verify', {
        identifier: loginId(identifier),
        password,
        code: code.trim(),
        rememberMe: true,
      });
      if (res.error || !res.data) return res.error ?? 'Could not sign you in';
      await saveSession(res.data);
      await reload();
      return null;
    },
    [reload],
  );

  const logout = useCallback(async () => {
    await api.post('/auth/logout');
    await setToken(null);
    setMe(null);
  }, []);

  const value = useMemo(
    () => ({ me, loading, signedIn: !!me, startLogin, finishLogin, logout }),
    [me, loading, startLogin, finishLogin, logout],
  );
  return <SessionContext value={value}>{children}</SessionContext>;
}

export function useSession(): SessionValue {
  const v = use(SessionContext);
  if (!v) throw new Error('useSession outside SessionProvider');
  return v;
}
