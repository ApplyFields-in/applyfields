// Bottom bar hide-on-scroll and swipe-between-tabs rules. Run: pnpm --filter @applyfields/mobile test
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { BAR_TRAVEL, START_TRACK, swipeTarget, trackScroll } from '../../../packages/types/src/tab-motion.ts';

/** Feed a run of scroll offsets (viewport 800, content 5000); returns the last non-null bar decision. */
function scroll(offsets, track = START_TRACK) {
  let bar = null;
  for (const y of offsets) {
    const r = trackScroll(track, y, 800, 5000);
    track = r.track;
    bar = r.bar ?? bar;
  }
  return { bar, track };
}

test('scrolling down hides the bar, scrolling up brings it back', () => {
  assert.equal(scroll([0, 40, 80, 120]).bar, 'hide');
  const down = scroll([0, 100, 200, 300]);
  assert.equal(scroll([290, 270, 250], down.track).bar, 'show');
});

test('a slow scroll still counts once it has travelled far enough', () => {
  const steps = Array.from({ length: 40 }, (_, i) => 30 + i * 2); // 2 px per event
  assert.equal(scroll(steps).bar, 'hide');
});

test('small jitters do not flicker the bar', () => {
  const down = scroll([0, 100, 200, 300]);
  const r = scroll([300 - (BAR_TRAVEL - 4), 300], down.track);
  assert.equal(r.bar, null, 'moved back less than the travel distance');
});

test('the bar always shows at the top and during pull-to-refresh', () => {
  const down = scroll([0, 100, 200, 300]);
  assert.equal(trackScroll(down.track, 10, 800, 5000).bar, 'show');
  assert.equal(trackScroll(down.track, -60, 800, 5000).bar, 'show');
});

test('the iOS bounce past the end is ignored', () => {
  const down = scroll([0, 1000, 2000, 4200]);
  assert.equal(trackScroll(down.track, 4260, 800, 5000).bar, null);
});

test('a sideways swipe moves one tab: finger left = next, right = previous', () => {
  assert.equal(swipeTarget(0, 4, -80, -100), 1);
  assert.equal(swipeTarget(2, 4, 80, 100), 1);
  assert.equal(swipeTarget(1, 4, -20, -900), 2, 'a quick flick is enough');
});

test('short or reversed swipes, and swipes past the ends, stay put', () => {
  assert.equal(swipeTarget(1, 4, -30, -100), null, 'too short and too slow');
  assert.equal(swipeTarget(1, 4, -90, 700), null, 'dragged left, flicked back right');
  assert.equal(swipeTarget(0, 4, 120, 800), null, 'no tab before the first');
  assert.equal(swipeTarget(3, 4, -120, -800), null, 'no tab after the last');
});
