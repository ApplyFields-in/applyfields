import { describe, expect, it } from 'vitest';
import { duplicateFinder, type DuplicateCheckRow } from './duplicates.js';

const row = (id: string, over: Partial<DuplicateCheckRow> = {}): DuplicateCheckRow => ({
  id,
  title: `Title ${id}`,
  status: 'draft',
  organization_id: 'drdo',
  notification_number: null,
  ...over,
});
const found = (rows: DuplicateCheckRow[], i = 0) => duplicateFinder(rows)(rows[i]);

describe('duplicateFinder', () => {
  it('matches the same title in the same organisation, ignoring case, punctuation and spaces', () => {
    const rows = [
      row('a', { title: 'Paid Internship, TBRL  (Chandigarh)' }),
      row('b', { title: 'paid internship TBRL Chandigarh', status: 'published' }),
    ];
    expect(found(rows)).toEqual([{ id: 'b', title: rows[1].title, status: 'published', same: 'title' }]);
    expect(found(rows, 1).map((d) => d.id)).toEqual(['a']);
  });

  it('matches the same notice number even when the titles differ', () => {
    const rows = [row('a', { notification_number: 'Advt. No. 12/2026' }), row('b', { notification_number: 'ADVT NO 12-2026' })];
    expect(found(rows)).toMatchObject([{ id: 'b', same: 'number' }]);
  });

  it('lists an item once when both the number and the title match', () => {
    const same = { title: 'X', notification_number: '1/2026' };
    expect(found([row('a', same), row('b', same)])).toHaveLength(1);
  });

  it('does not match other organisations, similar titles, or empty numbers and titles', () => {
    const base = { title: 'Forest Section Officer', notification_number: '12/2026' };
    expect(
      found([
        row('a', base),
        row('b', { ...base, organization_id: 'appsc' }),
        row('c', { title: 'Forest Beat Officer', notification_number: '13/2026' }),
      ]),
    ).toEqual([]);
    expect(found([row('a', { title: ' ', notification_number: '-' }), row('b', { title: '', notification_number: '' })])).toEqual([]);
  });

  it('keeps Telugu and Hindi titles apart (vowel signs count)', () => {
    expect(found([row('a', { title: 'కర' }), row('b', { title: 'కిర' })])).toEqual([]);
  });
});
