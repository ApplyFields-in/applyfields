import type { PossibleDuplicate } from '@applyfields/types';

export type DuplicateCheckRow = {
  id: string;
  title: string;
  status: PossibleDuplicate['status'];
  organization_id: string;
  notification_number: string | null;
};

/** Upper/lower case, punctuation and spacing don't matter: "Advt. No. 12/2026" = "advt no 12 2026". */
const norm = (s: string | null) =>
  (s ?? '')
    .toLowerCase()
    .replace(/[^\p{L}\p{M}\p{N}]+/gu, ' ')
    .trim();

/**
 * Possible duplicates: same organisation AND (same notice number OR same title).
 * Only a warning, never an automatic reject: two different notices can share a title
 * (e.g. LIC's generalist and specialist PDFs).
 * ponytail: exact match after clean-up. Near-matches were left out on purpose, they flagged
 * different jobs (Forest Section Officer / Forest Beat Officer).
 */
export function duplicateFinder(rows: DuplicateCheckRow[]) {
  const groups = new Map<string, DuplicateCheckRow[]>();
  const keys = (r: DuplicateCheckRow) =>
    (
      [
        ['number', norm(r.notification_number)],
        ['title', norm(r.title)],
      ] as const
    )
      .filter(([, value]) => value)
      .map(([same, value]) => ({ same, key: `${r.organization_id}|${same}|${value}` }));

  for (const r of rows)
    for (const { key } of keys(r)) {
      const group = groups.get(key);
      if (group) group.push(r);
      else groups.set(key, [r]);
    }

  return (row: DuplicateCheckRow): PossibleDuplicate[] => {
    const found = new Map<string, PossibleDuplicate>();
    for (const { same, key } of keys(row))
      for (const r of groups.get(key) ?? [])
        if (r.id !== row.id && !found.has(r.id))
          found.set(r.id, { id: r.id, title: r.title, status: r.status, same });
    return [...found.values()];
  };
}
