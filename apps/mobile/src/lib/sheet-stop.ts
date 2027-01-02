/**
 * Where a let-go sheet lands. A quick swipe (short in time, or still fast at the end) moves one stop that way;
 * a slow drag goes to the nearest stop. `from` = height on screen at the start, `dy` = finger travel, `vy` = its
 * last speed in px/ms (down is plus), `stops` = the heights it may rest at, smallest first.
 */
export function sheetStop(from: number, dy: number, ms: number, vy: number, stops: number[]): number {
  if (Math.abs(dy) > 16 && (ms < 300 || vy * Math.sign(dy) > 0.5)) {
    return dy < 0 ? (stops.find((s) => s > from + 1) ?? stops[stops.length - 1]) : (stops.findLast((s) => s < from - 1) ?? stops[0]);
  }
  return stops.reduce((best, s) => (Math.abs(s - (from - dy)) < Math.abs(best - (from - dy)) ? s : best));
}
