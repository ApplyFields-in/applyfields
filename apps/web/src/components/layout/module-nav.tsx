'use client';

import { useEffect, useRef } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@applyfields/ui';
import { NAV } from '@/lib/nav';

const APPLY_PATHS = ['/apply', '/jobs', '/exams', '/scholarships', '/admissions', '/services', '/updates', '/eligibility'];

/** Which module a path belongs to (Apply or Career); null for home, account pages and the rest. */
export function moduleOf(pathname: string): 'Apply' | 'Career' | null {
  const inside = (p: string) => pathname === p || pathname.startsWith(`${p}/`);
  if (inside('/career')) return 'Career';
  if (APPLY_PATHS.some(inside)) return 'Apply';
  return null;
}

/**
 * The module's own tab bar under the top navbar, so Apply and Career each read as their own site
 * (apply.applyfields.com / career.applyfields.com redirect here). Tabs come from NAV in lib/nav.tsx.
 */
export function ModuleNav() {
  const pathname = usePathname();
  const activeRef = useRef<HTMLAnchorElement>(null);
  // Phones: the bar scrolls sideways, so bring the current tab into view.
  useEffect(() => activeRef.current?.scrollIntoView({ inline: 'center', block: 'nearest' }), [pathname]);
  const mod = moduleOf(pathname);
  const items = NAV.find((g) => g.label === mod)?.items;
  if (!mod || !items) return null;

  const home = mod === 'Apply' ? '/apply' : '/career';
  const active = (href: string, exact?: boolean) =>
    exact ? pathname === href : pathname === href || pathname.startsWith(`${href}/`);

  return (
    <nav aria-label={`${mod} sections`} className="mx-auto mb-2 w-full max-w-[1360px] px-4 sm:px-6 lg:px-8">
      <div className="flex items-center gap-1.5 overflow-x-auto rounded-2xl border border-white bg-white/70 p-1.5 shadow-sm scrollbar-none">
        <Link
          href={home}
          aria-current={pathname === home ? 'page' : undefined}
          className="shrink-0 rounded-xl px-3 py-2 text-sm font-black tracking-tight text-[#082046]"
        >
          ApplyFields <span className="text-[#0e7bf4]">{mod}</span>
        </Link>
        <span className="h-5 w-px shrink-0 bg-[#d3ddeb]" aria-hidden="true" />
        {items.map((i) => {
          const on = active(i.href, i.exact);
          return (
            <Link
              key={i.href}
              ref={on ? activeRef : undefined}
              href={i.href}
              aria-current={on ? 'page' : undefined}
              className={cn(
                'flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl px-3 py-2 text-xs font-bold transition [&_svg]:size-4',
                on ? 'bg-[#082046] text-white' : 'text-[#435775] hover:bg-[#F0F4F8] hover:text-[#082046]',
              )}
            >
              {i.icon}
              {i.label}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
