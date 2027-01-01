import { describe, expect, it, vi } from 'vitest';
import { BookingsService, createBookingSchema } from './bookings.service.js';

const CENTRE = '123e4567-e89b-42d3-a456-426614174000';
const PAN = '123e4567-e89b-42d3-a456-426614174001';
const XEROX = '123e4567-e89b-42d3-a456-426614174002';

function setup(live: Array<{ id: string; name: string; charge_paise: number | null }>) {
  const create = vi.fn(async ({ data }: any) => ({
    id: 'booking-1',
    ...data,
    partner_services: { name: live[0]?.name },
    service_request_events: [],
    created_at: new Date(),
    updated_at: new Date(),
  }));
  const event = vi.fn();
  const findMany = vi.fn(async ({ where }: any) => live.filter((s) => where.id.in.includes(s.id)));
  const prisma: any = {
    partners: { findUnique: vi.fn(async () => ({ id: CENTRE, verification_status: 'verified', is_listed: true })) },
    partner_services: { findMany },
    $transaction: async (fn: any) => fn({ service_requests: { create }, service_request_events: { create: event } }),
  };
  return { service: new BookingsService(prisma), create, event, findMany };
}

describe('a booking with more than one service', () => {
  const items = [
    { partner_service_id: PAN, quantity: 1 },
    { partner_service_id: XEROX, quantity: 2 },
  ];

  it('prices every service and quantity from the rate card, and names them all', async () => {
    const { service, create, event, findMany } = setup([
      { id: PAN, name: 'PAN card', charge_paise: 15000 },
      { id: XEROX, name: 'Xerox', charge_paise: 5000 },
    ]);
    const res = await service.createBooking('u1', { partner_id: CENTRE, partner_service_id: PAN, items });
    expect(create.mock.calls[0][0].data).toMatchObject({ partner_service_id: PAN, quoted_paise: 25000 });
    expect(event.mock.calls[0][0].data.note).toBe('Booked: PAN card, 2 × Xerox');
    expect(res.service_name).toBe('PAN card, 2 × Xerox');
    expect(findMany.mock.calls[0][0].where).toMatchObject({ partner_id: CENTRE, is_active: true, approval_status: 'verified' });
  });

  it('leaves the total open when one service has no price', async () => {
    const { service, create } = setup([
      { id: PAN, name: 'PAN card', charge_paise: 15000 },
      { id: XEROX, name: 'Xerox', charge_paise: null },
    ]);
    await service.createBooking('u1', { partner_id: CENTRE, items });
    expect(create.mock.calls[0][0].data.quoted_paise).toBeNull();
  });

  it("refuses the booking when one service is not this centre's or not live", async () => {
    const { service, create } = setup([{ id: PAN, name: 'PAN card', charge_paise: 15000 }]);
    await expect(service.createBooking('u1', { partner_id: CENTRE, items })).rejects.toThrow('not available at this centre');
    expect(create).not.toHaveBeenCalled();
  });

  it('keeps one service as it was', async () => {
    const { service, create, event } = setup([{ id: PAN, name: 'PAN card', charge_paise: 15000 }]);
    const res = await service.createBooking('u1', { partner_id: CENTRE, partner_service_id: PAN });
    expect(create.mock.calls[0][0].data.quoted_paise).toBe(15000);
    expect(event.mock.calls[0][0].data.note).toBe('Assistance request submitted by citizen.');
    expect(res.service_name).toBe('PAN card');
  });

  it('accepts a long form note and refuses a zero quantity', () => {
    const ok = { partner_id: CENTRE, user_note: 'x'.repeat(2000), items };
    expect(createBookingSchema.safeParse(ok).success).toBe(true);
    expect(createBookingSchema.safeParse({ ...ok, items: [{ partner_service_id: PAN, quantity: 0 }] }).success).toBe(false);
  });
});

it('shows every booked service wherever the booking is read later', async () => {
  const row = {
    id: 'b1', user_id: 'u1', partner_id: CENTRE, status: 'new', partner_services: { name: 'PAN card' },
    service_request_events: [{ id: 'e1', request_id: 'b1', from_status: null, to_status: 'new', note: 'Booked: PAN card, 2 × Xerox' }],
  };
  const prisma: any = { service_requests: { count: async () => 1, findMany: async () => [row] } };
  const res = await new BookingsService(prisma).adminListBookings({});
  expect(res.items[0].service_name).toBe('PAN card, 2 × Xerox');
});
