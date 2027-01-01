'use client';

import React, { useEffect, useState, useCallback, useRef } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname, useRouter } from 'next/navigation';
import {
  Home,
  LogOut,
  Send,
  Search,
  Bookmark,
  FolderOpen,
  User,
  Settings,
  ChevronDown,
  CircleHelp,
  MessageSquare,
  Building2,
  Printer,
  FilePenLine,
} from 'lucide-react';
import { apiGetWithStatus, apiPost } from '@/lib/api';
import type { MeResponse, UserSummary } from '@applyfields/types';
import { useLanguage } from '@/lib/i18n/language-context';
import { RESUME_MAKER_URL, SERVICE_PORTAL_URL, goToResumeMaker, goToServicePortal } from '@/lib/urls';
import { flashAppToast } from '@/components/toast-notification-provider';
import { extractNameParts } from '@/lib/name-utils';
import { BellIcon, GLIDE_PILL_CLASS, useGlide } from '@applyfields/ui';
import { moduleOfPath, siteHref } from '@/lib/sites';
import { signOutEverywhere, useInternalPathname, useSite } from '@/lib/site-context';

export function FloatingCapsuleNavbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { t } = useLanguage();

  const [user, setUser] = useState<UserSummary | null>(null);
  const [displayName, setDisplayName] = useState<string>('Account');
  const [initials, setInitials] = useState<string>('');
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [searchVal, setSearchVal] = useState('');
  const menuRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  // apply.applyfields.com: this navbar belongs to that site (lib/sites.ts). Career is its own portal (CAREER_PORTAL_URL).
  const site = useSite();
  const onModuleSite = site === 'apply';
  const internal = useInternalPathname();
  const isApply = site === 'apply' || (!onModuleSite && moduleOfPath(internal) === 'apply');
  const isHome = !onModuleSite && pathname === '/';
  const isCommunity = pathname.startsWith('/community');
  const isDocuments = pathname.startsWith('/documents');
  const isFaq = pathname === '/faq';
  // Home / Community / Documents / FAQs: one white pill glides to the current (or just-tapped) link.
  const { pill: glidePill, lit: glideLit, press: glidePress } = useGlide(isHome ? '/' : isCommunity ? '/community' : isDocuments ? '/documents' : isFaq ? '/faq' : null, pathname);

  const syncAuth = useCallback(async () => {
    if (typeof window === 'undefined') return;

    const storedToken = localStorage.getItem('accessToken');
    const storedUserRaw = localStorage.getItem('currentUser');

    // If both token and user are absent, the user is signed out -- don't query /me
    if (!storedToken && !storedUserRaw) {
      setUser(null);
      setDisplayName('');
      setInitials('');
      return;
    }

    if (storedUserRaw) {
      try {
        const parsed = JSON.parse(storedUserRaw) as UserSummary & { full_name?: string; last_name?: string };
        setUser(parsed);
        const name = parsed.last_name?.trim() || parsed.full_name?.trim() || 'Account';
        setDisplayName(name);
        const parts = name.trim().split(' ');
        setInitials(name === 'Account' ? '' : parts.length > 1 ? `${parts[0][0]}${parts[1][0]}`.toUpperCase() : name.slice(0, 2).toUpperCase());
      } catch {
        // fallback
      }
    }

    // Also sync from backend /me
    const { data: me, status: meStatus } = await apiGetWithStatus<MeResponse>('/me');
    if (me && me.user) {
      const cachedName = me.profile?.full_name?.trim();
      const storedSummary = {
        ...me.user,
        ...(cachedName ? { full_name: cachedName } : {}),
      };
      setUser(me.user);
      localStorage.setItem('currentUser', JSON.stringify(storedSummary));
      const { greetingName, lastName, fullName } = extractNameParts(me.profile);
      const name = greetingName || lastName || fullName || 'Account';
      setDisplayName(name);
      const parts = name.trim().split(' ');
      setInitials(name === 'Account' ? '' : parts.length > 1 ? `${parts[0][0]}${parts[1][0]}`.toUpperCase() : name.slice(0, 2).toUpperCase());
    } else if (meStatus === 401) {
      // Only a real 401 signs the navbar out: a slow/cold API (timeout, 5xx) must not drop a valid session
      // Session expired or unauthenticated -- clear ghost user from navbar and storage
      setUser(null);
      setDisplayName('');
      setInitials('');
      localStorage.removeItem('currentUser');
      localStorage.removeItem('accessToken');
      window.dispatchEvent(new Event('auth-changed')); // next sync returns early: nothing stored
    }
  }, []);

  useEffect(() => {
    queueMicrotask(() => {
      void syncAuth();
    });

    function handleAuthEvent() {
      syncAuth();
    }
    window.addEventListener('auth-changed', handleAuthEvent);
    window.addEventListener('storage', handleAuthEvent);

    function handleClickOutside(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setDropdownOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);

    function handleKeyDown(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        const input = searchInputRef.current;
        if (input && input.offsetParent !== null) {
          input.focus();
          input.select();
        } else {
          router.push('/search');
        }
      }
    }
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.removeEventListener('auth-changed', handleAuthEvent);
      window.removeEventListener('storage', handleAuthEvent);
      window.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [syncAuth, router]);

  async function handleLogout() {
    setUser(null);
    setDisplayName('');
    setInitials('');
    setDropdownOpen(false);

    if (typeof window !== 'undefined') {
      localStorage.removeItem('currentUser');
      localStorage.removeItem('accessToken');
      document.cookie = 'accessToken=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT; max-age=0;';
      document.cookie = 'refresh_token=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT; max-age=0;';
    }

    try {
      await apiPost('/auth/logout');
    } catch {
      // Ignore network errors during logout
    }

    if (typeof window !== 'undefined') {
      window.dispatchEvent(new Event('auth-changed'));
    }

    flashAppToast('Logged out successfully.');
    if (site) signOutEverywhere(site, '/');
    else router.push('/');
  }

  function handleSearchSubmit(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = searchVal.trim();
    router.push(trimmed ? `/search?q=${encodeURIComponent(trimmed)}` : '/search');
  }

  return (
    <header className="sticky top-2 sm:top-5 z-50 mx-auto w-full max-w-[1600px] px-2 sm:px-6 mb-4 sm:mb-8">
      {/* xl+: 1fr / auto / 1fr grid keeps the mode switcher dead centre with equal space on both sides */}
      <div className="flex items-center justify-between gap-1.5 sm:gap-3.5 lg:gap-4 w-full xl:grid xl:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)]">
        {/* Left: Brand + Home, Community, Resources */}
        <div className="flex h-12 sm:h-14 shrink-0 items-center gap-2 sm:gap-3 rounded-full border border-white bg-[#F0F4F8] px-2 sm:px-4 xl:justify-self-start shadow-[10px_14px_32px_-10px_rgba(8,32,70,0.20),-8px_-8px_24px_rgba(255,255,255,0.95)]">
          <Link href="/" className="flex items-center gap-2 group shrink-0" aria-label={onModuleSite ? 'ApplyFields Apply home' : 'ApplyFields Home'}>
            {/* ApplyFields Logo */}
            <Image
              src="/logo-mark.png"
              alt="ApplyFields Logo"
              width={40}
              height={40}
              unoptimized
              className="size-7.5 sm:size-9 shrink-0 object-contain transition-transform group-hover:scale-105"
            />
            <span className="hidden sm:inline whitespace-nowrap text-lg font-black tracking-tight text-[#082046]">
              Apply<span className="text-[#0e7bf4]">Fields</span>
              {onModuleSite && (
                <span className="ml-2 border-l border-[#d3ddeb] pl-2 font-extrabold text-[#0e7bf4]">
                  Apply
                </span>
              )}
            </span>
          </Link>

          {/* Primary Navigation: Home, Community, Resources (icons only until 2xl so the side capsules stay balanced) */}
          <nav className="relative hidden xl:flex items-center gap-1 pl-3 border-l border-[#d3ddeb] text-[13px] font-bold text-[#435775]">
            <span ref={glidePill} aria-hidden="true" className={`${GLIDE_PILL_CLASS} h-full rounded-full bg-white/80 shadow-xs`} />
            {onModuleSite ? (
              <a
                href={siteHref(site, '/')}
                title="ApplyFields main website"
                className="flex h-9 items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 transition-colors hover:bg-white hover:text-[#082046]"
              >
                <Home className="size-4.5" />
                <span className="hidden 2xl:inline">Main website</span>
              </a>
            ) : (
            <>
            <Link
              data-glide="/"
              href="/"
              onClick={() => glidePress('/')}
              aria-current={isHome ? 'page' : undefined}
              title={t('nav_home', 'Home')}
              className={`relative flex h-9 items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 transition-colors ${
                glideLit === '/' ? 'text-[#0e7bf4] font-black' : 'hover:bg-white hover:text-[#082046]'
              }`}
            >
              <Home className="size-4.5" />
              <span className="hidden 2xl:inline">{t('nav_home', 'Home')}</span>
            </Link>
            <Link
              data-glide="/community"
              href="/community"
              onClick={() => glidePress('/community')}
              aria-current={isCommunity ? 'page' : undefined}
              title={t('nav_community', 'Community')}
              className={`relative flex h-9 items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 transition-colors ${
                glideLit === '/community' ? 'text-[#0e7bf4] font-black' : 'hover:bg-white hover:text-[#082046]'
              }`}
            >
              <MessageSquare className="size-4.5" />
              <span className="hidden 2xl:inline">{t('nav_community', 'Community')}</span>
            </Link>
            <Link
              data-glide="/documents"
              href="/documents"
              onClick={() => glidePress('/documents')}
              aria-current={isDocuments ? 'page' : undefined}
              title={t('nav_documents', 'Documents')}
              className={`relative flex h-9 items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 transition-colors ${
                glideLit === '/documents' ? 'text-[#0e7bf4] font-black' : 'hover:bg-white hover:text-[#082046]'
              }`}
            >
              <FolderOpen className="size-4.5" />
              <span className="hidden 2xl:inline">{t('nav_documents', 'Documents')}</span>
            </Link>
            </>
            )}
            <Link
              data-glide="/faq"
              href="/faq"
              onClick={() => glidePress('/faq')}
              aria-current={isFaq ? 'page' : undefined}
              title={t('nav_faq', 'FAQs')}
              className={`relative flex h-9 items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 transition-colors ${
                glideLit === '/faq' ? 'text-[#0e7bf4] font-black' : 'hover:bg-white hover:text-[#082046]'
              }`}
            >
              <CircleHelp className="size-4.5" />
              <span className="hidden 2xl:inline">{t('nav_faq', 'FAQs')}</span>
            </Link>
          </nav>
        </div>

        {/* Center: Apply / Services Mode Switcher Capsule (phones too, with labels) */}
        <div className="flex sm:hidden md:flex h-12 sm:h-14 shrink-0 items-center rounded-full border border-white bg-[#F0F4F8] px-1.5 shadow-[10px_14px_32px_-10px_rgba(8,32,70,0.20),-8px_-8px_24px_rgba(255,255,255,0.95)]">
          <div className="flex items-center gap-1 rounded-full bg-[#edf2f8] p-1 shadow-[inset_2px_2px_5px_#d8e0eb,inset_-2px_-2px_5px_#ffffff]">
            <Link
              href={siteHref(site, '/apply')}
              data-tour="apply"
              className={`flex items-center gap-1.5 whitespace-nowrap rounded-full px-3 max-sm:px-2 py-2 lg:px-4 text-[14px] font-extrabold transition-all ${
                isApply
                  ? 'bg-[#F0F4F8] text-[#0e7bf4] shadow-[2px_2px_6px_#d8e0eb,-2px_-2px_6px_#ffffff]'
                  : 'text-[#082046] hover:text-[#0e7bf4]'
              }`}
            >
              <Send className="size-4 sm:size-4.5 text-[#0e7bf4]" />
              <span className="hidden max-sm:inline lg:inline">{t('nav_apply', 'Apply')}</span>
            </Link>
            <a
              href={SERVICE_PORTAL_URL}
              onClick={(e) => void goToServicePortal(e)}
              data-tour="services"
              className="flex items-center gap-1.5 whitespace-nowrap rounded-full px-3 max-sm:px-2 py-2 lg:px-4 text-[14px] font-extrabold transition-all text-[#082046] hover:text-[#0e7bf4] relative group"
              title="Citizen Services: MeeSeva, CSC, PAN, Aadhaar & Xerox"
            >
              <Printer className="size-4 sm:size-4.5 text-[#0e7bf4]" />
              <span className="hidden max-sm:flex lg:flex items-center gap-1.5">
                <span>{t('nav_services', 'Services')}</span>
              </span>
            </a>
          </div>
        </div>

        {/* Right: Search + Notifications + Saved + Settings + User Avatar / Sign In */}
        <div className="flex h-12 sm:h-14 min-w-0 max-w-full items-center justify-end gap-0 sm:gap-2 rounded-full border border-white bg-[#F0F4F8] px-1 sm:px-3.5 xl:justify-self-end shadow-[10px_14px_32px_-10px_rgba(8,32,70,0.20),-8px_-8px_24px_rgba(255,255,255,0.95)]">
          {/* Inline search bar inside the navbar (navigates within page to /search, no popup overlay) */}
          <form
            onSubmit={handleSearchSubmit}
            data-tour="search"
            className="max-sm:hidden flex h-9 sm:h-10 min-h-[44px] w-auto max-w-[140px] sm:max-w-none sm:w-64 min-w-[44px] shrink items-center overflow-hidden rounded-full border border-[#cad7e7] bg-[#edf3f9] px-2.5 sm:px-[11px] shadow-[inset_2px_2px_4px_#d4dfec,inset_-2px_-2px_4px_#ffffff] transition-colors focus-within:bg-white focus-within:ring-2 focus-within:ring-[#0e7bf4]"
          >
            <button
              type="submit"
              aria-label="Search ApplyFields"
              title="Search ApplyFields"
              className="shrink-0 text-[#0e7bf4] hover:text-[#082046] focus:outline-none"
            >
              <Search className="size-4" />
            </button>
            <input
              ref={searchInputRef}
              type="search"
              value={searchVal}
              onChange={(e) => setSearchVal(e.target.value)}
              placeholder={t('nav_explore', 'Explore')}
              aria-label={t('nav_explore', 'Search opportunities, exams, colleges...')}
              className="ml-1.5 sm:ml-2 min-w-0 flex-1 bg-transparent text-xs sm:text-[13px] font-medium text-[#082046] placeholder:text-[#486284] outline-none"
            />
            <kbd className="ml-1.5 hidden shrink-0 items-center rounded-md border border-[#c4d2e3] bg-white px-1.5 py-0.5 text-[10px] font-mono font-bold text-[#486284] shadow-2xs 2xl:inline-flex">
              Ctrl+K
            </kbd>
          </form>

          {/* Notifications */}
          <Link
            href="/notifications"
            data-tour="notifications"
            className="relative min-h-[44px] min-w-[34px] sm:min-w-[44px] flex items-center justify-center rounded-full text-[#082046] transition-colors hover:bg-white hover:text-[#0e7bf4] focus-visible:ring-2 focus-visible:ring-[#0e7bf4] focus-visible:outline-none"
            title={t('nav_notifications', 'Notifications')}
            aria-label="Notifications"
          >
            <BellIcon />
            <span className="absolute top-2.5 right-1.5 sm:right-2.5 size-2 bg-[#0e7bf4] rounded-full" />
          </Link>

          {/* FAQs: below xl the left capsule has no links, so it sits here */}
          <Link
            href="/faq"
            className="flex max-[359px]:hidden xl:hidden min-h-[44px] min-w-[34px] sm:min-w-[44px] shrink-0 items-center justify-center rounded-full text-[#082046] transition-colors hover:bg-white hover:text-[#0e7bf4] focus-visible:ring-2 focus-visible:ring-[#0e7bf4] focus-visible:outline-none"
            title={t('nav_faq', 'FAQs')}
            aria-label={t('nav_faq', 'FAQs')}
          >
            <CircleHelp className="size-4.5 sm:size-5" />
          </Link>

          {/* Bookmarks / Saved */}
          <Link
            href="/saved"
            className="hidden lg:flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-full text-[#082046] transition-colors hover:bg-white hover:text-[#0e7bf4] focus-visible:ring-2 focus-visible:ring-[#0e7bf4] focus-visible:outline-none"
            title={t('nav_saved', 'Saved Opportunities')}
            aria-label="Saved Opportunities"
          >
            <Bookmark className="size-4.5 sm:size-5" />
          </Link>

          {/* Settings & Preferences: signed-in only; on phones it's on the Profile page */}
          {user && (
          <Link
            href="/settings"
            className="max-sm:hidden min-h-[44px] min-w-[44px] flex items-center justify-center rounded-full text-[#082046] transition-colors hover:bg-white hover:text-[#0e7bf4] focus-visible:ring-2 focus-visible:ring-[#0e7bf4] focus-visible:outline-none"
            title={t('nav_settings', 'Settings & Preferences')}
            aria-label="Settings & Preferences"
          >
            <Settings className="size-4.5 sm:size-5" />
          </Link>
          )}

          {/* User Profile Pill & Dropdown / Sign in & Register */}
          {user ? (
            <div className="relative max-sm:hidden" ref={menuRef}>
              <button
                type="button"
                aria-label={`Account menu for ${displayName}`}
                data-tour="profile"
                onClick={() => setDropdownOpen(!dropdownOpen)}
                className="flex items-center min-h-[44px] gap-1 sm:gap-2 rounded-full pl-1 sm:pl-1.5 pr-1.5 sm:pr-2.5 py-1 transition-colors hover:bg-white focus-visible:ring-2 focus-visible:ring-[#0e7bf4] focus-visible:outline-none"
              >
                <div className="flex size-8 sm:size-8.5 items-center justify-center rounded-full bg-[#0e7bf4] text-xs font-extrabold text-white shadow-xs">
                  {initials || <User className="size-4" aria-hidden="true" />}
                </div>
                <span className="hidden sm:inline max-w-[80px] lg:max-w-[110px] xl:max-w-[140px] truncate text-xs sm:text-sm font-bold text-[#082046]">
                  {displayName}
                </span>
                <ChevronDown className="size-3 text-[#435775]" />
              </button>

              {dropdownOpen && (
                <div className="absolute right-0 z-50 mt-2.5 w-60 rounded-2xl border border-[#d3ddeb] bg-white py-2 text-sm shadow-xl animate-in fade-in slide-in-from-top-1">
                  <div className="border-b border-[#e3eaf3] px-4 py-2.5">
                    <p className="truncate font-bold text-[#082046]">{displayName}</p>
                    <p className="truncate text-xs text-[#536780]">{user.email}</p>
                  </div>
                  <Link href="/profile" onClick={() => setDropdownOpen(false)} className="flex items-center gap-2.5 px-4 py-2.5 text-[#334a69] hover:bg-[#f4f7fb]">
                    <User className="size-4 text-[#536780]" /> {t('nav_profile', 'My Profile')}
                  </Link>
                  <a
                    href={RESUME_MAKER_URL}
                    onClick={(e) => {
                      setDropdownOpen(false);
                      void goToResumeMaker(e);
                    }}
                    className="flex items-center gap-2.5 px-4 py-2.5 text-[#334a69] hover:bg-[#f4f7fb]"
                  >
                    <FilePenLine className="size-4 text-[#0e7bf4]" /> Resume Maker
                  </a>
                  <Link href="/community" onClick={() => setDropdownOpen(false)} className="flex items-center gap-2.5 px-4 py-2.5 text-[#334a69] hover:bg-[#f4f7fb]">
                    <MessageSquare className="size-4 text-[#536780]" /> {t('nav_community', 'Community Discussions')}
                  </Link>
                  <Link href="/applications" onClick={() => setDropdownOpen(false)} className="flex items-center gap-2.5 px-4 py-2.5 text-[#334a69] hover:bg-[#f4f7fb]">
                    <Send className="size-4 text-[#536780]" /> {t('nav_applications', 'My Applications')}
                  </Link>
                  <Link href="/saved" onClick={() => setDropdownOpen(false)} className="flex items-center gap-2.5 px-4 py-2.5 text-[#334a69] hover:bg-[#f4f7fb]">
                    <Bookmark className="size-4 text-[#536780]" /> {t('nav_saved_items', 'Saved Items')}
                  </Link>
                  <Link href="/settings" onClick={() => setDropdownOpen(false)} className="flex items-center gap-2.5 px-4 py-2.5 text-[#334a69] hover:bg-[#f4f7fb]">
                    <Settings className="size-4 text-[#0e7bf4]" /> {t('nav_settings', 'Settings & Preferences')}
                  </Link>
                  <Link href="/account" onClick={() => setDropdownOpen(false)} className="flex items-center gap-2.5 px-4 py-2.5 text-[#334a69] hover:bg-[#f4f7fb]">
                    <Building2 className="size-4 text-[#536780]" /> {t('nav_account_plans', 'Account & Plans')}
                  </Link>
                  <div className="my-1 border-t border-[#e3eaf3]" />
                  <button onClick={handleLogout} className="flex w-full items-center gap-2.5 px-4 py-2.5 text-left text-[#be123c] hover:bg-[#fff1f2] font-semibold">
                    <LogOut className="size-4" /> {t('nav_sign_out', 'Sign out')}
                  </button>
                </div>
              )}
            </div>
          ) : (
            <Link
              href="/login"
              className="max-sm:hidden flex items-center min-h-[44px] gap-1.5 rounded-full bg-[#0e7bf4] px-4 py-2 sm:px-5 sm:py-2.5 text-xs sm:text-sm font-extrabold text-white shadow-clay-btn-azure transition hover:bg-[#0c6fdc] focus-visible:ring-2 focus-visible:ring-[#0e7bf4] focus-visible:outline-none active:scale-95 whitespace-nowrap"
            >
              <User className="size-4" />
              <span>{t('nav_sign_in', 'Sign in')}</span>
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
