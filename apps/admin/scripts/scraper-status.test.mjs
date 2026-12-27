// Run: node --experimental-strip-types apps/admin/scripts/scraper-status.test.mjs
import assert from 'node:assert/strict';
import { explainError, siteStatus } from '../src/lib/scraper-status.ts';

const label = (e) => explainError(e)?.label;
assert.equal(label('timed out'), 'Site isn’t answering our server');
assert.equal(label('[Errno 101] Network is unreachable'), 'Site isn’t answering our server');
assert.equal(label("Client error '403 Forbidden' for url 'https://x.gov.in/404'"), 'Site is blocking us');
assert.equal(label("Client error '404 Not Found' for url 'https://x.gov.in/a'"), 'Page has moved');
assert.equal(label("Server error '503 Service Unavailable' for url 'https://x.gov.in'"), 'Site is down');
assert.equal(label('[SSL: CERTIFICATE_VERIFY_FAILED] certificate verify failed'), 'Site has a security certificate problem');
assert.equal(label('PermissionError: robots.txt disallows fetching: https://x.gov.in/api/1'), 'Site doesn’t allow bots');
assert.equal(explainError(null), null);
assert.equal(explainError('list index out of range'), null);

const site = (over, error = null, status = 'success') =>
  siteStatus({
    is_active: true, health: 'healthy', last_run_at: '2026-12-26T10:00:00Z',
    latest_run: { status, error }, ...over,
  });
assert.equal(site({}).label, 'Working');
assert.equal(site({ is_active: false, health: 'disabled' }).group, 'off');
assert.equal(site({ health: 'failing' }, 'list index out of range', 'failed').label, 'Last check failed');
// A partial run counts as healthy in the API, but someone still has to look.
const partial = site({}, '7 notice(s) failed. First: PermissionError: robots.txt disallows', 'partial');
assert.deepEqual([partial.group, partial.label], ['attention', '7 notices couldn’t be read: site doesn’t allow bots']);
assert.equal(site({}, '1 notice(s) failed', 'partial').label, '1 notice couldn’t be read');
assert.equal(site({ health: 'idle', last_run_at: null, latest_run: null }).group, 'working');
console.log('scraper-status.check: ok');
