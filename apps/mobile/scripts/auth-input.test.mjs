// Sign-up / reset form checks. Run: pnpm --filter @applyfields/mobile test
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { normalizeIdentifier, passwordProblem } from '../src/lib/auth-input.ts';

test('emails are lower-cased; Indian numbers become +91XXXXXXXXXX', () => {
  assert.equal(normalizeIdentifier('  Ravi@Example.COM '), 'ravi@example.com');
  assert.equal(normalizeIdentifier('98765 43210'), '+919876543210');
  assert.equal(normalizeIdentifier('09876543210'), '+919876543210');
  assert.equal(normalizeIdentifier('919876543210'), '+919876543210');
  assert.equal(normalizeIdentifier('+1 415-555-0100'), '+14155550100');
});

test('anything else is refused', () => {
  for (const bad of ['', 'ravi@', '12345', '5876543210', 'hello']) assert.equal(normalizeIdentifier(bad), null, bad);
});

test('password rules match the website', () => {
  assert.equal(passwordProblem('Abcdef1!'), null);
  assert.equal(passwordProblem('abcdefgh'), 'Password needs an uppercase letter, a number, a symbol.');
  assert.match(passwordProblem('Ab1!'), /8 characters/);
});
