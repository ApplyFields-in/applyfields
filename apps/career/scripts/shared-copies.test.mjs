// Files the career site copies from the citizen website (apps/web) must stay identical, so a fix in
// one reaches the other. Change both, or move the file out of this list on purpose.
// Run: pnpm --filter @applyfields/career test
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

const SHARED = [
  'lib/api.ts',
  'lib/server-api.ts',
  'lib/og-card.tsx',
  'lib/analytics/tracker.ts',
  'lib/cookies/use-cookie-consent.ts',
  'lib/i18n/language-context.tsx',
  'components/active-filter-tray.tsx',
  'components/print-export-button.tsx',
  'components/save-burst.tsx',
  'components/toast-notification-provider.tsx',
  'components/layout/breadcrumbs.tsx',
  'components/share/share-modal.tsx',
  'components/summary/quick-summary-modal.tsx',
];
// Deliberately different: save-button.tsx (career links "View Saved" to the main site),
// layout/sticky-mobile-action-bar.tsx (no picture-in-picture apply on career pages).

const read = (app, file) => readFileSync(new URL(`../../${app}/src/${file}`, import.meta.url), 'utf8').replace(/\r\n/g, '\n');

for (const file of SHARED) {
  test(`${file} matches apps/web`, () => {
    assert.equal(read('career', file), read('web', file), `apps/career/src/${file} drifted from apps/web/src/${file}`);
  });
}
