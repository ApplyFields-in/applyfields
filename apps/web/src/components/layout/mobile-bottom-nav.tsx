'use client';

import Link from 'next/link';
import { useInternalPathname, useSite } from '@/lib/site-context';
import { siteHref } from '@/lib/sites';
import { useEffect, useState, type ComponentType } from 'react';
import { Bookmark, Home, LogIn, Printer, Search, User } from 'lucide-react';
import { useLanguage } from '@/lib/i18n/language-context';
import { SERVICE_PORTAL_URL, goToServicePortal } from '@/lib/urls';
import { GLIDE_PILL_CLASS, useGlide } from '@applyfields/ui';

/** Phones: Home · Search · Saved · Services portal · Sign in (Profile once signed in). Apply/Services also sit in the top capsule. */
export function MobileBottomNav() {
  const site = useSite();
  // Internal path: on apply. the visible "/" is that site's home, not the main Home.
  const pathname = useInternalPathname();
  const { t } = useLanguage();
  const signedIn = useSignedIn();

  const itemClass = (active: boolean) =>
    `flex flex-1 flex-col items-center justify-center py-1.5 transition-colors relative ${
      active ? 'text-[#082046] font-bold' : 'text-[#536780] hover:text-[#082046]'
    }`;

  const inner = (Icon: ComponentType<{ className?: string }>, label: string, active: boolean) => (
    <>
      <Icon className={`size-5 transition-transform ${active ? 'scale-110 text-[#082046]' : ''}`} />
      <span className="mt-1 text-[10px] tracking-tight">{label}</span>
    </>
  );

  const isHome = pathname === '/';
  const isSaved = pathname.startsWith('/saved');
  const isSearch = pathname.startsWith('/search');
  const isAccount = ['/profile', '/settings', '/account', '/login'].some((p) => pathname.startsWith(p));
  // The top bar glides to the current (or just-tapped) tab.
  const { pill: glidePill, lit: glideLit, press: glidePress } = useGlide(isHome ? 'home' : isSearch ? 'search' : isSaved ? 'saved' : isAccount ? 'account' : null, pathname);
  const tab = (key: string) => ({ 'data-glide': key, onClick: () => glidePress(key) });

  return (
    <nav
      aria-label="Mobile bottom navigation"
      className="print:hidden fixed bottom-0 inset-x-0 z-40 sm:hidden border-t border-slate-200 bg-white/95 backdrop-blur-md shadow-[0_-4px_12px_rgba(8,32,70,0.06)]"
    >
      <div className="relative mx-auto flex h-16 max-w-md items-center justify-around px-2">
        <span ref={glidePill} aria-hidden="true" className={`${GLIDE_PILL_CLASS} flex justify-center`}>
          <span className="h-0.5 w-8 rounded-full bg-[#082046]" />
        </span>
        <Link {...tab('home')} href={siteHref(site, '/')} data-tour="home" className={itemClass(glideLit === 'home')} aria-current={isHome ? 'page' : undefined}>
          {inner(Home, t('nav_home', 'Home'), glideLit === 'home')}
        </Link>
        <Link {...tab('search')} href="/search" data-tour="search" className={itemClass(glideLit === 'search')} aria-current={isSearch ? 'page' : undefined}>
          {inner(Search, t('nav_search_short', 'Search'), glideLit === 'search')}
        </Link>
        <Link {...tab('saved')} href="/saved" data-tour="saved" className={itemClass(glideLit === 'saved')} aria-current={isSaved ? 'page' : undefined}>
          {inner(Bookmark, t('nav_saved', 'Saved'), glideLit === 'saved')}
        </Link>
        {/* Services portal, signed in via SSO. */}
        <a href={SERVICE_PORTAL_URL} onClick={(e) => void goToServicePortal(e)} className={itemClass(false)}>
          {inner(Printer, t('nav_services', 'Services'), false)}
        </a>
        {signedIn ? (
          <Link {...tab('account')} href="/profile" data-tour="profile" className={itemClass(glideLit === 'account')} aria-current={isAccount ? 'page' : undefined}>
            {inner(User, t('nav_profile_short', 'Profile'), glideLit === 'account')}
          </Link>
        ) : (
          <Link {...tab('account')} href="/login" data-tour="profile" className={itemClass(glideLit === 'account')}>
            {inner(LogIn, t('nav_sign_in', 'Sign in'), glideLit === 'account')}
          </Link>
        )}
      </div>
    </nav>
  );
}

/** Same signal the top navbar uses: a stored session, refreshed on 'auth-changed' and other tabs' changes. */
function useSignedIn(): boolean {
  const [signedIn, setSignedIn] = useState(false);
  useEffect(() => {
    const sync = () =>
      setSignedIn(Boolean(localStorage.getItem('accessToken') || localStorage.getItem('currentUser')));
    sync();
    window.addEventListener('auth-changed', sync);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener('auth-changed', sync);
      window.removeEventListener('storage', sync);
    };
  }, []);
  return signedIn;
}
