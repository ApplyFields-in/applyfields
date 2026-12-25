import { describe, expect, it, vi } from 'vitest';
import { BookingsService, GUEST_BOOKING_ALERT_WINDOW_MS } from './bookings.service.js';

describe('new booking alerts to the centre', () => {
  const booking = {
    id: '123e4567-e89b-12d3-a456-426614174000',
    partner_id: 'centre-1',
    service_name: 'PAN card (new)',
    appointment_at: '2026-12-24T10:00:00.000Z', // 3:30 pm IST
  };

  function setup(memberIds: string[]) {
    const prisma = { partner_members: { findMany: vi.fn().mockResolvedValue(memberIds.map((user_id) => ({ user_id }))) } };
    const notifications = { notifyAccount: vi.fn().mockResolvedValue(memberIds.length) };
    return { prisma, notifications, service: new BookingsService(prisma as any, undefined, notifications as any) };
  }

  it('alerts + emails every member, not the booker, with service, slot and token but no contact', async () => {
    const { prisma, notifications, service } = setup(['owner', 'staff', 'citizen']);
    await service.notifyCentreNewBooking(booking, 'citizen');

    expect(prisma.partner_members.findMany.mock.calls[0][0].where).toEqual({ partner_id: 'centre-1' });
    const [ids, n, key] = notifications.notifyAccount.mock.calls[0];
    expect(ids).toEqual(['owner', 'staff']);
    expect(n.type).toBe('request_update');
    expect(n.title).toBe('New booking');
    expect(n.body).toMatch(/^PAN card \(new\) on 24 Dec, 3:30 pm · Token \S+\. Tap to accept it\.$/i);
    expect(n.link).toMatch(/\/bookings\?booking=123e4567-e89b-12d3-a456-426614174000$/);
    expect(key).toBe('partner_lead:booking:123e4567-e89b-12d3-a456-426614174000');
  });

  it('guest bookings share one alert per window; signed-in ones get one each', async () => {
    const { notifications, service } = setup(['owner']);
    await service.notifyCentreNewBooking(booking, null, 0);
    await service.notifyCentreNewBooking({ ...booking, id: 'b-2' }, null, GUEST_BOOKING_ALERT_WINDOW_MS - 1);
    await service.notifyCentreNewBooking({ ...booking, id: 'b-3' }, null, GUEST_BOOKING_ALERT_WINDOW_MS);
    await service.notifyCentreNewBooking({ ...booking, id: 'b-4' }, 'u1', 0);
    const keys = notifications.notifyAccount.mock.calls.map(([, , key]) => key);
    expect(keys[0]).toBe(keys[1]);
    expect(keys[2]).not.toBe(keys[1]);
    expect(keys[3]).toBe('partner_lead:booking:b-4');
  });

  it('walk-up wording without a service or slot; nothing when the centre has no members', async () => {
    const { notifications, service } = setup(['owner']);
    await service.notifyCentreNewBooking({ ...booking, service_name: null, appointment_at: null }, 'u1');
    expect(notifications.notifyAccount.mock.calls[0][1].body).toMatch(/^A service · Token \S+\. Tap to accept it\.$/);

    const empty = setup([]);
    expect(await empty.service.notifyCentreNewBooking(booking, 'u1')).toBe(0);
    expect(empty.notifications.notifyAccount).not.toHaveBeenCalled();
  });
});
