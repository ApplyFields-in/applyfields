// Run: pnpm --filter @applyfields/career-mobile check
import assert from 'node:assert/strict';

import { INTERESTS, becauseText, rankCareers } from './quiz.ts';

const all = INTERESTS.flatMap((i) => i.careers);

// Two interests that share a career → that career first, with both reasons.
const r = rankCareers(['maths', 'ai'], all);
assert.equal(r[0].slug, 'ai-ml-engineer');
assert.deepEqual(r[0].because, ['AI and robots', 'Maths and puzzles']);
assert.ok(r.length <= 6);

// Ties keep first-seen order.
assert.equal(rankCareers(['computers'], all)[0].slug, 'software-engineer');

// Careers not in the live list are dropped.
assert.deepEqual(rankCareers(['animals'], ['medical-doctor-mbbs']), []);
assert.deepEqual(rankCareers([], all), []);

// No duplicate slugs, every slug is kebab-case.
for (const i of INTERESTS) {
  assert.equal(new Set(i.careers).size, i.careers.length, i.id);
  for (const s of i.careers) assert.match(s, /^[a-z0-9]+(-[a-z0-9]+)*$/);
}

assert.equal(becauseText(['Animals']), 'Because you like animals');
assert.equal(becauseText(['A', 'B', 'C']), 'Because you like a, b and c');

console.log('quiz.check: ok');
