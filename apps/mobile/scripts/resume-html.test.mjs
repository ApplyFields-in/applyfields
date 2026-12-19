// Resume PDF page. Run: pnpm --filter @applyfields/mobile test
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { createEmptyResume } from '../../../packages/types/src/resume.ts';
import { resumeHtml } from '../src/lib/resume-html.ts';

test('fills sections that have content and skips empty ones', () => {
  const r = createEmptyResume();
  r.personal.full_name = 'Ravi <Kumar>';
  r.personal.state_code = 'TS';
  r.personal.city = 'Hyderabad';
  r.skills = ['Excel', ' ', 'Tally'];
  const html = resumeHtml(r, (c) => ({ TS: 'Telangana' })[c] ?? c);
  assert.match(html, /Ravi &lt;Kumar&gt;/);
  assert.match(html, /Hyderabad, Telangana/);
  assert.match(html, /<h2>Skills<\/h2><p>Excel, Tally<\/p>/);
  assert.doesNotMatch(html, /<h2>Experience/);
});
