// Application tracker stages. Run: pnpm --filter @applyfields/mobile test
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { nextStage, validDate } from '../src/lib/tracker.ts';

test('"Move to" walks the pipeline and stops at the end', () => {
  assert.equal(nextStage('saved'), 'planning');
  assert.equal(nextStage('applied'), 'exam_interview');
  assert.equal(nextStage('exam_interview'), 'selected');
  for (const end of ['selected', 'rejected', 'completed']) assert.equal(nextStage(end), null, end);
});

test('exam date: blank or a real YYYY-MM-DD date', () => {
  assert.ok(validDate(''));
  assert.ok(validDate('2027-02-28'));
  assert.ok(!validDate('2027-02-30'));
  assert.ok(!validDate('28-02-2027'));
  assert.ok(!validDate('2027-2-8'));
});
