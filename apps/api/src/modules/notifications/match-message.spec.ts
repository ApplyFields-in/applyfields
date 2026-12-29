import { describe, expect, it } from 'vitest';
import { matchMessage } from './notifications.service.js';

const job = (title: string, name: string, short_name: string | null = null) => ({
  id: title,
  slug: 'a-job',
  type: 'govt_job' as const,
  title,
  organizations: { name, short_name },
});
const cgl = job('Combined Graduate Level Examination, 2026', 'Staff Selection Commission', 'SSC');
const other = job('Project Associate', 'CSIR-NAL');

describe('matchMessage (9 am "jobs you qualify for")', () => {
  it('mentions preparation when the one job has a guide, and still opens the job page', () => {
    const n = matchMessage([cgl]);
    expect(n.body).toBe('Combined Graduate Level Examination, 2026. Tap to check eligibility and how to prepare.');
    expect(n.link).toBe('/jobs/a-job');
  });

  it('says nothing about preparation without a guide, or for several jobs', () => {
    expect(matchMessage([other]).body).toBe('Project Associate');
    expect(matchMessage([cgl, other]).body).toBe('Combined Graduate Level Examination, 2026, Project Associate');
  });
});
