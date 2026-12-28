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
    for (const pose of shipped) assertSeeThrough(`${folder}/${pose}.json`);
    assertSeeThrough(`${apps}${app}/${dir}/../no-internet.json`);
  });
}

/** Every picture in the animation is a WebP with an alpha channel, so no white or grey box shows around the boy. */
function assertSeeThrough(file) {
  for (const { id, p } of JSON.parse(readFileSync(file, 'utf8')).assets) {
    const head = Buffer.from(p.slice(p.indexOf(',') + 1, p.indexOf(',') + 45), 'base64');
    assert.ok(head.toString('latin1', 12, 16) === 'VP8X' && head[20] & 0x10, `${file} picture ${id} has a solid background`);
  }
}

for (const app of ['web', 'career', 'service', 'partner']) {
  test(`${app}: ships the no-internet animation its offline screen loads`, () => {
    assert.match(readFileSync(`${apps}${app}/src/app/layout.tsx`, 'utf8'), /<OfflineScreen/);
    assert.ok(existsSync(`${apps}${app}/public/lottie/no-internet.json`));
  });
}
