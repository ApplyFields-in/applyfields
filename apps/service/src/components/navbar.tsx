'use client';

import Image from 'next/image';
import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ShoppingBag, User, ArrowUpRight, LogOut, ChevronDown, CircleHelp, MapPin, FileCheck2 } from 'lucide-react';
import { useAuth } from '@/lib/auth-context';
import { MAIN_WEB_URL } from '@/lib/api';
import { useCart } from '@/lib/cart-context';
import { useLanguage, SUPPORTED_LOCALES } from '@/lib/i18n';
import { LocationPicker, LOCATION_DISMISSED_KEY } from './location-picker';

/* Plain sticky bar in the crimson palette: brand left, everything you act on right. */
const focusRing = 'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-azure';
const ghost = `h-9 items-center gap-1.5 whitespace-nowrap rounded-lg px-3 text-sm text-zinc-600 hover:bg-zinc-100 hover:text-crimson ${focusRing}`;
const menuItem = 'flex w-full items-center gap-2 rounded-md px-2.5 py-2 text-sm text-zinc-700 hover:bg-zinc-100 hover:text-crimson';

export function Navbar() {
  const { user, isLoggedIn, logout } = useAuth();
  const { totalQuantity, setIsCartOpen } = useCart();
  const { locale, setLocale, t, tr } = useLanguage();

  const [locationName, setLocationName] = useState('');
  const [showLocationModal, setShowLocationModal] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [showLangMenu, setShowLangMenu] = useState(false);

  const pathname = usePathname();

  // Remember the chosen place; on a first visit to the home page, ask where they are (once per visit).
  React.useEffect(() => {
    const saved = localStorage.getItem('applyfields_service_location');
    if (saved) queueMicrotask(() => setLocationName(saved));
    else if (pathname === '/' && !sessionStorage.getItem(LOCATION_DISMISSED_KEY)) queueMicrotask(() => setShowLocationModal(true));
  }, [pathname]);

  // The home page can change the location too (its own picker); keep this label in step.
  React.useEffect(() => {
    const onChange = (e: Event) => {
      const loc = (e as CustomEvent<{ location?: string }>).detail?.location;
      if (loc) setLocationName(loc);
    };
    window.addEventListener('applyfields:location-change', onChange);
    return () => window.removeEventListener('applyfields:location-change', onChange);
  }, []);

  const closeLocationPicker = React.useCallback(() => {
    sessionStorage.setItem(LOCATION_DISMISSED_KEY, '1');
    setShowLocationModal(false);
  }, []);

  const displayName = user?.full_name?.trim() || user?.phone?.trim() || user?.email?.trim() || 'Citizen';
  const avatarLetter = (user?.full_name?.trim() || user?.phone?.replace(/^\+/, '').trim() || user?.email?.trim() || 'C')
    .charAt(0)
    .toUpperCase();
  const contactSubtext = user?.phone || user?.email;

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-zinc-200 bg-page/95 backdrop-blur">
        <nav className="mx-auto flex max-w-6xl items-center justify-between gap-2 px-4 py-3 sm:px-8" aria-label="Main">
          <div className="flex items-center gap-6">
            <Link href="/" className={`flex shrink-0 items-center gap-2.5 rounded ${focusRing}`}>
              <Image src="/services-mark.png" alt="" width={28} height={28} className="size-7 object-contain" priority />
              <span className="text-[15px] font-semibold tracking-tight text-zinc-900">
                ApplyFields <span className="hidden font-normal text-zinc-500 sm:inline">Services</span>
              </span>
            </Link>
            <div className="hidden items-center gap-1 text-sm lg:flex">
              <a href={`${MAIN_WEB_URL}/apply`} className={`rounded px-2 py-1.5 text-zinc-600 hover:text-zinc-900 ${focusRing}`}>
                {tr('Apply', 'దరఖాస్తు')}
              </a>
              <Link href="/faq" aria-current={pathname === '/faq' ? 'page' : undefined} className={`rounded px-2 py-1.5 text-zinc-600 hover:text-zinc-900 aria-[current=page]:font-medium aria-[current=page]:text-zinc-900 ${focusRing}`}>
                {tr('FAQs', 'తరచూ అడిగే ప్రశ్నలు')}
              </Link>
            </div>
          </div>

          <div className="flex items-center gap-1">
            <button type="button" onClick={() => setShowLocationModal(true)} className={`${ghost} hidden sm:inline-flex`} title={locationName || tr('Set location', 'మీ ప్రాంతం ఎంచుకోండి')}>
              <MapPin className="size-4 shrink-0" />
              <span className="hidden max-w-[140px] truncate md:inline">{locationName || tr('Set location', 'మీ ప్రాంతం ఎంచుకోండి')}</span>
            </button>

            <Link href="/my-bookings" className={`${ghost} hidden sm:inline-flex`} title={t('myBookings')}>
              <FileCheck2 className="size-4 shrink-0" />
              <span className="hidden xl:inline">{t('myBookings')}</span>
            </Link>

            {/* Below lg the links on the left are hidden, so FAQs is an icon here */}
            <Link href="/faq" className={`${ghost} inline-flex px-1.5! lg:hidden`} title={tr('FAQs', 'తరచూ అడిగే ప్రశ్నలు')} aria-label={tr('FAQs', 'తరచూ అడిగే ప్రశ్నలు')}>
              <CircleHelp className="size-4 shrink-0" />
            </Link>

            <div className="relative">
              <button
                type="button"
                onClick={() => setShowLangMenu(!showLangMenu)}
                className={`${ghost} inline-flex max-sm:px-1.5!`}
                aria-expanded={showLangMenu}
                title={t('languageSelect')}
              >
                <span className="text-xs font-medium uppercase">{locale}</span>
                <ChevronDown className="size-3.5" />
              </button>
              {showLangMenu && (
                <div className="absolute right-0 top-11 z-50 w-44 rounded-xl border border-zinc-200 bg-white p-1.5 shadow-lg">
                  {SUPPORTED_LOCALES.map((loc) => (
                    <button
                      key={loc.code}
                      type="button"
                      onClick={() => {
                        setLocale(loc.code);
                        setShowLangMenu(false);
                      }}
                      className={`${menuItem} justify-between ${locale === loc.code ? 'bg-crimson text-white hover:bg-burgundy hover:text-white' : ''}`}
                    >
                      <span lang={loc.code}>{loc.nativeLabel}</span>
                      <span className="text-xs uppercase opacity-60">{loc.code}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={() => setIsCartOpen(true)}
              className={`ml-1 inline-flex h-9 items-center gap-2 whitespace-nowrap rounded-lg bg-crimson px-3 text-sm sm:px-3.5 font-medium text-white hover:bg-burgundy ${focusRing}`}
            >
              <ShoppingBag className="size-4" />
              <span className="hidden sm:inline">{t('cart')}</span>
              {totalQuantity > 0 && (
                <span className="rounded-full bg-white px-1.5 text-[11px] font-semibold tabular-nums text-crimson">
                  {totalQuantity}
                </span>
              )}
            </button>

            <div className="relative ml-1">
              {isLoggedIn ? (
                <>
                  <button
                    type="button"
                    onClick={() => setShowUserMenu(!showUserMenu)}
                    aria-label={`Account menu for ${displayName}`}
                    aria-expanded={showUserMenu}
                    title={displayName}
                    className={`flex size-9 items-center justify-center rounded-full border border-zinc-300 text-sm font-semibold text-zinc-900 hover:bg-zinc-50 ${focusRing}`}
                  >
                    {avatarLetter}
                  </button>
                  {showUserMenu && (
                    <div className="absolute right-0 top-11 z-50 w-56 rounded-xl border border-zinc-200 bg-white p-1.5 shadow-lg">
                      <div className="border-b border-zinc-100 px-2.5 pb-2 pt-1.5">
                        <p className="truncate text-sm font-medium text-zinc-900">{displayName}</p>
                        {contactSubtext && contactSubtext !== displayName && (
                          <p className="truncate text-xs text-zinc-500">{contactSubtext}</p>
                        )}
                      </div>
                      <Link href="/profile" onClick={() => setShowUserMenu(false)} className={`${menuItem} mt-1`}>
                        <User className="size-4" /> {tr('My profile', 'నా ప్రొఫైల్')}
                      </Link>
                      <Link href="/my-bookings" onClick={() => setShowUserMenu(false)} className={menuItem}>
                        <FileCheck2 className="size-4" /> {tr('My Bookings & slips', 'నా బుకింగ్‌లు, స్లిప్‌లు')}
                      </Link>
                      <a href={`${MAIN_WEB_URL}/profile`} target="_blank" rel="noreferrer" className={menuItem}>
                        <ArrowUpRight className="size-4" /> {tr('Full portal profile', 'పూర్తి ప్రొఫైల్')}
                      </a>
                      <button type="button" onClick={logout} className={`${menuItem} text-rose-600 hover:bg-rose-50 hover:text-rose-700`}>
                        <LogOut className="size-4" /> {t('signOut')}
                      </button>
                    </div>
                  )}
                </>
              ) : (
                <Link href="/login" className={`inline-flex h-9 items-center whitespace-nowrap rounded-lg px-2.5 text-sm font-medium text-zinc-900 hover:bg-zinc-100 ${focusRing}`}>
                  {t('signIn')}
                </Link>
              )}
            </div>
          </div>
        </nav>
      </header>

      {showLocationModal && <LocationPicker onClose={closeLocationPicker} onPicked={setLocationName} />}
    </>
  );
}
