'use client';

import { useEffect, useRef, useState } from 'react';
import { GLIDE_PILL_CLASS, useGlide } from '@applyfields/ui';
import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ArrowUpRight, BookOpen, CircleHelp, Compass, Lightbulb, LogOut, Route, University, User, UserRound } from 'lucide-react';
import { useAuth } from '@/lib/auth-context';
import { MAIN_WEB_URL, goToMainSite } from '@/lib/urls';

const SECTIONS = [
  { href: '/explore', label: 'Explore Careers', icon: Compass, exact: false },
  { href: '/roadmaps', label: 'Roadmaps', icon: Route },
  { href: '/skills', label: 'Skills', icon: Lightbulb },
  { href: '/courses', label: 'Courses', icon: BookOpen },
  { href: '/colleges', label: 'Colleges', icon: University },
  { href: '/faq', label: 'FAQs', icon: CircleHelp },
];

export function Navbar() {
  const pathname = usePathname() ?? '/';
  const { user, isLoggedIn, logout } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const activeRef = useRef<HTMLAnchorElement>(null);
  const name = user?.full_name?.trim() || user?.phone?.trim() || user?.email?.trim() || 'Account';
  const isActive = (href: string, exact?: boolean) => (exact ? pathname === href : pathname === href || pathname.startsWith(`${href}/`));
  // The pill glides to the current tab, or straight to a tab when it's tapped.
  const { pill: glidePill, lit: glideLit, press: glidePress } = useGlide(SECTIONS.find((s) => isActive(s.href, s.exact))?.href, pathname);

  // Phones: the section row scrolls sideways, so keep the current one in view.
  // Braces matter: newer Chrome returns a Promise from scrollIntoView, and React would call it as the cleanup.
  useEffect(() => {
    activeRef.current?.scrollIntoView({ inline: 'center', block: 'nearest' });
  }, [pathname]);

  return (
    <header className="sticky top-2 z-40 mx-auto w-full max-w-[1440px] px-3 sm:top-3 sm:px-6 lg:px-8 print:hidden">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2 rounded-2xl border border-[#e4e9f0] bg-white/90 px-3 py-2 shadow-[0_10px_30px_-18px_rgba(8,32,70,0.35)] backdrop-blur-md sm:px-4">
        <Link href="/" className="group order-1 flex shrink-0 items-center gap-2 py-1">
          <Image src="/logo-mark.png" alt="" width={30} height={30} className="size-[30px] object-contain transition-transform group-hover:-rotate-6" />
          <span className="whitespace-nowrap text-[15px] font-extrabold tracking-tight text-[#082046]">
            Apply<span className="text-[#0e7bf4]">Fields</span>
          </span>
          <span className="h-4 w-px bg-[#d5deea]" aria-hidden="true" />
          <span className="text-[13px] font-semibold text-[#5b6b82]">Careers</span>
        </Link>

        <div className="order-2 ml-auto flex shrink-0 items-center gap-1.5 sm:gap-2 lg:order-3 lg:ml-0">
          <a
            href={MAIN_WEB_URL}
            onClick={(e) => void goToMainSite(e)}
            className="hidden h-9 items-center gap-1 rounded-full px-3 text-xs font-bold text-[#526987] hover:bg-[#F0F4F8] hover:text-[#082046] sm:inline-flex"
          >
            ApplyFields Portal <ArrowUpRight className="size-3.5 text-[#0e7bf4]" aria-hidden="true" />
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
              Sign In
            </Link>
          )}
        </div>

        <nav
          aria-label="Career sections"
          className="relative order-3 -mx-1 flex w-[calc(100%+0.5rem)] items-center gap-0.5 overflow-x-auto scrollbar-none lg:order-2 lg:mx-0 lg:w-auto lg:flex-1 lg:justify-center"
        >
          <span
            ref={glidePill}
            aria-hidden="true"
            className={`${GLIDE_PILL_CLASS} h-full rounded-full bg-[#082046]`}
          />
          {SECTIONS.map(({ href, label, icon: Icon, exact }) => {
            const on = isActive(href, exact);
            const lit = href === glideLit;
            return (
              <Link
                key={href}
                ref={on ? activeRef : undefined}
                data-glide={href}
                href={href}
                onPointerDown={() => glidePress(href)}
                onClick={() => glidePress(href)}
                aria-current={on ? 'page' : undefined}
                className={`relative flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-3.5 py-2 text-[13px] font-semibold transition-colors duration-200 ${
                  lit ? 'text-white' : 'text-[#435775] hover:text-[#082046]'
                }`}
              >
                <Icon className="size-4" aria-hidden="true" />
                {label}
              </Link>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
