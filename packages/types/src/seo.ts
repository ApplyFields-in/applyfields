/** Page titles and descriptions that fit a Google result. Self-check: node packages/types/src/seo.check.ts */

const TITLE_MAX = 65;
const DESCRIPTION_MAX = 158;

/** "MBBS" + "Eligibility & Colleges" → both when they fit with the site name after them, else the name alone. */
export function fitTitle(name: string, extra: string, siteName = 'ApplyFields'): string {
  const full = `${name} — ${extra}`;
  return `${full} · ${siteName}`.length <= TITLE_MAX ? full : name;
}

/**
 * Does this college have details of its own? Most have only a name, an address and copied text: those
 * pages stay on the site but out of Google. Same rule as hasOwnDetails in the API (sitemap list).
 */
export function hasOwnDetails(c: {
  fees_text?: string | null;
  placement_stats?: { avg_package?: unknown; highest_package?: unknown; details?: unknown } | null;
  accreditation?: { admissions_details?: unknown; cutoff_details?: unknown } | null;
}): boolean {
  const p = c.placement_stats;
  const a = c.accreditation;
  return Boolean(
    c.fees_text || p?.avg_package || p?.highest_package || p?.details || a?.admissions_details || a?.cutoff_details,
  );
}

/** One line, cut at a word so Google doesn't cut it mid-sentence for us. */
export function fitDescription(text: string): string {
  const line = text.replace(/\s+/g, ' ').trim();
  if (line.length <= DESCRIPTION_MAX) return line;
  return `${line.slice(0, DESCRIPTION_MAX).replace(/\s+\S*$/, '').replace(/[\s,;:.–—-]+$/, '')}…`;
}
