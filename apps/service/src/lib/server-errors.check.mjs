// Self-check: node apps/service/src/lib/server-errors.check.mjs
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { SERVER_ERRORS, serverErrorTe } from './server-errors.ts';

// Every message is still worded this way in the API
const root = new URL('../../../api/src/', import.meta.url);
const api = readdirSync(root, { recursive: true })
  .filter((f) => f.endsWith('.ts') && !f.endsWith('.spec.ts'))
  .map((f) => readFileSync(new URL(f.replaceAll('\\', '/'), root), 'utf8'))
  .join('\n');
for (const [en] of SERVER_ERRORS) assert.ok(api.includes(en), `the API no longer says "${en}"`);

// Whole messages, as the API sends them, reach the right Telugu
const te = (piece) => SERVER_ERRORS.find(([en]) => en === piece)[1];
const cases = [
  ['The 10:00 AM slot on 2026-12-30 is full. Please choose another slot.', 'is full. Please choose another slot'],
  ['Center is temporarily closed / emergency paused today.', 'Center is temporarily closed'],
  ['Center is closed on Sundays', 'Center is closed'],
  ['Cannot cancel booking in status "in_progress". Contact the partner center directly.', 'Cannot cancel booking in status'],
  ['This booking is already paid.', 'This booking is already paid'],
  ['Booking "1" not found', 'Booking "'],
  ['You can save up to 10 addresses. Remove one to add another.', 'addresses. Remove one to add another'],
];
for (const [message, piece] of cases) assert.equal(serverErrorTe(message), te(piece), message);
for (const m of ['Failed to fetch', 'signal timed out', 'ThrottlerException: Too Many Requests', 'Request failed (502)', 'Internal server error']) assert.ok(serverErrorTe(m), m);
// Unknown text (a centre's own holiday note, a new API message): the page's own message is used
for (const m of ['Sankranti holiday', 'Request failed (404)', '', null]) assert.equal(serverErrorTe(m), undefined);

console.log('server-errors: all checks passed');
