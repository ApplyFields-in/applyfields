// Run: pnpm --filter @applyfields/admin-mobile check
import assert from 'node:assert/strict';

import type { ReviewDetail } from '@applyfields/types';

import { applyQuickEdit, toInput, toQuickEdit } from './opportunity.ts';

const detail = {
  id: 'o1',
  title: 'SSC CGL 2026',
  type: 'govt_job',
  category: 'central_govt',
  organization: { id: 'org1', name: 'SSC', short_name: 'SSC', level: 'central' },
  notification_number: null,
  summary: 'Combined Graduate Level',
  state_codes: ['ALL'],
  districts: [],
  vacancies_total: 1200,
  fee_text: '₹100',
  application_start: '2026-12-01',
  application_end: null,
  links: { notification_pdf_url: 'https://ssc.gov.in/a.pdf', official_page_url: null, apply_url: null, official_website: null },
  source: { url: 'https://ssc.gov.in' },
  field_status: { fee_text: 'verified' },
  eligibility: [
    { id: 'e1', post_id: null, age_min: 18, age_max: 32, qualification_level: 'graduate', qualification_streams: [], other_conditions: ['x'] },
    { id: 'e2', post_id: 'p1', age_min: 20, age_max: 30 },
  ],
  posts: [{ id: 'p1', name: 'Inspector', vacancies_total: 10, vacancies_by_category: { GEN: 5 }, pay_level: '7', salary_min: 1, salary_max: 2, salary_text: null }],
  dates: [{ id: 'd1', kind: 'exam_date', date: '2027-01-10', end_date: null, is_tentative: true, note: null }],
} as unknown as ReviewDetail;

// Saved draft → PUT body: whole-notification eligibility only, no ids or read-only post fields, links flattened.
const base = toInput(detail);
assert.equal(base.organization_id, 'org1');
assert.equal(base.notification_pdf_url, 'https://ssc.gov.in/a.pdf');
assert.equal(base.source_url, 'https://ssc.gov.in');
assert.deepEqual(base.eligibility?.other_conditions, ['x']);
assert.ok(!('id' in (base.eligibility ?? {})) && !('post_id' in (base.eligibility ?? {})));
assert.deepEqual(base.posts, [{ id: 'p1', name: 'Inspector', vacancies_total: 10, pay_level: '7', salary_text: null }]);
assert.deepEqual(base.dates, detail.dates);

// Untouched form → same body back (nothing the phone does not show is lost).
const same = applyQuickEdit(base, toQuickEdit(base));
assert.ok('input' in same);
assert.deepEqual(same.input, base);

// Edits land, blanks become null, other eligibility fields survive an age change.
const edited = applyQuickEdit(base, { ...toQuickEdit(base), application_end: ' 2026-12-31 ', fee_text: '  ', age_max: '35' });
assert.ok('input' in edited);
assert.equal(edited.input.application_end, '2026-12-31');
assert.equal(edited.input.fee_text, null);
assert.equal(edited.input.eligibility?.age_max, 35);
assert.equal(edited.input.eligibility?.qualification_level, 'graduate');

// No eligibility saved and no ages typed → stays null; ages typed → a fresh eligibility.
const noElig = { ...base, eligibility: null };
const keep = applyQuickEdit(noElig, toQuickEdit(noElig));
assert.ok('input' in keep && keep.input.eligibility === null);
const fresh = applyQuickEdit(noElig, { ...toQuickEdit(noElig), age_min: '21' });
assert.ok('input' in fresh && fresh.input.eligibility?.age_min === 21 && fresh.input.eligibility.gender === 'any');

// Bad input is refused with a message.
const bad = (patch: object) => applyQuickEdit(base, { ...toQuickEdit(base), ...patch });
assert.deepEqual(bad({ title: ' ' }), { error: 'Title is required.' });
assert.ok('error' in bad({ application_end: '31/12/2026' }));
assert.ok('error' in bad({ apply_url: 'ssc.gov.in' }));
assert.ok('error' in bad({ vacancies_total: '12a' }));
assert.ok('error' in bad({ age_min: '40', age_max: '30' }));

console.log('opportunity.check: ok');
