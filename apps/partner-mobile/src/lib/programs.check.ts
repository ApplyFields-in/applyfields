// Run: node --experimental-strip-types src/lib/programs.check.ts
import assert from 'node:assert/strict';

import { durationLabel, toDraft, toInput } from './programs.ts';

const blank = toDraft();
assert.deepEqual(toInput(blank), {
  input: { seats: null, fee_per_year: null, duration_months: null, fees_text: null, admission_process: null, mode: 'regular' },
});

const ok = toInput({ ...blank, seats: '120', fee: '1,25,000', months: '48', feesText: ' + hostel ', mode: 'online' });
assert.ok('input' in ok);
assert.equal(ok.input.seats, 120);
assert.equal(ok.input.fee_per_year, 125000);
assert.equal(ok.input.duration_months, 48);
assert.equal(ok.input.fees_text, '+ hostel');
assert.equal(ok.input.mode, 'online');

assert.ok('error' in toInput({ ...blank, seats: '12.5' }));
assert.ok('error' in toInput({ ...blank, seats: '-3' }));
assert.ok('error' in toInput({ ...blank, months: '0' }));
assert.ok('error' in toInput({ ...blank, months: '121' }));

// Round trip from what the API returns; unknown mode falls back to regular.
const back = toDraft({ seats: 60, fee_per_year: 90000, fees_text: null, duration_months: 24, admission_process: 'ICET', mode: 'weird' });
assert.equal(back.mode, 'regular');
assert.equal(back.seats, '60');

assert.equal(durationLabel(48), '4 years');
assert.equal(durationLabel(12), '1 year');
assert.equal(durationLabel(18), '18 months');
assert.equal(durationLabel(null), '—');

console.log('programs.check: ok');
