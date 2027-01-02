import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readLocale, saveLocale } from './locale-store.ts';

const written: string[] = [];
const local = new Map<string, string>();
Object.assign(globalThis, {
  localStorage: {
    getItem: (k: string) => local.get(k) ?? null,
    setItem: (k: string, v: string) => void local.set(k, v),
    removeItem: (k: string) => void local.delete(k),
  },
  document: {
    get cookie() {
      return written.length ? `theme=x; ${written.at(-1)!.split(';')[0]}` : '';
    },
    set cookie(v: string) {
      written.push(v);
    },
  },
});

test('the language is kept for a year only when remembering is allowed', () => {
  assert.equal(readLocale(), null);
  saveLocale('te', true);
  assert.match(written.at(-1)!, /max-age=31536000/);
  assert.equal(local.get('applyfields_locale'), 'te');

  saveLocale('te', false); // "Only needed" chosen later: still Telugu now, forgotten when the browser closes
  assert.doesNotMatch(written.at(-1)!, /max-age/);
  assert.equal(local.size, 0);
  assert.equal(readLocale(), 'te');
});

test('a language saved before this file existed is still read, and junk is ignored', () => {
  written.length = 0;
  local.set('applyfields_locale', 'hi');
  assert.equal(readLocale(), 'hi');
  local.set('applyfields_locale', 'xx');
  assert.equal(readLocale(), null);
});
