'use client';

import { createContext, useContext, useEffect, type ReactNode } from 'react';
import { usePathname } from 'next/navigation';
import { internalPath, siteOrigin, type Site } from '@/lib/sites';

/** Which site this page is served on (from the Host header, read once in the root layout). */
const SiteContext = createContext<Site | null>(null);

export function SiteProvider({ site, children }: { site: Site | null; children: ReactNode }) {
  // The main site answers "not signed in there" with ?af_sso=1 (see proxy.ts); keep the address clean.
  useEffect(() => {
    const url = new URL(window.location.href);
    if (!url.searchParams.has('af_sso')) return;
    url.searchParams.delete('af_sso');
    history.replaceState(history.state, '', url.pathname + url.search + url.hash);
  }, []);
  return <SiteContext.Provider value={site}>{children}</SiteContext.Provider>;
}

/** null = subdomains off (one path-based site, e.g. the vercel.app address). */
export const useSite = () => useContext(SiteContext);

/** The internal page path, whatever address the visitor sees (career.…/colleges → /career/colleges). */
export function useInternalPathname(): string {
  return internalPath(useSite(), usePathname() ?? '/');
}

/**
 * After signing out here: sign out the other two sites too (each has its own session on the same
 * account), ending on `finalPath` of this site. Subdomains off → just go to `finalPath`.
 */
export function signOutEverywhere(current: Site | null, finalPath: string) {
  if (!current) return window.location.assign(finalPath);
  let url = `${siteOrigin(current)}${finalPath}`;
  for (const other of (['main', 'apply', 'career'] as Site[]).filter((s) => s !== current)) {
    url = `${siteOrigin(other)}/sso/logout?to=${encodeURIComponent(url)}`;
  }
  window.location.assign(url);
}
