/**
 * One app, three sites (the JNTU-GV pattern: it.jntugvcev.edu.in is the same app as jntugvcev.edu.in):
 *
 *   applyfields.com          main site: home, community, account pages
 *   apply.applyfields.com    Apply: jobs, exams, scholarships, admissions, services, results, eligibility
 *   career.applyfields.com   Career: careers, roadmaps, skills, courses, colleges, guidance
 *
 * Pages keep their internal paths (/apply, /jobs/…, /career/colleges/…). proxy.ts maps the address
 * the visitor sees to the internal page (career.applyfields.com/colleges → /career/colleges) and sends
 * each page to its own site. Account pages (/profile, /saved…) work on every site.
 *
 * Off until NEXT_PUBLIC_ROOT_DOMAIN is set (production: applyfields.com; local test: localtest.me:3000,
 * a public name for 127.0.0.1. Not localhost:3000: next start ignores the Host header, so redirects to
 * the main site would come back relative and loop).
 * Without it the app is one path-based site, as on the vercel.app address today.
 * Pure functions only, so proxy.ts (edge) and the browser share them. Test: `node --test src/lib/sites.test.ts`.
 */

export type Site = 'main' | 'apply' | 'career';
export type Module = 'apply' | 'career';

export const ROOT_DOMAIN = (process.env.NEXT_PUBLIC_ROOT_DOMAIN || '').toLowerCase();

const APPLY_PREFIXES = ['/apply', '/jobs', '/exams', '/scholarships', '/admissions', '/services', '/updates', '/eligibility'];
/** Sections under /career that the Career site shows without the /career prefix. */
const CAREER_SECTIONS = ['colleges', 'courses', 'roadmaps', 'skills', 'guidance'];
/**
 * Top-level routes that belong to every site (account, auth, tools, legal, framework). On the Career
 * site anything else at the top level is a career page (/software-engineer → /career/software-engineer),
 * so a new shared top-level route must be added here.
 */
const SHARED = new Set([
  'api', '_next', 'sso', 'login', 'register', 'welcome', 'profile', 'settings', 'saved', 'notifications',
  'applications', 'account', 'help', 'search', 'documents', 'community', 'tools', 'assistance', 'u', 'me',
  'resume', 'privacy', 'terms', 'cookie-policy', 'refund-policy', 'trajectories', 'compare', 'opportunities',
]);

const inside = (path: string, prefix: string) => path === prefix || path.startsWith(`${prefix}/`);
const firstSegment = (path: string) => path.split('/')[1] ?? '';
/** sw.js, robots.txt, icon.png, manifest.webmanifest… */
const isFile = (path: string) => /\.[a-z0-9]+$/i.test(path.split('/').pop() ?? '');

/** Which site a Host header belongs to; null when subdomains are off or the host is another one (vercel.app). */
export function siteOfHost(host: string | null | undefined, root = ROOT_DOMAIN): Site | null {
  if (!root || !host) return null;
  const h = host.toLowerCase();
  if (h === `apply.${root}`) return 'apply';
  if (h === `career.${root}`) return 'career';
  if (h === root || h === `www.${root}`) return 'main';
  return null;
}

/** Which module an internal path belongs to; null for home, account pages and the rest. */
export function moduleOfPath(internal: string): Module | null {
  if (inside(internal, '/career')) return 'career';
  if (APPLY_PREFIXES.some((p) => inside(internal, p))) return 'apply';
  return null;
}

/** Address on a site → internal page path. Idempotent: an internal path maps to itself. */
export function internalPath(site: Site | null, visible: string): string {
  if (site === 'apply') return visible === '/' ? '/apply' : visible;
  if (site !== 'career') return visible;
  if (visible === '/') return '/career';
  if (inside(visible, '/career') || isFile(visible)) return visible;
  const seg = firstSegment(visible);
  if (CAREER_SECTIONS.includes(seg)) return `/career${visible}`;
  if (SHARED.has(seg) || moduleOfPath(visible) === 'apply') return visible;
  return `/career${visible}`; // a career page: /software-engineer
}

/** Internal page path → the address it has on its own module's site. */
export function visiblePath(mod: Module, internal: string): string {
  if (mod === 'apply') return internal === '/apply' ? '/' : internal;
  if (internal === '/career') return '/';
  // /career/profile would collide with the account page /profile, so it keeps its prefix.
  if (inside(internal, '/career/profile')) return internal;
  return inside(internal, '/career') ? internal.slice('/career'.length) : internal;
}

/** https://apply.applyfields.com (http when the root has a port or is localhost: local testing only). */
export function siteOrigin(site: Site, root = ROOT_DOMAIN): string {
  const proto = root.startsWith('localhost') || /:\d+$/.test(root) ? 'http' : 'https';
  return `${proto}://${site === 'main' ? root : `${site}.${root}`}`;
}

/**
 * Link to an internal path from the site the visitor is on: a relative path when it is served here
 * (same module, or a shared page), else an absolute URL on its own site. Subdomains off → the path itself.
 */
export function siteHref(current: Site | null, internal: string, root = ROOT_DOMAIN): string {
  if (!current || !root) return internal;
  const mod = moduleOfPath(internal);
  if (!mod) {
    // Home is the main site's; everything else shared is served on every site.
    return internal === '/' && current !== 'main' ? siteOrigin('main', root) : internal;
  }
  if (mod === current) return visiblePath(mod, internal);
  return `${siteOrigin(mod, root)}${visiblePath(mod, internal)}`;
}

/** Canonical / sitemap address of an internal path (absolute when subdomains are on). */
export function canonicalUrl(internal: string, root = ROOT_DOMAIN): string {
  if (!root) return internal;
  const mod = moduleOfPath(internal);
  return mod ? `${siteOrigin(mod, root)}${visiblePath(mod, internal)}` : `${siteOrigin('main', root)}${internal}`;
}

/**
 * True only for our own sites. Guards every "come back to" URL in the sign-in / sign-out handoff,
 * so a one-time sign-in code can never be sent to another domain.
 */
export function isOwnUrl(url: string | null | undefined, root = ROOT_DOMAIN): url is string {
  if (!url || !root) return false;
  try {
    const u = new URL(url);
    return u.origin === siteOrigin('main', root) || u.origin === siteOrigin('apply', root) || u.origin === siteOrigin('career', root);
  } catch {
    return false;
  }
}

/** A post-login target that stays on this site: a path, never another origin ("//evil.com", "https://…"). */
export function safeNextPath(next: string | null | undefined, fallback = '/'): string {
  return next && next.startsWith('/') && !next.startsWith('//') && !next.startsWith('/\\') ? next : fallback;
}
