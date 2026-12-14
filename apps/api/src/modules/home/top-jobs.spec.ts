import type { OpportunityCard } from '@applyfields/types';
import { pickTopJobs, type TopJobInput } from './top-jobs.js';

let n = 0;
function job(
  org: string | { slug: string; name: string; short_name: string | null },
  over: Partial<OpportunityCard> = {},
): TopJobInput {
  n += 1;
  const o = typeof org === 'string' ? { slug: org, name: org.toUpperCase(), short_name: org.toUpperCase() } : org;
  return {
    org: o,
    card: {
      slug: `j${n}`,
      type: 'govt_job',
      title: `Post ${n}`,
      organization: o.name,
      location: 'All India',
      qualification: 'Graduate',
      vacancies: null,
      last_date: null,
      days_left: null,
      tags: [],
      ...over,
    },
  };
}
const slugs = (cards: OpportunityCard[]) => cards.map((c) => c.slug);

describe('pickTopJobs', () => {
  it('drops walk-in, JRF, apprentice and contract posts', () => {
    const rows = [
      job('drdo', { title: 'Walk-in Interview: Junior Research Fellow' }),
      job('drdo', { title: 'JRF in Physics' }),
      job('npcil', { title: 'Trade Apprentice 2026' }),
      job('isro', { title: 'Engineer on contract basis' }),
      job('ssc', { title: 'Combined Graduate Level 2026' }),
    ];
    expect(slugs(pickTopJobs(rows))).toEqual([rows[4].card.slug]);
  });

  it('ranks national before state before other organisations', () => {
    const rows = [job('cdsco'), job('appsc'), job('ssc')];
    expect(slugs(pickTopJobs(rows))).toEqual([rows[2], rows[1], rows[0]].map((r) => r.card.slug));
  });

  it('matches India Post by name when short_name is null', () => {
    const rows = [job('cdsco'), job({ slug: 'dop', name: 'India Post', short_name: null })];
    expect(pickTopJobs(rows)[0].slug).toBe(rows[1].card.slug);
  });

  it('treats any state PSC or SSB as state rank', () => {
    const rows = [job('cdsco'), job('mppsc'), job('punjab-sssb')];
    expect(slugs(pickTopJobs(rows))).toEqual([rows[1], rows[2], rows[0]].map((r) => r.card.slug));
  });

  it('sorts by last date soonest, no date last, then more posts', () => {
    const late = job('ssc', { last_date: '2027-02-01' });
    const none = job('upsc');
    const soon = job('isro', { last_date: '2027-01-10' });
    const bigNone = job('rrb', { vacancies: 9000 });
    expect(slugs(pickTopJobs([late, none, soon, bigNone]))).toEqual(
      [soon, late, bigNone, none].map((r) => r.card.slug),
    );
  });

  it('keeps input order (newest first) when nothing else differs', () => {
    const rows = [job('ssc'), job('upsc'), job('isro')];
    expect(slugs(pickTopJobs(rows))).toEqual(rows.map((r) => r.card.slug));
  });

  it('caps two jobs per organisation', () => {
    const rows = [job('drdo'), job('drdo'), job('drdo'), job('cdsco')];
    expect(slugs(pickTopJobs(rows))).toEqual([rows[0], rows[1], rows[3]].map((r) => r.card.slug));
  });

  it('returns at most the limit', () => {
    const rows = ['ssc', 'upsc', 'isro', 'drdo', 'sbi', 'ibps', 'lic', 'rrb'].map((s) => job(s));
    expect(pickTopJobs(rows)).toHaveLength(6);
    expect(pickTopJobs(rows, 3)).toHaveLength(3);
  });
});
