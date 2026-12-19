// Eligibility checker input. Run: pnpm --filter @applyfields/mobile test
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { highestLevel, parseDob, showDob } from '../src/lib/eligibility.ts';

const today = new Date('2026-12-13T00:00:00Z');

test('DD/MM/YYYY and YYYY-MM-DD become YYYY-MM-DD', () => {
  assert.equal(parseDob('5/3/2001', today), '2001-03-05');
  assert.equal(parseDob('05-03-2001', today), '2001-03-05');
  assert.equal(parseDob('2001-03-05T00:00:00Z', today), '2001-03-05');
  assert.equal(showDob('2001-03-05'), '05/03/2001');
});

test('impossible or future dates are refused', () => {
  for (const bad of ['31/02/2001', '1/13/2001', '01/01/2030', '2001', '', '01/01/1850']) {
    assert.equal(parseDob(bad, today), null, bad);
  }
});

test('highest known qualification wins', () => {
  assert.equal(highestLevel(['10th', 'graduate', '12th']), 'graduate');
  assert.equal(highestLevel(['phd_unknown']), '');
});
