import Link from 'next/link';
import type { ReactNode } from 'react';
import { cn } from '../cn';
import { MobileDrawer } from './mobile-drawer';
import { NavLink } from './nav-link';

/* ------------------------------------------------------------------ Logo */

export function Logo({
  subtitle,
  inverse = false,
  size = 'md',
}: {
  subtitle?: string;
  inverse?: boolean;
  size?: 'sm' | 'md' | 'lg';
}) {
  const iconSize = size === 'lg' ? 'size-12' : size === 'sm' ? 'size-7' : 'size-9';
  const titleSize = size === 'lg' ? 'text-2xl' : size === 'sm' ? 'text-base' : 'text-[18px]';

  return (
    <Link href="/" className="flex items-center gap-2.5 group" aria-label="ApplyFields home">
      {/* Official ApplyFields Logo Mark */}
      <img
        src="/logo-mark.png"
        alt="ApplyFields"
        className={cn(iconSize, 'shrink-0 object-contain drop-shadow-sm transition-transform duration-200 group-hover:scale-105')}
      />
      <span className="leading-tight text-left">
        <span className={cn('flex items-center font-extrabold tracking-tight', titleSize)}>
          <span className={inverse ? 'text-cream' : 'text-teal'}>Apply</span>
          <span className="text-sea">Fields</span>
        </span>
        {subtitle && (
          <span className={cn('block text-[11px] font-medium tracking-wide', inverse ? 'text-cream/80' : 'text-teal/70')}>
            {subtitle}
          </span>
        )}
      </span>
    </Link>
  );
}

/* ------------------------------------------------------------------ Sidebar */

export type NavItem = { href: string; label: string; icon: ReactNode; exact?: boolean; badge?: ReactNode };
export type NavGroup = { label?: string; items: NavItem[] };

export function Sidebar({
  groups,
  subtitle,
  search,
  footer,
}: {
  groups: NavGroup[];
  subtitle?: string;
  /** optional control above the links (e.g. a filter box) */
  search?: ReactNode;
  footer?: ReactNode;
}) {
  return (
    <div className="flex h-full flex-col border-r border-zinc-200 bg-[#F5F5F5] text-zinc-900">
      <div className="mx-4 flex items-center gap-2 border-b border-zinc-200 pb-3 pt-5">
        <Link href="/" className="flex min-w-0 items-center gap-2" aria-label="ApplyFields home">
          <img src="/logo-mark.png" alt="ApplyFields" className="size-6.5 shrink-0 object-contain" />
          <span className="min-w-0 leading-tight">
            <span className="block text-sm font-bold tracking-tight text-zinc-900">ApplyFields</span>
            {subtitle && <span className="block truncate text-[11px] font-medium text-zinc-500">{subtitle}</span>}
          </span>
        </Link>
      </div>
      {search && <div className="px-4 pt-3">{search}</div>}
      <nav aria-label="Main" className="flex-1 space-y-5 overflow-y-auto px-4 pb-4 pt-4">
        {groups.map((group, i) => (
          <div key={group.label ?? i}>
            {group.label && (
              <p className="mb-1 px-2.5 text-[10px] font-bold uppercase tracking-wider text-zinc-400">{group.label}</p>
            )}
            <ul className="space-y-0.5">
              {group.items.map((item) => (
                <li key={item.href}>
                  <NavLink {...item} />
                </li>
              ))}
            </ul>
          </div>
        ))}
      </nav>
      {footer && <div className="border-t border-zinc-200 p-3">{footer}</div>}
    </div>
  );
}

/* ------------------------------------------------------------------ Shell */

/** Page frame: fixed sidebar on large screens, slide-in menu on phones, sticky top bar. */
export function Shell({
  sidebar,
  topbar,
  footer,
  children,
}: {
  sidebar: ReactNode;
  topbar: ReactNode;
  footer?: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="flex min-h-dvh bg-white text-zinc-900">
      <aside className="sticky top-0 hidden h-dvh w-64 shrink-0 lg:block">{sidebar}</aside>
      <div className="flex min-w-0 flex-1 flex-col">
        {/* solid background on purpose: backdrop-blur would trap the phone menu (position: fixed) inside the header */}
        <header className="sticky top-0 z-30 border-b border-zinc-200 bg-white">
          <div className="flex h-14 items-center gap-3 px-4 sm:px-6 lg:px-8">
            <div className="lg:hidden">
              <MobileDrawer>{sidebar}</MobileDrawer>
            </div>
            {topbar}
          </div>
        </header>
        <main id="main" className="flex-1 animate-rise px-4 py-6 sm:px-6 lg:px-8">
          {children}
        </main>
        {footer}
      </div>
    </div>
  );
}
