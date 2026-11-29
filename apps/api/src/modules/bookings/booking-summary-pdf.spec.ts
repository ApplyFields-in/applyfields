import { describe, expect, it } from 'vitest';
import { extractText } from 'unpdf';
import type { BookingDetail } from '@applyfields/types';
import { buildBookingSummary } from './booking-summary-pdf.js';
import { citizenStatusMessage } from './bookings.service.js';

const booking = {
  id: '9465a8b7-013d-49fa-948c-c0b45af7c557',
  user_id: 'u1',
  partner_id: 'p1',
  partner_business_name: 'Sri Sai Mee Seva',
  partner_slug: 'sri-sai',
  partner_phone: '+91 90000 00000',
  partner_address: 'Ameerpet, Hyderabad',
  partner_service_id: null,
  service_name: null,
  service_id: null,
  opportunity_id: null,
  status: 'accepted',
  appointment_at: '2026-11-30T05:30:00.000Z',
  user_note:
    'Applicant: Ravi Kumar; Contact: 9876543210; Services: 1x PAN Card, 1x Income Certificate; Intake: {"maskedUid":"XXXX-XXXX-1234"}',
  partner_note: null,
  quoted_paise: 15000,
  final_paise: null,
  cancelled_reason: null,
  completed_at: null,
  created_at: '2026-11-29T10:00:00.000Z',
  updated_at: '2026-11-29T10:00:00.000Z',
  events: [],
  review: null,
  start_code: '4821',
} as unknown as BookingDetail;

describe('booking summary PDF', () => {
  it('holds the order details, never the start code or intake data', async () => {
    const bytes = await buildBookingSummary(booking, 'https://example.test/bookings/9465a8b7');
    expect(Buffer.from(bytes.slice(0, 5)).toString()).toBe('%PDF-');
    const { text } = await extractText(bytes, { mergePages: true });
    for (const s of ['AF-9465A8B7', 'Ravi Kumar', 'Sri Sai Mee Seva', 'PAN Card', 'Income Certificate', 'Rs. 150.00', 'Counter fee', 'Rs. 10.00', 'Rs. 160.00', 'Accepted by the centre']) {
      expect(text).toContain(s);
    }
    expect(text).not.toContain('4821'); // start code
    expect(text).not.toContain('XXXX-XXXX-1234'); // intake
    expect(text).not.toContain('9876543210'); // contact phone stays off the PDF
  });
});

describe('citizenStatusMessage', () => {
  it('has a message for every step the centre can move a booking to', () => {
    for (const s of ['accepted', 'in_progress', 'needs_fix', 'completed', 'rejected', 'cancelled']) {
      expect(citizenStatusMessage(s, 'Centre')?.title).toBeTruthy();
    }
    expect(citizenStatusMessage('new', 'Centre')).toBeNull();
    expect(citizenStatusMessage('needs_fix', 'C', { note: 'Upload a clearer photo' })?.body).toBe('Upload a clearer photo');
    expect(citizenStatusMessage('rejected', 'C', { reason: 'Slot full' })?.body).toContain('refunded');
    expect(citizenStatusMessage('in_progress', 'C', { reopened: true })?.title).toBe('Work resumed on your booking');
  });
});
