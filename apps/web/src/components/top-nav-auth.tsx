'use client';

import { useEffect, useState, useCallback } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { buttonClass } from '@applyfields/ui';
import { LogIn, LogOut, UserPlus } from 'lucide-react';
import { PixelAvatar } from '@/components/pixel-avatars';
import { apiGetWithStatus, apiPost } from '@/lib/api';
import type { MeResponse, UserSummary } from '@applyfields/types';
import { flashAppToast } from '@/components/toast-notification-provider';
import { extractNameParts } from '@/lib/name-utils';

export function TopNavAuth() {
  const router = useRouter();
  const [hasChecked, setHasChecked] = useState(false);
  const [user, setUser] = useState<UserSummary | null>(null);
  const [avatarId, setAvatarId] = useState<string>('pixel-scholar');
  const [displayName, setDisplayName] = useState<string>('');

  const syncAuth = useCallback(async () => {
    if (typeof window === 'undefined') return;

    const storedToken = localStorage.getItem('accessToken');
    const storedUserRaw = localStorage.getItem('currentUser');

    // If both token and user are absent, the user is signed out — don't query /me
    if (!storedToken && !storedUserRaw) {
      setUser(null);
      setDisplayName('');
      return;
    }

    if (storedUserRaw) {
      try {
        const parsed = JSON.parse(storedUserRaw) as UserSummary & { full_name?: string; last_name?: string };
        setUser(parsed);
        const nameFallback = parsed.last_name?.trim() || parsed.full_name?.trim() || 'Account';
        setDisplayName(nameFallback);
      } catch {
        // parse failure fallback
      }
    }

    // Verify and sync profile avatar with backend using httpOnly cookie
    const { data: me, status: meStatus } = await apiGetWithStatus<MeResponse>('/me');
    if (me && me.user) {
      setUser(me.user);
      const cachedName = me.profile?.full_name?.trim();
      localStorage.setItem(
        'currentUser',
        JSON.stringify({ ...me.user, ...(cachedName ? { full_name: cachedName } : {}) }),
      );
      if (me.profile?.avatar_url) {
        setAvatarId(me.profile.avatar_url);
      }
      const { greetingName, lastName, fullName } = extractNameParts(me.profile);
      const resolved = greetingName || lastName || fullName;
      if (resolved) {
        setDisplayName(resolved);
      } else {
        setDisplayName('Account');
      }
    } else if (meStatus === 401) {
      // Only a real 401 signs the navbar out: a slow/cold API (timeout, 5xx) must not drop a valid session
      setUser(null);
      setAvatarId('pixel-scholar');
      setDisplayName('');
      if (typeof window !== 'undefined') {
        localStorage.removeItem('currentUser');
        localStorage.removeItem('accessToken');
      }
    }
  }, []);

  useEffect(() => {
    let mounted = true;

    async function init() {
      await syncAuth();
      if (mounted) {
        setHasChecked(true);
      }
    }

    init();

    function handleAuthEvent() {
      syncAuth();
    }

    window.addEventListener('auth-changed', handleAuthEvent);
    window.addEventListener('storage', handleAuthEvent);

    return () => {
      mounted = false;
      window.removeEventListener('auth-changed', handleAuthEvent);
      window.removeEventListener('storage', handleAuthEvent);
    };
  }, [syncAuth]);

  async function handleLogout() {
    setUser(null);
    setDisplayName('');

    if (typeof window !== 'undefined') {
      localStorage.removeItem('currentUser');
      localStorage.removeItem('accessToken');
      document.cookie = 'accessToken=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT; max-age=0;';
      document.cookie = 'refresh_token=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT; max-age=0;';
    }

    try {
      await apiPost('/auth/logout');
    } catch {
      // Ignore network failures on logout
    }

    if (typeof window !== 'undefined') {
      window.dispatchEvent(new Event('auth-changed'));
    }

    flashAppToast('Logged out successfully.');
    router.push('/account');
  }

  // Before client mount and initial check, render default buttons to avoid hydration mismatch
  if (!hasChecked) {
    return (
      <div className="flex items-center gap-2">
        <Link href="/login" className={buttonClass({ variant: 'secondary', className: 'hidden sm:inline-flex' })}>
          <LogIn aria-hidden="true" /> Log in
        </Link>
        <Link href="/register" className={buttonClass()}>
          <UserPlus aria-hidden="true" /> Register
        </Link>
      </div>
    );
  }

  // When logged in as a citizen
  if (user) {
    return (
      <div className="flex items-center gap-2">
        {/* Tactile Citizen Profile pill */}
        <Link
          href="/profile"
          title="Go to Citizen Profile"
          className="flex items-center gap-2 rounded-full border border-line bg-cream px-2 py-1 pr-3 shadow-xs hover:border-sea/60 hover:bg-tea/30 active:translate-y-0.5 transition-all group"
        >
          <div className="size-7 rounded-full bg-tea/40 border border-line overflow-hidden flex items-center justify-center shrink-0">
            <PixelAvatar avatarId={avatarId} size={24} />
          </div>
          <div className="flex items-center text-left">
            <span className="text-xs font-black text-teal max-w-[130px] sm:max-w-[170px] truncate leading-tight group-hover:text-sea transition-colors">
              {displayName || 'Citizen Profile'}
            </span>
          </div>
        </Link>

        {/* Tactile Log Out button */}
        <button
          type="button"
          onClick={handleLogout}
          title="Log out of your account"
          className="h-9 px-3 rounded-xl border border-line bg-cream text-teal/80 hover:text-teal hover:bg-tea/30 text-xs font-bold active:translate-y-0.5 transition-all flex items-center gap-1.5 shadow-xs"
        >
          <LogOut className="size-3.5 text-sea" />
          <span className="hidden sm:inline">Log out</span>
        </button>
      </div>
    );
  }

  // Not logged in
  return (
    <div className="flex items-center gap-2">
      <Link href="/login" className={buttonClass({ variant: 'secondary', className: 'hidden sm:inline-flex' })}>
        <LogIn aria-hidden="true" /> Log in
      </Link>
      <Link href="/register" className={buttonClass()}>
        <UserPlus aria-hidden="true" /> Register
      </Link>
    </div>
  );
}
