import { NextResponse, userAgent, type NextRequest } from 'next/server';
import { internalPath, moduleOfPath, safeNextPath, siteOfHost, siteOrigin, visiblePath, type Site } from '@/lib/sites';
import { CAREER_PORTAL_URL } from '@/lib/urls';

/** Set once per browser session on apply. after asking the main site for a sign-in. */
const SSO_CHECKED = 'af_sso_checked';

export function proxy(request: NextRequest) {
  const { pathname, search, searchParams } = request.nextUrl;
  if (pathname.startsWith('/api/v1/')) return withClientIp(request);

  // Career (and its /trajectories tool) moved to its own app (apps/career): keep old links and search results working.
  // ponytail: 307 while the career domain may still change; make it 308 once CAREER_PORTAL_URL is final.
  if (pathname === '/career' || pathname.startsWith('/career/')) {
    return NextResponse.redirect(`${CAREER_PORTAL_URL}${pathname.slice('/career'.length) || '/'}${search}`, 307);
  }
  if (pathname === '/trajectories') return NextResponse.redirect(`${CAREER_PORTAL_URL}/trajectories${search}`, 307);

  // Subdomain sites (lib/sites.ts). Off until NEXT_PUBLIC_ROOT_DOMAIN is set: one path-based site.
  const site = siteOfHost(request.headers.get('host'));
  if (!site) return NextResponse.next();

  const internal = internalPath(site, pathname);
  const mod = moduleOfPath(internal);
  const go = (to: Site, path: string, status = 308) => NextResponse.redirect(new URL(path + search, siteOrigin(to)), status);

  // A page of another site opens on its own site (applyfields.com/jobs → apply.applyfields.com/jobs).
  if (mod && mod !== site) return go(mod, visiblePath(mod, internal));
  if (site === 'main') return NextResponse.next();

  // One address per page on this site (apply.…/apply → /).
  if (mod === site && visiblePath(mod, internal) !== pathname) return go(site, visiblePath(mod, internal));

  // Sign-in and sign-up live on the main site, which hands the session back through /sso/out.
  if (pathname === '/login' || pathname === '/register') {
    const referer = request.headers.get('referer');
    const fromPage = referer?.startsWith(siteOrigin(site)) ? referer.slice(siteOrigin(site).length) : null;
    const back = safeNextPath(searchParams.get('next') ?? searchParams.get('redirect') ?? searchParams.get('target') ?? fromPage);
    const target = new URL(pathname, siteOrigin('main'));
    target.searchParams.set('next', `/sso/out?to=${encodeURIComponent(siteOrigin(site) + back)}`);
    return NextResponse.redirect(target, 307);
  }

  // First visit this browser session and not signed in here: ask the main site whether the visitor is
  // signed in there (same account). It sends back a one-time code (/sso) or "no" (?af_sso=1).
  if (needsSessionCheck(request, pathname)) {
    const here = `${siteOrigin(site)}${pathname}${search}`;
    const res = NextResponse.redirect(new URL(`/sso/out?to=${encodeURIComponent(here)}`, siteOrigin('main')), 307);
    res.cookies.set(SSO_CHECKED, '1', { path: '/', sameSite: 'lax' });
    return res;
  }

  const res = internal !== pathname ? NextResponse.rewrite(new URL(internal + search, request.url)) : NextResponse.next();
  if (searchParams.has('af_sso')) res.cookies.set(SSO_CHECKED, '1', { path: '/', sameSite: 'lax' });
  return res;
}

/**
 * Only real page loads by people: not crawlers (Google must see the page itself), not in-app
 * navigation or prefetches, not when already signed in here or already checked this session.
 * A browser that refuses the cookie gets ?af_sso=1 back, which also stops the check (no loop).
 */
function needsSessionCheck(request: NextRequest, pathname: string): boolean {
  const h = request.headers;
  // Next strips the RSC / router headers before the proxy runs; router fetches are caught by sec-fetch-dest.
  if (request.method !== 'GET') return false;
  const isDocument = h.get('sec-fetch-dest') === 'document' || (!h.has('sec-fetch-dest') && (h.get('accept') ?? '').includes('text/html'));
  if (!isDocument || userAgent(request).isBot) return false;
  if (request.cookies.has('accessToken') || request.cookies.has(SSO_CHECKED) || request.nextUrl.searchParams.has('af_sso')) return false;
  return !pathname.startsWith('/sso') && !/\.[a-z0-9]+$/i.test(pathname);
}

/**
 * Browser calls to /api/v1 are rewritten (next.config) to the API, which would otherwise see Vercel's
 * IP for every user and rate-limit them all as one. Tell it the real caller; the shared secret is how
 * the API knows this header came from us (apps/api/src/common/client-ip.ts). Vercel overwrites
 * x-real-ip / x-forwarded-for, so a visitor can't fake them. Same logic in admin, partner, service.
 */
function withClientIp(request: NextRequest) {
  const headers = new Headers(request.headers);
  headers.delete('x-af-proxy-key');
  headers.delete('x-af-client-ip');
  const secret = process.env.PROXY_SHARED_SECRET;
  const ip =
    request.headers.get('x-real-ip') ?? request.headers.get('x-forwarded-for')?.split(',')[0]?.trim();
  if (secret && ip) {
    headers.set('x-af-proxy-key', secret);
    headers.set('x-af-client-ip', ip);
  }
  return NextResponse.next({ request: { headers } });
}

// Everything except Next's static files (the page routing above needs page requests too).
export const config = { matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'] };
