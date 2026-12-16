// Run: node --test src/lib/sites.test.ts   (Node 22.6+ runs TypeScript directly)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { canonicalUrl, internalPath, isOwnUrl, safeNextPath, siteHref, siteOfHost, siteOrigin, visiblePath } from './sites.ts';

const R = 'applyfields.com';

test('host → site', () => {
  assert.equal(siteOfHost('apply.applyfields.com', R), 'apply');
  assert.equal(siteOfHost('APPLY.applyfields.com', R), 'apply');
  assert.equal(siteOfHost('career.applyfields.com', R), null); // career is its own app (apps/career)
  assert.equal(siteOfHost('applyfields.com', R), 'main');
  assert.equal(siteOfHost('www.applyfields.com', R), 'main');
  assert.equal(siteOfHost('applyfields-web-two.vercel.app', R), null);
  assert.equal(siteOfHost('apply.applyfields.com', ''), null); // subdomains off
  assert.equal(siteOfHost('apply.localhost:3000', 'localhost:3000'), 'apply');
});

test('address → internal page', () => {
  assert.equal(internalPath('apply', '/'), '/apply');
  assert.equal(internalPath('apply', '/jobs/ssc-cgl'), '/jobs/ssc-cgl');
  assert.equal(internalPath('main', '/jobs'), '/jobs');
  assert.equal(internalPath(null, '/'), '/');
});

test('internal page → address on its site', () => {
  assert.equal(visiblePath('apply', '/apply'), '/');
  assert.equal(visiblePath('apply', '/jobs/x'), '/jobs/x');
});

test('links between sites', () => {
  assert.equal(siteHref('main', '/jobs', R), 'https://apply.applyfields.com/jobs');
  assert.equal(siteHref('apply', '/jobs', R), '/jobs');
  assert.equal(siteHref('apply', '/apply', R), '/');
  assert.equal(siteHref('apply', '/saved', R), '/saved'); // shared page stays on this site
  assert.equal(siteHref('apply', '/', R), 'https://applyfields.com'); // Home is the main site
  assert.equal(siteHref(null, '/jobs', R), '/jobs'); // off: unchanged
  assert.equal(siteHref('main', '/jobs', ''), '/jobs');
  assert.equal(siteHref('main', '/jobs', 'localhost:3000'), 'http://apply.localhost:3000/jobs');
});

test('canonical addresses', () => {
  assert.equal(canonicalUrl('/jobs/x', R), 'https://apply.applyfields.com/jobs/x');
  assert.equal(canonicalUrl('/terms', R), 'https://applyfields.com/terms');
  assert.equal(canonicalUrl('/jobs/x', ''), '/jobs/x');
});

test('sign-in handoff only returns to our own sites', () => {
  assert.ok(isOwnUrl('https://apply.applyfields.com/jobs?x=1', R));
  assert.ok(!isOwnUrl('https://career.applyfields.com/', R)); // separate app, signs in via /sso handoff
  assert.ok(isOwnUrl('https://applyfields.com/', R));
  assert.ok(!isOwnUrl('https://evil.com/?applyfields.com', R));
  assert.ok(!isOwnUrl('https://apply.applyfields.com.evil.com/', R));
  assert.ok(!isOwnUrl('https://evilapplyfields.com/', R));
  assert.ok(!isOwnUrl('http://apply.applyfields.com/', R)); // not https
  assert.ok(!isOwnUrl('https://partners.applyfields.com/', R)); // other portals use their own flow
  assert.ok(!isOwnUrl('javascript:alert(1)', R));
  assert.ok(!isOwnUrl('https://apply.applyfields.com/', '')); // off
});

test('post-login target stays on this site', () => {
  assert.equal(safeNextPath('/saved'), '/saved');
  assert.equal(safeNextPath('/sso/out?to=https%3A%2F%2Fapply.applyfields.com%2F'), '/sso/out?to=https%3A%2F%2Fapply.applyfields.com%2F');
  assert.equal(safeNextPath('https://evil.com'), '/');
  assert.equal(safeNextPath('//evil.com'), '/');
  assert.equal(safeNextPath('/\\evil.com'), '/');
  assert.equal(safeNextPath(null), '/');
});

test('a root with a port (local testing) uses http', () => {
  assert.equal(siteOrigin('apply', 'localtest.me:3000'), 'http://apply.localtest.me:3000');
  assert.equal(siteOrigin('main', 'applyfields.com'), 'https://applyfields.com');
});
