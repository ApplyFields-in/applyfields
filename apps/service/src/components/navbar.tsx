'use client';

import Image from 'next/image';
import React, { useState } from 'react';
import Link from 'next/link';
import {
  ShoppingBag,
  User,
  ArrowUpRight,
  LogOut,
  ChevronDown,
  LocateFixed,
  Briefcase,
  Send,
  Printer,
  FileCheck2,
  Home,
  CheckCircle2,
  Languages,
} from 'lucide-react';
import { useAuth } from '@/lib/auth-context';
import { MAIN_WEB_URL } from '@/lib/api';
import { useCart } from '@/lib/cart-context';
import { useLanguage, SUPPORTED_LOCALES } from '@/lib/i18n';
import { usePathname } from 'next/navigation';
import { LocationPicker, LOCATION_DISMISSED_KEY } from './location-picker';

export function Navbar() {
  const { user, isLoggedIn, logout } = useAuth();
  const { totalQuantity, subtotal, setIsCartOpen } = useCart();
  const { locale, setLocale, t } = useLanguage();

  const [locationName, setLocationName] = useState('Enable Location');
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

  const closeLocationPicker = React.useCallback(() => {
    sessionStorage.setItem(LOCATION_DISMISSED_KEY, '1');
    setShowLocationModal(false);
  }, []);

  return (
    <>
      {/* ponytail: below 2xl the three capsules sit in a flex row (true centring needs ~1500px); 2xl+ uses a 1fr/auto/1fr grid so the mode switcher is dead centre */}
      <header className="sticky top-4 z-50 mx-auto w-full max-w-[1520px] px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-center gap-3 lg:flex lg:justify-between 2xl:grid 2xl:grid-cols-[1fr_auto_1fr]">
          {/* Left Capsule: Brand & Portal Identification */}
          <div className="flex items-center gap-3 justify-start rounded-[32px] lg:rounded-full lg:h-[68px] 2xl:justify-self-start border border-white bg-[#F0F4F8] p-2.5 sm:px-5 sm:py-3 shadow-[8px_10px_24px_-12px_rgba(8,32,70,0.22),-8px_-8px_20px_rgba(255,255,255,0.95)]">
            <Link href="/" className="flex items-center gap-2.5 shrink-0 group">
              <Image
                src="/logo-mark.png"
                alt="ApplyFields Logo"
                width={36}
                height={36}
                className="size-9 shrink-0 object-contain transition-transform group-hover:scale-105"
              />
              <div>
                <div className="flex items-center gap-2">
                  <span className="whitespace-nowrap text-base sm:text-lg font-black tracking-tight text-[#082046]">
                    Apply<span className="text-[#0e7bf4]">Fields</span>
                  </span>
                  <span className="whitespace-nowrap rounded-md bg-[#e0edfb] px-2 py-0.5 text-[10px] font-black uppercase tracking-wider text-[#0e7bf4] border border-[#38bdf8]/30">
                    Services Hub
                  </span>
                </div>
                <p className="whitespace-nowrap text-[10px] text-[#526987] font-semibold hidden sm:block">
                  MeeSeva · CSC · PAN · Aadhaar · Xerox
                </p>
              </div>
            </Link>

            {/* Quick Link to Main Web */}
            <nav className="hidden xl:flex items-center gap-1 border-l border-[#d5deea] pl-3 ml-2 text-xs font-bold text-[#526987]">
              <a
                href={MAIN_WEB_URL}
                className="flex items-center gap-1 rounded-full px-2.5 py-1.5 transition-colors hover:bg-white hover:text-[#082046]"
              >
                <Home className="size-3.5 text-[#0e7bf4]" />
                <span>Home</span>
              </a>
            </nav>
          </div>

          {/* Center Capsule: Mode Switcher in Exact Middle (Career / Apply / Services [Active]) */}
          <div className="hidden lg:flex lg:h-[68px] shrink-0 items-center justify-center justify-self-center rounded-full border border-white bg-[#F0F4F8] p-1.5 shadow-[8px_10px_24px_-12px_rgba(8,32,70,0.22),-8px_-8px_20px_rgba(255,255,255,0.95)]">
            <div className="flex items-center gap-1 rounded-full bg-[#edf2f8] p-1 shadow-[inset_3px_3px_7px_#d8e0eb,inset_-3px_-3px_7px_#ffffff]">
              <a
                href={`${MAIN_WEB_URL}/career`}
                className="flex min-w-[76px] flex-col items-center gap-0.5 rounded-full px-3 py-2 text-[11px] font-bold text-[#082046] hover:text-[#0e7bf4] transition-all"
              >
                <Briefcase className="size-3.5 text-[#526987]" />
                <span>Career</span>
              </a>

              <a
                href={`${MAIN_WEB_URL}/apply`}
                className="flex min-w-[76px] flex-col items-center gap-0.5 rounded-full px-3 py-2 text-[11px] font-bold text-[#082046] hover:text-[#0e7bf4] transition-all"
              >
                <Send className="size-3.5 text-[#526987]" />
                <span>Apply</span>
              </a>

              <Link
                href="/"
                className="flex min-w-[76px] flex-col items-center gap-0.5 rounded-full px-3 py-2 text-[11px] font-bold bg-[#F0F4F8] text-[#0e7bf4] shadow-[3px_3px_7px_#d8e0eb,-3px_-3px_7px_#ffffff] transition-all"
              >
                <Printer className="size-3.5 text-[#0e7bf4]" />
                <span>Services</span>
              </Link>
            </div>
          </div>

          {/* Right Capsule: Location + Cart + Account */}
          <div className="flex items-center justify-end justify-self-end gap-2 rounded-[32px] lg:rounded-full lg:h-[68px] shrink-0 border border-white bg-[#F0F4F8] p-2.5 sm:px-4 shadow-[8px_10px_24px_-12px_rgba(8,32,70,0.22),-8px_-8px_20px_rgba(255,255,255,0.95)]">
            {/* Location Pill */}
            <button
              type="button"
              onClick={() => setShowLocationModal(true)}
              className="inline-flex h-9 items-center gap-1.5 whitespace-nowrap rounded-full bg-[#edf2f8] px-3 text-xs font-bold text-[#082046] shadow-[inset_2px_2px_5px_#d5deea,inset_-2px_-2px_5px_#ffffff] hover:text-[#0e7bf4] transition"
              title={locationName}
            >
              <LocateFixed className="h-3.5 w-3.5 text-[#0e7bf4] shrink-0" />
              <span className="max-w-[110px] truncate lg:hidden xl:inline xl:max-w-[130px]">{locationName}</span>
            </button>

            {/* My Bookings Nav Link */}
            <Link
              href="/my-bookings"
              title={t('myBookings')}
              className="inline-flex h-9 items-center gap-1.5 whitespace-nowrap rounded-full border border-[#d5deea] bg-white px-3 text-xs font-bold text-[#082046] shadow-sm hover:border-[#0e7bf4] hover:text-[#0e7bf4] transition"
            >
              <FileCheck2 className="h-4 w-4 shrink-0 text-[#0e7bf4]" />
              <span className="hidden md:inline lg:hidden 2xl:inline">{t('myBookings')}</span>
            </Link>

            {/* Language Selector Dropdown */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setShowLangMenu(!showLangMenu)}
                className="inline-flex h-9 items-center gap-1 whitespace-nowrap rounded-full border border-[#d5deea] bg-white px-2.5 text-xs font-bold text-[#082046] shadow-sm hover:border-[#0e7bf4] hover:text-[#0e7bf4] transition"
                title="Select Language"
              >
                <Languages className="h-4 w-4 text-[#0e7bf4]" />
                <span className="text-[11px] uppercase font-mono">{locale}</span>
                <ChevronDown className="h-3 w-3 text-slate-400" />
              </button>
              {showLangMenu && (
                <div className="absolute right-0 top-12 z-50 w-44 rounded-2xl border border-white bg-white p-2 shadow-2xl animate-in fade-in space-y-1">
                  <div className="px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-400 border-b border-slate-100">
                    {t('languageSelect')}
                  </div>
                  {SUPPORTED_LOCALES.map((loc) => (
                    <button
                      key={loc.code}
                      type="button"
                      onClick={() => {
                        setLocale(loc.code);
                        setShowLangMenu(false);
                      }}
                      className={`flex w-full items-center justify-between rounded-xl px-2.5 py-1.5 text-xs font-bold transition ${
                        locale === loc.code
                          ? 'bg-[#082046] text-white shadow-sm'
                          : 'text-[#082046] hover:bg-[#F0F4F8]'
                      }`}
                    >
                      <span>{loc.label}</span>
                      <span className="text-[10px] font-mono opacity-70 uppercase">{loc.code}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Visit Cart Trigger Button */}
            <button
              type="button"
              onClick={() => setIsCartOpen(true)}
              className="relative inline-flex h-9 items-center gap-2 whitespace-nowrap rounded-full bg-[#0e7bf4] px-3.5 text-xs font-bold text-white shadow-clay-btn-azure transition hover:bg-[#0c6fdc] active:scale-95"
            >
              <ShoppingBag className="h-4 w-4" />
              <span className="hidden sm:inline">{t('cart')}</span>
              {totalQuantity > 0 ? (
                <span className="rounded-full bg-white px-1.5 py-0.2 text-[10px] font-black text-[#0e7bf4]">
                  {totalQuantity}
                </span>
              ) : null}
            </button>

            {/* User Account Menu */}
            <div className="relative">
              {isLoggedIn ? (() => {
                const displayName = user?.full_name?.trim() || user?.phone?.trim() || user?.email?.trim() || 'Citizen';
                const avatarLetter = (
                  user?.full_name?.trim() ||
                  user?.phone?.replace(/^\+/, '').trim() ||
                  user?.email?.trim() ||
                  'Citizen'
                )
                  .charAt(0)
                  .toUpperCase();
                const contactSubtext = user?.phone || user?.email;
                return (
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => setShowUserMenu(!showUserMenu)}
                    aria-label={`Account menu for ${displayName}`}
                    title={displayName}
                    className="flex h-9 w-9 items-center justify-center rounded-full bg-white border border-[#d5deea] shadow-sm text-xs font-black text-[#082046] hover:border-[#0e7bf4]"
                  >
                    {avatarLetter}
                  </button>
                  {showUserMenu && (
                    <div className="absolute right-0 top-12 z-50 w-56 rounded-2xl border border-white bg-white p-3 shadow-2xl animate-in fade-in space-y-2">
                      <div className="border-b border-slate-100 pb-2">
                        <p className="text-xs font-bold text-[#082046] truncate">{displayName}</p>
                        {contactSubtext && contactSubtext !== displayName && (
                          <p className="text-[11px] text-slate-500 font-mono truncate">{contactSubtext}</p>
                        )}
                      </div>
                      <Link
                        href="/profile"
                        onClick={() => setShowUserMenu(false)}
                        className="flex items-center gap-2 rounded-xl px-2 py-1.5 text-xs font-bold text-[#082046] hover:bg-[#F0F4F8]"
                      >
                        <User className="h-3.5 w-3.5 text-[#0e7bf4]" />
                        <span>My Profile</span>
                      </Link>
                      <Link
                        href="/my-bookings"
                        onClick={() => setShowUserMenu(false)}
                        className="flex items-center gap-2 rounded-xl px-2 py-1.5 text-xs font-bold text-[#082046] hover:bg-[#F0F4F8]"
                      >
                        <FileCheck2 className="h-3.5 w-3.5 text-[#0e7bf4]" />
                        <span>{t('myBookings')} &amp; Slips</span>
                      </Link>
                      <a
                        href={`${MAIN_WEB_URL}/profile`}
                        target="_blank"
                        rel="noreferrer"
                        className="flex items-center gap-2 rounded-xl px-2 py-1.5 text-xs font-semibold text-[#526987] hover:bg-[#F0F4F8] hover:text-[#082046]"
                      >
                        <ArrowUpRight className="h-3.5 w-3.5 text-[#0e7bf4]" />
                        <span>Full Portal Profile</span>
                      </a>
                      <button
                        type="button"
                        onClick={logout}
                        className="flex w-full items-center gap-2 rounded-xl px-2 py-1.5 text-xs font-bold text-rose-600 hover:bg-rose-50"
                      >
                        <LogOut className="h-3.5 w-3.5" />
                        <span>{t('signOut')}</span>
                      </button>
                    </div>
                  )}
                </div>
                );
              })() : (
                <Link
                  href="/login"
                  className="inline-flex h-9 items-center gap-1.5 whitespace-nowrap rounded-full border border-[#d5deea] bg-white px-3.5 text-xs font-bold text-[#082046] shadow-sm hover:border-[#0e7bf4] hover:text-[#0e7bf4] transition"
                >
                  {t('signIn')}
                </Link>
              )}
            </div>
          </div>
        </div>
      </header>

      {showLocationModal && <LocationPicker onClose={closeLocationPicker} onPicked={setLocationName} />}
    </>
  );
}
