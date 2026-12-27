import type { ScrapeSourceItem } from '@applyfields/types';

/** Which list a site belongs to on the Scrapers page. */
export type SiteGroup = 'attention' | 'working' | 'off';

export interface SiteStatus {
  group: SiteGroup;
  label: string;
  /** What the reviewer should do. Only for sites that need attention. */
  fix?: string;
}

const BLOCKED_FIX =
  'Open the site yourself. If it loads for you, it is only blocking our server: add its jobs by hand for now.';

// First match wins. The text comes from the scraper: "ConnectTimeout: timed out",
// "Client error '403 Forbidden' for url …", "7 notice(s) failed. First: PermissionError: robots.txt …".
const REASONS: [RegExp, string, string][] = [
  [/robots\.txt/i, 'Site doesn’t allow bots', 'Add its jobs by hand. A developer can turn this site off.'],
  [/\b429\b/, 'Too many requests', 'Nothing to do. It tries again at the next check.'],
  [/\b(401|403)\b|forbidden/i, 'Site is blocking us', BLOCKED_FIX],
  [/\b(404|410)\b|not found/i, 'Page has moved', 'Open the site, find its new notices page and send the link to a developer.'],
  [/\b5\d\d (internal|bad|service|gateway)|server error/i, 'Site is down', 'Usually fixes itself. Look again tomorrow.'],
  [/certificate|ssl|tls/i, 'Site has a security certificate problem', 'Tell a developer. Add its jobs by hand until then.'],
  [/not return a valid pdf/i, 'Notice link isn’t a PDF', 'Open the site and add the notice by hand.'],
  [/time(d)? ?out|unreachable|refused|reset|disconnected|getaddrinfo|name or service|connect/i, 'Site isn’t answering our server', BLOCKED_FIX],
];

export function explainError(error: string | null | undefined): { label: string; fix: string } | null {
  const hit = REASONS.find(([pattern]) => pattern.test(error ?? ''));
  return hit ? { label: hit[1], fix: hit[2] } : null;
}

export function siteStatus(s: ScrapeSourceItem): SiteStatus {
  if (!s.is_active) return { group: 'off', label: 'Turned off' };
  const run = s.latest_run;
  if (s.health === 'failing') {
    const why = explainError(run?.error);
    return {
      group: 'attention',
      label: why?.label ?? 'Last check failed',
      fix: why?.fix ?? 'Open History and send the error to a developer.',
    };
  }
  if (run?.status === 'partial') {
    const count = /^(\d+) notice/.exec(run.error ?? '')?.[1];
    const why = explainError(run.error);
    return {
      group: 'attention',
      label: `${count ?? 'Some'} notice${count === '1' ? '' : 's'} couldn’t be read${why ? `: ${why.label.toLowerCase()}` : ''}`,
      fix: why?.fix ?? 'Open the site and check that nothing new is missing.',
    };
  }
  if (s.health === 'stale')
    return { group: 'attention', label: 'Not checked on time', fix: 'Press Check now. If it stays like this, tell a developer.' };
  if (!s.last_run_at) return { group: 'working', label: 'Waiting for its first check' };
  return { group: 'working', label: 'Working' };
}
