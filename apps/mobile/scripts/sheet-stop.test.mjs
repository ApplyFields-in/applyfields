import assert from 'node:assert/strict';
import { test } from 'node:test';

import { sheetStop } from '../src/lib/sheet-stop.ts';

const stops = [0, 500, 800]; // closed, half, full

test('a slow drag goes to the nearest stop', () => {
  assert.equal(sheetStop(500, -200, 900, 0, stops), 800);
  assert.equal(sheetStop(500, -100, 900, 0, stops), 500);
  assert.equal(sheetStop(800, 250, 900, 0, stops), 500);
  assert.equal(sheetStop(500, 300, 900, 0, stops), 0);
});

test('a quick swipe moves exactly one stop', () => {
  assert.equal(sheetStop(500, -40, 90, 0, stops), 800);
  assert.equal(sheetStop(800, 40, 90, 0, stops), 500);
  assert.equal(sheetStop(800, 600, 200, 3, stops), 500);
  assert.equal(sheetStop(500, 60, 700, 0.9, stops), 0); // slow start, fast end
});

test('a tiny wobble and a swipe past the last stop stay put', () => {
  assert.equal(sheetStop(500, -8, 40, -2, stops), 500);
  assert.equal(sheetStop(800, -60, 90, -1, stops), 800);
  assert.equal(sheetStop(500, 300, 90, 3, [500, 800]), 500); // may not close
});
