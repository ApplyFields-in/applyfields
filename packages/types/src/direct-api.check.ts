// Run: node packages/types/src/direct-api.check.ts
import assert from 'node:assert/strict';
import { directApiBase } from './direct-api.ts';

const big = 'A'.repeat(4_000_001);
const live = 'https://applyfields.onrender.com/api/v1';

assert.equal(directApiBase(undefined, live, 'applyfields.com'), null);
assert.equal(directApiBase('{}', live, 'applyfields.com'), null);
assert.equal(directApiBase(big, live, undefined), null); // server code
assert.equal(directApiBase(big, undefined, 'localhost'), null); // never the live API from a laptop
for (const env of [live, `${live}/`, 'https://applyfields.onrender.com', 'https://applyfields.onrender.com/', undefined, '']) {
  assert.equal(directApiBase(big, env, 'applyfields.com'), live);
}
console.log('direct-api ok');
