// Run: node --test src/lib/official-action.test.ts   (Node 22.6+ runs TypeScript directly)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { officialAction } from './official-action.ts';

const all = { apply_url: 'https://a', official_page_url: 'https://p', notification_pdf_url: 'https://n' };

test('apply link only while applications are open', () => {
  assert.deepEqual(officialAction(all, true), { href: 'https://a', label: 'Apply on official site', isApply: true });
  assert.equal(officialAction(all, false)?.label, 'Official page');
});

test('never says Apply without an application link', () => {
  assert.equal(officialAction({ ...all, apply_url: null }, true)?.label, 'Official page');
  assert.equal(officialAction({ ...all, apply_url: null, official_page_url: null }, true)?.href, 'https://n');
  assert.equal(officialAction({ apply_url: 'https://a', official_page_url: null, notification_pdf_url: null }, false), null);
});
