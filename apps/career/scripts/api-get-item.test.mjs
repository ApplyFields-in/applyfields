// A slow or sleeping API must never look like "this page doesn't exist" (404): people leave and Google drops the page.
// src/lib/api.ts is the same file in apps/web (shared-copies.test.mjs), so this covers both sites.
// Run: pnpm --filter @applyfields/career test
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { registerHooks } from 'node:module';
import { after, before, test } from 'node:test';

const answers = { '/ok': [200, '{"slug":"ok"}'], '/gone': [404, '{}'], '/crash': [500, '{}'], '/busy': [429, '{}'] };
let calls = 0;
const server = createServer((req, res) => {
  calls++;
  const [status, body] = answers[req.url.replace('/api/v1', '')];
  res.writeHead(status, { 'content-type': 'application/json' }).end(body);
});
let apiGetItem;

// Next finds '@applyfields/types/src/x' and './i18n/x' without an extension; plain Node needs the '.ts'.
registerHooks({
  resolve: (name, context, next) => next(/^(@applyfields\/types\/src|\.\/i18n)\/[\w-]+$/.test(name) ? `${name}.ts` : name, context),
});

before(async () => {
  await new Promise((done) => server.listen(0, done));
  process.env.NEXT_PUBLIC_API_URL = `http://localhost:${server.address().port}/api/v1`;
  ({ apiGetItem } = await import('../src/lib/api.ts'));
});
after(() => server.close());

test('returns the item', async () => assert.deepEqual(await apiGetItem('/ok'), { slug: 'ok' }));
test('a real 404 is null, so the page shows Not Found', async () => assert.equal(await apiGetItem('/gone'), null));
test('API error throws, so the page shows "try again"', () => assert.rejects(apiGetItem('/crash'), /did not answer/));
test('rate limit throws', () => assert.rejects(apiGetItem('/busy'), /did not answer/));
// Next runs generateMetadata again to draw the error screen: asking again would double a 20 s wait.
test('right after a failure it throws without asking again, then asks again', async (t) => {
  await assert.rejects(apiGetItem('/crash'));
  const before = calls;
  await assert.rejects(apiGetItem('/crash'), /did not answer/);
  assert.equal(calls, before);
  const now = Date.now();
  t.mock.method(Date, 'now', () => now + 2500);
  await assert.rejects(apiGetItem('/crash'));
  assert.equal(calls, before + 1);
});
test('no answer at all throws', async () => {
  server.closeAllConnections();
  await new Promise((done) => server.close(done));
  await assert.rejects(apiGetItem('/ok'), /did not answer/);
});
