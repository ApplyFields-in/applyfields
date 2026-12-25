// Run: node --experimental-strip-types src/lib/notification-route.check.ts
import assert from 'node:assert/strict';

import { notificationRoute } from './notification-route.ts';

const id = '123e4567-e89b-12d3-a456-426614174000';
const centre = (link: string | null) => notificationRoute(link, 'centre');
const college = (link: string | null) => notificationRoute(link, 'institution');

assert.deepEqual(centre(`https://applyfields.vercel.app/messages?booking=${id}`), {
  pathname: '/chat/[id]',
  params: { id },
});
assert.deepEqual(centre(`https://service.applyfields.com/bookings/${id}`), {
  pathname: '/booking/[id]',
  params: { id },
});
// New booking (API partnerBookingLink) opens that booking.
assert.deepEqual(centre(`https://applyfields.vercel.app/bookings?booking=${id}`), {
  pathname: '/booking/[id]',
  params: { id },
});
assert.equal(college(`https://applyfields.vercel.app/bookings?booking=${id}`), null, 'a college has no booking screen');
assert.equal(centre('https://applyfields.vercel.app/dashboard'), null, 'approval notices open Alerts');
assert.equal(centre('https://applyfields.vercel.app/messages'), null);
assert.equal(centre(null), null);

// New student enquiry (API enquiryLink) opens the enquiry, for colleges only.
const enquiryLink = `https://applyfields.vercel.app/institution/inquiries?enquiry=${id}`;
assert.deepEqual(college(enquiryLink), { pathname: '/enquiry/[id]', params: { id } });
assert.equal(centre(enquiryLink), null, 'a centre has no enquiry screen');
assert.equal(college(`https://applyfields.vercel.app/messages?booking=${id}`), null, 'a college has no chat screen');
assert.equal(college('https://applyfields.vercel.app/institution/inquiries'), null);

console.log('notification-route: ok');
