'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  FilePenLine,
  Home,
  LayoutGrid,
  LogOut,
  Printer,
  User,
} from 'lucide-react';
import { MAIN_WEB_URL, SERVICE_PORTAL_URL } from '@/lib/api';
import { useAuth } from '@/lib/auth-context';

export function Navbar() {
  const pathname = usePathname();
  const { user, isLoggedIn, logout } = useAuth();
  const [showUserMenu, setShowUserMenu] = useState(false);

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
    <header className="sticky top-3 z-40 mx-auto w-full max-w-[1440px] px-3 sm:px-6 lg:px-8 print:hidden">
      <div className="flex h-14 sm:h-16 items-center justify-between gap-2 rounded-full border border-white bg-[#F0F4F8] px-3 sm:px-5 shadow-[8px_10px_24px_-12px_rgba(8,32,70,0.22),-8px_-8px_20px_rgba(255,255,255,0.95)]">
        {/* Brand */}
        <div className="flex items-center gap-2 sm:gap-3 min-w-0">
          <Link href="/" className="flex items-center gap-2 shrink-0 group">
            <Image
              src="/logo-mark.png"
              alt="ApplyFields Logo"
              width={32}
              height={32}
              className="size-8 shrink-0 object-contain transition-transform group-hover:scale-105"
            />
            <div className="flex items-center gap-1.5 min-w-0">
              <span className="whitespace-nowrap text-sm sm:text-base font-black tracking-tight text-[#082046]">
                Apply<span className="text-[#0e7bf4]">Fields</span>
              </span>
              <span className="whitespace-nowrap rounded-md bg-[#e0edfb] px-1.5 py-0.5 text-[10px] font-black uppercase tracking-wider text-[#0e7bf4] border border-[#38bdf8]/30">
                Resume
              </span>
            </div>
          </Link>

          <nav className="hidden md:flex items-center gap-1 border-l border-[#d5deea] pl-3 ml-1 text-xs font-bold text-[#526987]">
            <Link
              href="/"
              className={`flex items-center gap-1.5 rounded-full px-3 py-1.5 transition-colors ${
                pathname === '/' ? 'bg-white text-[#0e7bf4] shadow-2xs' : 'hover:bg-white hover:text-[#082046]'
              }`}
            >
              <LayoutGrid className="size-3.5" />
              <span>Templates</span>
            </Link>
            <Link
              href="/edit"
              className={`flex items-center gap-1.5 rounded-full px-3 py-1.5 transition-colors ${
                pathname.startsWith('/edit') ? 'bg-white text-[#0e7bf4] shadow-2xs' : 'hover:bg-white hover:text-[#082046]'
              }`}
            >
              <FilePenLine className="size-3.5" />
              <span>Editor</span>
            </Link>
            <a
              href={MAIN_WEB_URL}
              className="flex items-center gap-1.5 rounded-full px-3 py-1.5 transition-colors hover:bg-white hover:text-[#082046]"
            >
              <Home className="size-3.5 text-[#0e7bf4]" />
              <span>Portal</span>
            </a>
          </nav>
        </div>

        {/* Right actions */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <Link
            href="/edit"
            className={`md:hidden inline-flex h-9 items-center gap-1 rounded-full px-3 text-xs font-bold transition ${
              pathname.startsWith('/edit')
                ? 'bg-[#0e7bf4] text-white'
                : 'border border-[#d5deea] bg-white text-[#082046]'
            }`}
          >
            <FilePenLine className="size-3.5" />
            <span>Editor</span>
          </Link>

          <div className="relative">
            {isLoggedIn ? (
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => setShowUserMenu(!showUserMenu)}
                  aria-label={`Account menu for ${displayName}`}
                  title={displayName}
                  className="flex h-9 items-center gap-2 rounded-full bg-white border border-[#d5deea] px-2 sm:pr-3 shadow-2xs text-xs font-bold text-[#082046] hover:border-[#0e7bf4]"
                >
                  <span className="flex size-6 items-center justify-center rounded-full bg-[#0e7bf4] text-[11px] font-black text-white">
                    {avatarLetter}
                  </span>
                  <span className="hidden sm:inline max-w-[120px] truncate">{displayName}</span>
                </button>
                {showUserMenu && (
                  <div className="absolute right-0 top-12 z-50 w-56 rounded-2xl border border-white bg-white p-3 shadow-2xl space-y-2">
                    <div className="border-b border-slate-100 pb-2">
                      <p className="text-xs font-bold text-[#082046] truncate">{displayName}</p>
                      {contactSubtext && contactSubtext !== displayName && (
                        <p className="text-[11px] text-slate-500 font-mono truncate">{contactSubtext}</p>
                      )}
                    </div>
                    <a
                      href={`${MAIN_WEB_URL}/profile#resume`}
                      className="flex items-center gap-2 rounded-xl px-2 py-1.5 text-xs font-bold text-[#082046] hover:bg-[#F0F4F8]"
                    >
                      <User className="h-3.5 w-3.5 text-[#0e7bf4]" />
                      <span>Citizen Profile</span>
                    </a>
                    <a
                      href={SERVICE_PORTAL_URL}
                      className="flex items-center gap-2 rounded-xl px-2 py-1.5 text-xs font-bold text-[#082046] hover:bg-[#F0F4F8]"
                    >
                      <Printer className="h-3.5 w-3.5 text-[#0e7bf4]" />
                      <span>Services Hub</span>
                    </a>
                    <button
                      type="button"
                      onClick={() => {
                        setShowUserMenu(false);
                        void logout();
                      }}
                      className="flex w-full items-center gap-2 rounded-xl px-2 py-1.5 text-xs font-bold text-rose-600 hover:bg-rose-50"
                    >
                      <LogOut className="h-3.5 w-3.5" />
                      <span>Sign Out</span>
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <Link
                href="/login"
                className="inline-flex h-9 items-center gap-1.5 whitespace-nowrap rounded-full border border-[#d5deea] bg-white px-3.5 text-xs font-bold text-[#082046] shadow-2xs hover:border-[#0e7bf4] hover:text-[#0e7bf4] transition"
              >
                Sign in
              </Link>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
