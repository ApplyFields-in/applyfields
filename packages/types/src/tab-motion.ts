/**
 * Bottom bar motion rules for all four apps (each app's components/tab-motion.tsx), kept free of
 * React Native so apps/mobile/scripts/tab-motion.test.mjs can run them.
 * - The bar hides while you scroll down, and comes back as soon as you scroll up or reach the top.
 * - A sideways swipe on a tab screen moves to the tab next to it.
 */

/** Within this many px of the top the bar always shows. */
export const BAR_EDGE = 24;
/** How far you scroll one way before the bar reacts (so a jittery finger doesn't flicker it). */
export const BAR_TRAVEL = 24;
/** A swipe changes tab past this distance, or with a flick at least this fast (px/s). */
export const SWIPE_DISTANCE = 60;
export const SWIPE_VELOCITY = 500;

/** lastY = previous offset; anchorY = where the current scroll direction started. */
export type ScrollTrack = { lastY: number; anchorY: number };
export const START_TRACK: ScrollTrack = { lastY: 0, anchorY: 0 };

export function trackScroll(
  t: ScrollTrack,
  y: number,
  viewport: number,
  content: number,
): { track: ScrollTrack; bar: 'show' | 'hide' | null } {
  if (y <= BAR_EDGE) return { track: { lastY: y, anchorY: y }, bar: 'show' };
  // iOS bounces past the end and springs back up: that is not the person scrolling up.
  if (y + viewport > content) return { track: t, bar: null };
  const dir = Math.sign(y - t.lastY);
  const wasDir = Math.sign(t.lastY - t.anchorY);
  const anchorY = dir !== 0 && dir !== wasDir ? t.lastY : t.anchorY;
  const moved = y - anchorY;
  return {
    track: { lastY: y, anchorY },
    bar: moved > BAR_TRAVEL ? 'hide' : moved < -BAR_TRAVEL ? 'show' : null,
  };
}

/** Tab index a sideways swipe lands on (finger left = next tab), or null to stay. */
export function swipeTarget(index: number, count: number, dx: number, vx: number): number | null {
  const fast = Math.abs(vx) >= SWIPE_VELOCITY;
  if (Math.abs(dx) < SWIPE_DISTANCE && !fast) return null;
  // Dragged one way, then flicked back the other way: the person changed their mind.
  if (fast && Math.sign(vx) !== Math.sign(dx)) return null;
  const next = dx < 0 ? index + 1 : index - 1;
  return next >= 0 && next < count ? next : null;
}
