// Self-check: node --experimental-strip-types packages/types/src/booking-qr.check.ts
import assert from 'node:assert/strict';
import { bookingQr, parseBookingQr } from './booking-qr.ts';

const id = '3f2b8c1e-9a4d-4e2f-b6a1-0c9d8e7f6a5b';
assert.deepEqual(parseBookingQr(bookingQr(id, '0421')), { bookingId: id, startCode: '0421' });
assert.deepEqual(parseBookingQr(` AFSTART:${id.toUpperCase()}:9999\n`), { bookingId: id, startCode: '9999' });
for (const bad of ['', '0421', `AFSTART:${id}:421`, `AFSTART:${id}:04215`, `AFSTART:not-a-uuid:0421`, `https://evil.example/?${id}`]) {
  assert.equal(parseBookingQr(bad), null, bad);
}
console.log('booking-qr.check: ok');
