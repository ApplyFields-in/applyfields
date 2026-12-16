'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ArrowUpRight, BookOpen, Bot, Compass, Lightbulb, LogOut, Route, University, User, UserRound } from 'lucide-react';
import { useAuth } from '@/lib/auth-context';
import { MAIN_WEB_URL, goToMainSite } from '@/lib/urls';

const SECTIONS = [
  { href: '/explore', label: 'Explore careers', icon: Compass, exact: false },
  { href: '/roadmaps', label: 'Roadmaps', icon: Route },
  { href: '/skills', label: 'Skills', icon: Lightbulb },
  { href: '/courses', label: 'Courses', icon: BookOpen },
  { href: '/colleges', label: 'Colleges', icon: University },
  { href: '/guidance', label: 'Ask AI', icon: Bot },
];

export function Navbar() {
  const pathname = usePathname() ?? '/';
  const { user, isLoggedIn, logout } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const activeRef = useRef<HTMLAnchorElement>(null);
  // Phones: the section row scrolls sideways, so keep the current one in view.
  // Braces matter: newer Chrome returns a Promise from scrollIntoView, and React would call it as the cleanup.
  useEffect(() => {
    activeRef.current?.scrollIntoView({ inline: 'center', block: 'nearest' });
  }, [pathname]);

  const name = user?.full_name?.trim() || user?.phone?.trim() || user?.email?.trim() || 'Account';
  const isActive = (href: string, exact?: boolean) => (exact ? pathname === href : pathname === href || pathname.startsWith(`${href}/`));

  return (
    <header className="sticky top-3 z-40 mx-auto w-full max-w-[1440px] space-y-2 px-3 sm:px-6 lg:px-8 print:hidden">
      <div className="flex h-14 items-center justify-between gap-2 rounded-full border border-white bg-[#F0F4F8] px-3 shadow-[8px_10px_24px_-12px_rgba(8,32,70,0.22),-8px_-8px_20px_rgba(255,255,255,0.95)] sm:h-16 sm:px-5">
        <Link href="/" className="group flex shrink-0 items-center gap-2">
          <Image src="/logo-mark.png" alt="" width={32} height={32} className="size-8 object-contain transition-transform group-hover:scale-105" />
          <span className="whitespace-nowrap text-sm font-black tracking-tight text-[#082046] sm:text-base">
            Apply<span className="text-[#0e7bf4]">Fields</span>
          </span>
          <span className="rounded-md border border-[#38bdf8]/30 bg-[#e0edfb] px-1.5 py-0.5 text-[10px] font-black uppercase tracking-wider text-[#0e7bf4]">
            Career
          </span>
        </Link>

        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          <a
            href={MAIN_WEB_URL}
            onClick={(e) => void goToMainSite(e)}
            className="hidden h-9 items-center gap-1 rounded-full px-3 text-xs font-bold text-[#526987] hover:bg-white hover:text-[#082046] sm:inline-flex"
          >
            ApplyFields portal <ArrowUpRight className="size-3.5 text-[#0e7bf4]" aria-hidden="true" />
          </a>
          {isLoggedIn ? (
            <div className="relative">
              <button
                type="button"
                onClick={() => setMenuOpen((o) => !o)}
                aria-expanded={menuOpen}
                aria-label={`Account menu for ${name}`}
                className="flex h-9 items-center gap-2 rounded-full border border-[#d5deea] bg-white px-2 text-xs font-bold text-[#082046] shadow-2xs hover:border-[#0e7bf4] sm:pr-3"
              >
                <span className="flex size-6 items-center justify-center rounded-full bg-[#0e7bf4] text-[11px] font-black text-white">
                  {name.charAt(0).toUpperCase()}
                </span>
                <span className="hidden max-w-[120px] truncate sm:inline">{name}</span>
              </button>
              {menuOpen && (
                <div className="absolute right-0 top-12 z-50 w-56 space-y-1 rounded-2xl border border-white bg-white p-3 shadow-2xl">
                  <Link href="/profile" onClick={() => setMenuOpen(false)} className="flex items-center gap-2 rounded-xl px-2 py-1.5 text-xs font-bold text-[#082046] hover:bg-[#F0F4F8]">
                    <UserRound className="size-3.5 text-[#0e7bf4]" /> Career profile
                  </Link>
                  <a href={`${MAIN_WEB_URL}/profile`} onClick={(e) => void goToMainSite(e, '/profile')} className="flex items-center gap-2 rounded-xl px-2 py-1.5 text-xs font-bold text-[#082046] hover:bg-[#F0F4F8]">
                    <User className="size-3.5 text-[#0e7bf4]" /> ApplyFields account
                  </a>
                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      void logout();
                    }}
                    className="flex w-full items-center gap-2 rounded-xl px-2 py-1.5 text-xs font-bold text-rose-600 hover:bg-rose-50"
                  >
                    <LogOut className="size-3.5" /> Sign out
                  </button>
                </div>
              )}
            </div>
          ) : (
            <Link
              href={`/login?next=${encodeURIComponent(pathname)}`}
              className="inline-flex h-9 items-center whitespace-nowrap rounded-full border border-[#d5deea] bg-white px-3.5 text-xs font-bold text-[#082046] shadow-2xs transition hover:border-[#0e7bf4] hover:text-[#0e7bf4]"
            >
              Sign in
            </Link>
          )}
        </div>
      </div>

      <nav aria-label="Career sections" className="flex items-center gap-1.5 overflow-x-auto rounded-2xl border border-white bg-white/70 p-1.5 shadow-sm scrollbar-none">
        {SECTIONS.map(({ href, label, icon: Icon, exact }) => {
          const on = isActive(href, exact);
          return (
            <Link
              key={href}
              ref={on ? activeRef : undefined}
              href={href}
              aria-current={on ? 'page' : undefined}
              className={`flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl px-3 py-2 text-xs font-bold transition ${
                on ? 'bg-[#DCE7F3] text-[#082046]' : 'text-[#435775] hover:bg-[#F0F4F8] hover:text-[#082046]'
              }`}
            >
              <Icon className="size-4" aria-hidden="true" />
              {label}
            </Link>
          );
        })}
      </nav>
    </header>
  );
}
