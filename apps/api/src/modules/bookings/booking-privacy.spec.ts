import { ForbiddenException } from '@nestjs/common';
import { describe, expect, it, vi } from 'vitest';
import { BookingsService } from './bookings.service.js';

const ID = '11111111-1111-4111-8111-111111111111';
const SECRETS = ['Ravi Kumar', '9876543210', 'MG Road', 'aadhaar.pdf', 'APP-778', 'citizen-1', 'desk-1', 'blurred'];

function setup(owner: string | null) {
  const at = new Date('2026-12-31T05:00:00Z');
  const row = {
    id: ID, user_id: owner, partner_id: 'p1', status: 'needs_fix', appointment_at: at, created_at: at, updated_at: at,
    partners: { business_name: 'Sri Sai MeeSeva', slug: 'sri-sai', phone: '040111', address: 'Ameerpet', city: 'Hyderabad' },
    partner_services: { name: 'PAN card' },
    user_note: 'Applicant: Ravi Kumar; Contact: 9876543210; Address: MG Road',
    partner_note: 'Photo of Ravi Kumar blurred', cancelled_reason: 'Ravi Kumar asked', official_app_number: 'APP-778', acknowledgment_slip_url: 'x',
    service_request_events: [{ id: 'e1', request_id: ID, from_status: 'in_progress', to_status: 'needs_fix', note: 'Photo blurred', actor_user_id: 'desk-1', created_at: at }],
    document_shares: [{ id: 's1', expires_at: new Date(Date.now() + 1e6), user_documents: { file_name: 'aadhaar.pdf' } }],
  };
  return new BookingsService({
    service_requests: { findUnique: vi.fn(async () => row) },
    partner_members: { findFirst: vi.fn(async ({ where }: any) => (where.user_id === 'desk-1' ? { user_id: 'desk-1' } : null)) },
  } as any);
}

describe('GET /bookings/:id shows personal details only to the citizen and the centre', () => {
  it.each([
    ['signed out, a citizen\'s booking', 'citizen-1', null],
    ['signed out, a guest booking', null, null],
    ['another signed-in user, a guest booking', null, 'stranger'],
  ])('%s: status only', async (_name, owner, viewer) => {
    const booking = await setup(owner).getUserBooking(viewer, ID);
    expect(booking).toMatchObject({ status: 'needs_fix', partner_business_name: 'Sri Sai MeeSeva', service_name: 'PAN card' });
    for (const secret of SECRETS) expect(JSON.stringify(booking)).not.toContain(secret);
  });

  it('another signed-in user is refused a citizen\'s booking', async () => {
    await expect(setup('citizen-1').getUserBooking('stranger', ID)).rejects.toThrow(ForbiddenException);
  });

  it.each([['the citizen', 'citizen-1', 'citizen-1'], ['the centre', 'citizen-1', 'desk-1'], ['the centre, guest booking', null, 'desk-1']])(
    '%s sees everything',
    async (_name, owner, viewer) => {
      expect(await setup(owner).getUserBooking(viewer, ID)).toMatchObject({
        user_note: expect.stringContaining('9876543210'),
        official_app_number: 'APP-778',
        shared_documents: [{ file_name: 'aadhaar.pdf' }],
      });
    },
  );
});
