// The boy animations load at runtime from each site's own public/lottie/boy folder, and a missing file only
// leaves an empty box. So: every pose a site uses has its file there, and no site ships one it never shows.
// Run: pnpm --filter @applyfields/career test
import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

const apps = fileURLToPath(new URL('../../', import.meta.url));
const FILES = { web: 'public/lottie/boy', career: 'public/lottie/boy', service: 'public/lottie/boy', partner: 'public/lottie/boy', mobile: 'assets/lottie/boy' };

for (const [app, dir] of Object.entries(FILES)) {
  test(`${app}: boy animations used match the files it ships`, () => {
    const used = new Set();
    for (const file of readdirSync(`${apps}${app}/src`, { recursive: true })) {
      if (!/\.tsx$/.test(file)) continue;
      const code = readFileSync(`${apps}${app}/src/${file}`, 'utf8');
      for (const [, pose] of code.matchAll(/<(?:BoyArt|Empty)\b[^>]*?\bpose="([a-z-]+)"/g)) used.add(pose);
    }
    const folder = `${apps}${app}/${dir}`;
    const shipped = existsSync(folder) ? readdirSync(folder).map((f) => f.replace('.json', '')) : [];
    assert.ok(used.size > 0, 'no pose found: did the component or prop get renamed?');
    assert.deepEqual([...used].sort(), shipped.sort());
  });
}

for (const app of ['web', 'career', 'service', 'partner']) {
  test(`${app}: ships the no-internet animation its offline screen loads`, () => {
    assert.match(readFileSync(`${apps}${app}/src/app/layout.tsx`, 'utf8'), /<OfflineScreen/);
    assert.ok(existsSync(`${apps}${app}/public/lottie/no-internet.json`));
  });
}
