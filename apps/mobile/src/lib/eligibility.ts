/** Options and input parsing for the eligibility checker. Pure, so scripts/eligibility.test.mjs can run it. */

/** Lowest to highest; the API's education level ids. */
export const EDUCATION_LEVELS = [
  { value: '10th', label: '10th' },
  { value: '12th', label: '12th' },
  { value: 'diploma', label: 'Diploma' },
  { value: 'graduate', label: 'Graduate' },
  { value: 'post_graduate', label: 'Post-graduate' },
] as const;

export const CATEGORIES = [
  { value: 'GEN', label: 'General' },
  { value: 'OBC', label: 'OBC' },
  { value: 'SC', label: 'SC' },
  { value: 'ST', label: 'ST' },
  { value: 'EWS', label: 'EWS' },
] as const;

/** The highest of the saved education levels the checker knows, or ''. */
export function highestLevel(levels: string[]): string {
  const order: string[] = EDUCATION_LEVELS.map((l) => l.value);
  return levels.filter((l) => order.includes(l)).sort((a, b) => order.indexOf(b) - order.indexOf(a))[0] ?? '';
}

/**
 * Date of birth typed as DD/MM/YYYY (also - or . between) or the API's YYYY-MM-DD → YYYY-MM-DD,
 * or null when it is not a real date in the past.
 */
export function parseDob(raw: string, today = new Date()): string | null {
  const t = raw.trim();
  const m = /^(\d{1,2})[/.-](\d{1,2})[/.-](\d{4})$/.exec(t) ?? /^(\d{4})-(\d{2})-(\d{2})/.exec(t);
  if (!m) return null;
  const [d, mo, y] = m[1].length === 4 ? [+m[3], +m[2], +m[1]] : [+m[1], +m[2], +m[3]];
  const date = new Date(Date.UTC(y, mo - 1, d));
  if (date.getUTCDate() !== d || date.getUTCMonth() !== mo - 1 || date > today || y < 1900) return null;
  return `${y}-${String(mo).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
}

/** YYYY-MM-DD → DD/MM/YYYY for the input box. */
export const showDob = (iso: string) => (iso ? iso.slice(0, 10).split('-').reverse().join('/') : '');
