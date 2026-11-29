import { expect, it } from 'vitest';
import * as shared from '@applyfields/types';
import { counterFeePaise } from './counter-fee.js';

it('counter fee: ₹5 under ₹50, ₹10 from ₹50 up', () => {
  expect(counterFeePaise(0)).toBe(500);
  expect(counterFeePaise(4999)).toBe(500); // ₹49.99
  expect(counterFeePaise(5000)).toBe(1000); // exactly ₹50
  expect(counterFeePaise(25000)).toBe(1000);
});

it('API copy matches @applyfields/types (checkout shows the same fee the API charges)', () => {
  for (const paise of [0, 100, 4999, 5000, 5001, 10000, 999999]) {
    expect(counterFeePaise(paise)).toBe(shared.counterFeePaise(paise));
  }
});
