/** Where the career portal and its sibling ApplyFields sites live. Override any of them with the env var. */
const isProd = process.env.NODE_ENV === 'production';

/** This site's public origin: metadataBase, canonical links, JSON-LD. */
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || 'https://career.applyfields.com').replace(/\/$/, '');

/** The citizen portal (Apply, services, profile, saved). */
export const MAIN_WEB_URL =
  process.env.NEXT_PUBLIC_MAIN_WEB_URL || (isProd ? 'https://applyfields-web-two.vercel.app' : 'http://localhost:3000');

export const SERVICE_PORTAL_URL =
  process.env.NEXT_PUBLIC_SERVICE_PORTAL_URL || (isProd ? 'https://applyfields-4alm.vercel.app' : 'http://localhost:3003');

export const canonicalUrl = (path: string) => `${SITE_URL}${path}`;

type LinkClick = { preventDefault(): void; button: number; metaKey: boolean; ctrlKey: boolean; shiftKey: boolean };

/**
 * Open a citizen-portal page signed in as the same account: a 60-second, single-use code goes in the
 * URL fragment to the main site's /sso (same handoff the main site uses to open this one).
 * Signed out, or ctrl/middle-click → the plain link opens as usual.
 */
export async function goToMainSite(e: LinkClick, path = '/') {
  if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || !localStorage.getItem('currentUser')) return;
  e.preventDefault();
  const { apiPost } = await import('./api');
  const res = await apiPost<{ code: string }>('/auth/handoff');
  window.location.assign(
    res.data?.code
      ? `${MAIN_WEB_URL}/sso?next=${encodeURIComponent(path)}#code=${encodeURIComponent(res.data.code)}`
      : `${MAIN_WEB_URL}${path}`,
  );
}
