import type { OpportunityCard } from '@applyfields/types';

/**
 * "Top government jobs" on the home page: reputed organisations first.
 * Rank lists are matched (lowercase) against an organisation's slug, short name or name.
 * Changing who counts as "top" is a code edit here; no database column.
 */
const NATIONAL = new Set([
  'upsc', 'ssc', 'isro', 'drdo', 'rbi', 'sbi', 'ibps', 'rrb', 'lic', 'npcil', 'barc',
  'india post', 'indiapost', 'india-post', 'ongc', 'ntpc', 'iocl', 'bhel', 'bel',
  'coal-india', 'coal india', 'powergrid', 'hpcl',
]);
const STATE = new Set(['appsc', 'tspsc', 'tgpsc', 'ap-police', 'ts-police', 'ap-dsc', 'aphc', 'tshc']);

/** Short-term or non-headline posts: they stay on /jobs, just not on the home page. */
const NOT_HEADLINE = /walk[- ]?in|\b(jrf|srf)\b|research fellow|apprentice|contract|\bintern(ship)?\b|consultant|young professional/i;

const PER_ORG = 2;

export interface TopJobInput {
  card: OpportunityCard;
  org: { slug: string; name: string; short_name: string | null };
}

function rank({ slug, name, short_name }: TopJobInput['org']): number {
  const keys = [slug, name, short_name ?? ''].map((k) => k.toLowerCase());
  if (keys.some((k) => NATIONAL.has(k))) return 1;
  if (keys.some((k) => STATE.has(k)) || /psc$|sssb|sssc/.test(slug)) return 2;
  return 3;
}

/** Rows arrive newest first; that order is the last tie-break (Array.sort is stable). */
export function pickTopJobs(rows: TopJobInput[], limit = 6): OpportunityCard[] {
  const ranked = rows
    .filter((r) => !NOT_HEADLINE.test(r.card.title))
    .map((r) => ({ ...r, rank: rank(r.org) }))
    .sort(
      (a, b) =>
        a.rank - b.rank ||
        (a.card.last_date ?? '9999').localeCompare(b.card.last_date ?? '9999') ||
        (b.card.vacancies ?? -1) - (a.card.vacancies ?? -1),
    );

  const perOrg = new Map<string, number>();
  const picked: OpportunityCard[] = [];
  for (const r of ranked) {
    const used = perOrg.get(r.org.slug) ?? 0;
    if (used >= PER_ORG) continue;
    perOrg.set(r.org.slug, used + 1);
    picked.push(r.card);
    if (picked.length === limit) break;
  }
  return picked;
}
