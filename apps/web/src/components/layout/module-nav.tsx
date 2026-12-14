'use client';

import { useEffect, useRef } from 'react';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { cn } from '@applyfields/ui';
import { NAV } from '@/lib/nav';
import { moduleOfPath, siteHref, siteOrigin } from '@/lib/sites';
import { useInternalPathname, useSite } from '@/lib/site-context';

/**
 * The Apply / Career section bar under the top navbar. On apply.applyfields.com and
 * career.applyfields.com it is that site's own navigation (on every page there, account pages too),
 * ending with a link back to the main site. Without subdomains it shows inside /apply… and /career….
 * Sections come from NAV in lib/nav.tsx.
 */
export function ModuleNav() {
  const site = useSite();
  const path = useInternalPathname();
  const activeRef = useRef<HTMLAnchorElement>(null);
  // Phones: the bar scrolls sideways, so bring the current section into view.
  // Braces matter: newer Chrome returns a Promise from scrollIntoView, and React would call it as the cleanup.
  useEffect(() => {
    activeRef.current?.scrollIntoView({ inline: 'center', block: 'nearest' });
  }, [path]);

  const onModuleSite = site === 'apply' || site === 'career';
  const mod = onModuleSite ? site : moduleOfPath(path);
  const label = mod === 'apply' ? 'Apply' : 'Career';
  const items = NAV.find((g) => g.label === label)?.items;
  if (!mod || !items) return null;

  const isActive = (href: string, exact?: boolean) =>
    exact ? path === href : path === href || path.startsWith(`${href}/`);
  const tab = 'flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl px-3 py-2 text-xs font-bold transition [&_svg]:size-4';

  return (
    <nav aria-label={`${label} sections`} className="mx-auto mb-2 w-full max-w-[1360px] px-4 sm:px-6 lg:px-8">
      <div className="flex items-center gap-1.5 overflow-x-auto rounded-2xl border border-white bg-white/70 p-1.5 shadow-sm scrollbar-none">
        {!onModuleSite && (
          <>
            <Link
              href={siteHref(site, mod === 'apply' ? '/apply' : '/career')}
              aria-current={path === `/${mod}` ? 'page' : undefined}
              className="shrink-0 rounded-xl px-3 py-2 text-sm font-black tracking-tight text-[#082046]"
            >
              ApplyFields <span className="text-[#0e7bf4]">{label}</span>
            </Link>
            <span className="h-5 w-px shrink-0 bg-[#d3ddeb]" aria-hidden="true" />
          </>
        )}
        {items.map((i) => {
          const on = isActive(i.href, i.exact);
          return (
            <Link
              key={i.href}
              ref={on ? activeRef : undefined}
              href={siteHref(site, i.href)}
              aria-current={on ? 'page' : undefined}
              className={cn(tab, on ? 'bg-[#DCE7F3] font-semibold text-[#082046]' : 'text-[#435775] hover:bg-[#F0F4F8] hover:text-[#082046]')}
            >
              {i.icon}
              {i.label}
            </Link>
          );
        })}
        {onModuleSite && (
          <a
            href={siteOrigin('main')}
            className={cn(tab, 'ml-auto text-[#0e7bf4] hover:bg-[#F0F4F8]')}
          >
            Main website
            <ArrowUpRight aria-hidden="true" />
          </a>
        )}
      </div>
    </nav>
  );
}
