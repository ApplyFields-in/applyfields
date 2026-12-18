/**
 * Cross-App Ecosystem URL configuration
 * Maps subdomains cleanly between production and local dev
 */

/** Canonical public origin of the web app. Used for metadataBase and JSON-LD absolute URLs. */
export const SITE_URL = 'https://applyfields.com';

// Decided by build, not hostname: same value on server and client (no hydration mismatch), and
// the live vercel.app host no longer gets mistaken for local.
const isProd = process.env.NODE_ENV === 'production';

// ponytail: live Vercel URLs because partners./service./admin.applyfields.com have no DNS yet
// (applyfields.com is parked). Switch to the subdomains once DNS points at Vercel, or set the env vars.
export const PARTNER_PORTAL_URL =
  process.env.NEXT_PUBLIC_PARTNER_PORTAL_URL ||
  (isProd ? 'https://applyfields.vercel.app' : 'http://localhost:3002');

export const SERVICE_PORTAL_URL =
  process.env.NEXT_PUBLIC_SERVICE_PORTAL_URL ||
  (isProd ? 'https://applyfields-4alm.vercel.app' : 'http://localhost:3003');

export const ADMIN_PORTAL_URL =
  process.env.NEXT_PUBLIC_ADMIN_PORTAL_URL ||
  (isProd ? 'https://applyfields-admin.vercel.app' : 'http://localhost:3001');

/**
 * Career is its own website and app (apps/career). The citizen portal has no career pages: proxy.ts
 * sends any old /career/... link here (/career/colleges/x → <CAREER_PORTAL_URL>/colleges/x).
 */
export const CAREER_PORTAL_URL = (
  process.env.NEXT_PUBLIC_CAREER_PORTAL_URL ||
  (isProd ? 'https://applyfields-career.vercel.app' : 'http://localhost:3005')
).replace(/\/$/, '');

export const RESUME_MAKER_URL =
  process.env.NEXT_PUBLIC_RESUME_MAKER_URL || '/resume';

export type PortalClickEvent = {
  preventDefault(): void;
  button: number;
  metaKey: boolean;
  ctrlKey: boolean;
  shiftKey: boolean;
};

/**
 * Cross-portal SSO handoff: open another ApplyFields portal signed in as the same account.
 * Passes a 60-second, single-use code in the URL fragment (never sent to servers or in Referer)
 * so the target portal's /sso page trades it for a session.
 * Signed out, or ctrl/middle-click → opens a plain link.
 */
export async function goToPortal(
  targetUrl: string,
  e?: PortalClickEvent,
  nextPath?: string,
) {
  if (e && (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey)) return;
  if (typeof window === 'undefined') return;
  const normalizedBase = targetUrl.replace(/\/$/, '');
  const plainTarget = nextPath ? `${normalizedBase}${nextPath}` : normalizedBase;
  // Same-origin route (e.g. integrated /resume) doesn't need cross-origin SSO handoff.
  if (normalizedBase.startsWith('/')) {
    e?.preventDefault();
    window.location.assign(plainTarget);
    return;
  }
  if (!localStorage.getItem('currentUser')) {
    if (!e) window.location.assign(plainTarget);
    return;
  }
  e?.preventDefault();
  const { apiPost } = await import('./api');
  const res = await apiPost<{ code: string }>('/auth/handoff');
  const ssoPath = nextPath ? `/sso?next=${encodeURIComponent(nextPath)}` : '/sso';
  window.location.assign(
    res.data?.code
      ? `${normalizedBase}${ssoPath}#code=${encodeURIComponent(res.data.code)}`
      : plainTarget,
  );
}

export const goToServicePortal = (e: PortalClickEvent) =>
  goToPortal(SERVICE_PORTAL_URL, e);

export const goToCareerPortal = (e: PortalClickEvent, nextPath?: string) =>
  goToPortal(CAREER_PORTAL_URL, e, nextPath);

export const goToResumeMaker = (e: PortalClickEvent, nextPath?: string) =>
  goToPortal(RESUME_MAKER_URL, e, nextPath);
