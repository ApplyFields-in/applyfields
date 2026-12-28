import { describe, expect, it, vi } from 'vitest';
import { BadRequestException, ConflictException } from '@nestjs/common';
import { istDay } from '../partners/partners.service.js';
import {
  BookingsService,
  createBookingSchema,
  createReviewSchema,
  decodeSlip,
  markFiledSchema,
  updateBookingStatusSchema,
} from './bookings.service.js';

describe('Bookings Schemas Validation', () => {
  describe('createBookingSchema', () => {
    it('validates a valid booking request', () => {
      const parsed = createBookingSchema.parse({
        partner_id: '123e4567-e89b-12d3-a456-426614174000',
        user_note: 'Need help submitting TSPSC Group 1 form.',
        contact_phone: '9848012345',
      });
      expect(parsed.partner_id).toBe('123e4567-e89b-12d3-a456-426614174000');
      expect(parsed.user_note).toBe('Need help submitting TSPSC Group 1 form.');
    });

    it('rejects invalid uuid', () => {
      expect(
        createBookingSchema.safeParse({
          partner_id: 'invalid-uuid',
        }).success,
      ).toBe(false);
    });

    it('rejects invalid phone format', () => {
      expect(
        createBookingSchema.safeParse({
          partner_id: '123e4567-e89b-12d3-a456-426614174000',
          contact_phone: '1234',
        }).success,
      ).toBe(false);
    });
  });

  describe('updateBookingStatusSchema', () => {
    it('validates valid status transition and pricing quote', () => {
      const parsed = updateBookingStatusSchema.parse({
        status: 'accepted',
        quoted_paise: 5000,
        partner_note: 'Please bring Aadhaar and 10th marks memo.',
      });
      expect(parsed.status).toBe('accepted');
      expect(parsed.quoted_paise).toBe(5000);
    });

    it('rejects invalid status', () => {
      expect(
        updateBookingStatusSchema.safeParse({
          status: 'unknown_status',
        }).success,
      ).toBe(false);
    });

    it('rejects negative quoted amount', () => {
      expect(
        updateBookingStatusSchema.safeParse({
          status: 'accepted',
          quoted_paise: -50,
        }).success,
      ).toBe(false);
    });
  });

  describe('createReviewSchema', () => {
    it('accepts valid 1-5 rating', () => {
      const parsed = createReviewSchema.parse({
        rating: 5,
        comment: 'Very helpful and quick form submission.',
      });
      expect(parsed.rating).toBe(5);
    });

    it('rejects rating outside 1-5', () => {
      expect(createReviewSchema.safeParse({ rating: 0 }).success).toBe(false);
      expect(createReviewSchema.safeParse({ rating: 6 }).success).toBe(false);
    });
  });
});

describe('BookingsService Logic', () => {
  it('creates booking with initial event in transaction', async () => {
    const mockPartner = { id: 'partner-1', business_name: 'Sri Sai MeeSeva', verification_status: 'verified', is_listed: true };
    const mockCreatedBooking = {
      id: 'booking-1',
      user_id: 'user-1',
      partner_id: 'partner-1',
      status: 'new',
      partners: mockPartner,
      partner_services: null,
      service_request_events: [
        {
          id: 'ev-1',
          request_id: 'booking-1',
          from_status: null,
          to_status: 'new',
          note: 'Assistance request submitted by citizen.',
          created_at: new Date(),
        },
      ],
      partner_reviews: null,
      created_at: new Date(),
      updated_at: new Date(),
    };

    const mockPrisma: any = {
      partners: {
        findUnique: vi.fn().mockResolvedValue(mockPartner),
      },
      $transaction: vi.fn().mockImplementation(async (callback) => {
        const tx = {
          service_requests: {
            create: vi.fn().mockResolvedValue(mockCreatedBooking),
          },
          service_request_events: {
            create: vi.fn().mockResolvedValue({ id: 'ev-1' }),
          },
        };
        return callback(tx);
      }),
    };

    const service = new BookingsService(mockPrisma);
    const result = await service.createBooking('user-1', {
      partner_id: '123e4567-e89b-12d3-a456-426614174000',
      user_note: 'Please help',
    });

    expect(result.id).toBe('booking-1');
    expect(result.status).toBe('new');
    expect(result.events).toHaveLength(1);
    expect(result.partner_business_name).toBe('Sri Sai MeeSeva');
  });

  it('rejects cancellation when booking is already completed', async () => {
    const mockPrisma: any = {
      service_requests: {
        findUnique: vi.fn().mockResolvedValue({
          id: 'booking-1',
          user_id: 'user-1',
          status: 'completed',
        }),
      },
    };

    const service = new BookingsService(mockPrisma);
    await expect(service.cancelUserBooking('user-1', 'booking-1', 'Changed mind')).rejects.toThrow(
      'Cannot cancel booking in status "completed"',
    );
  });

  it('rejects review if booking is not completed', async () => {
    const mockPrisma: any = {
      service_requests: {
        findUnique: vi.fn().mockResolvedValue({
          id: 'booking-1',
          user_id: 'user-1',
          status: 'in_progress',
        }),
      },
    };

    const service = new BookingsService(mockPrisma);
    await expect(
      service.reviewBooking('user-1', 'booking-1', { rating: 5 }),
    ).rejects.toThrow('You can only review completed assistance requests.');
  });
});

describe('Mark filed (official app number + acknowledgment slip)', () => {
  const pdf = Buffer.from('%PDF-1.7 test').toString('base64');
  const input = {
    official_app_number: 'MVA-2026-98741',
    slip_base64: `data:application/pdf;base64,${pdf}`,
    slip_mime_type: 'application/pdf' as const,
  };

  function setup(member: boolean, status = 'in_progress') {
    const update = vi.fn().mockImplementation(async ({ data }) => ({
      id: 'booking-1', user_id: 'citizen-1', partner_id: 'p-1', status: data.status,
      completed_at: data.completed_at, official_app_number: data.official_app_number,
      acknowledgment_slip_url: data.acknowledgment_slip_url, service_request_events: [], partner_reviews: null,
      created_at: new Date(), updated_at: new Date(),
    }));
    const prisma: any = {
      service_requests: {
        findUnique: vi.fn().mockResolvedValue({ id: 'booking-1', user_id: 'citizen-1', partner_id: 'p-1', status }),
      },
      partner_members: { findFirst: vi.fn().mockResolvedValue(member ? { user_id: 'op-1' } : null) },
      $transaction: vi.fn().mockImplementation(async (fn) =>
        fn({ service_requests: { update }, service_request_events: { create: vi.fn() } }),
      ),
    };
    const storage: any = { documentsBucket: 'documents', upload: vi.fn().mockImplementation(async (_b, p) => p) };
    const notifications: any = { notify: vi.fn().mockResolvedValue(1) };
    return { service: new BookingsService(prisma, storage, notifications), storage, notifications, update };
  }

  it('stores the slip, completes the request and notifies the citizen', async () => {
    const { service, storage, notifications } = setup(true);
    const res = await service.markFiled('op-1', 'booking-1', input);
    expect(res.status).toBe('completed');
    expect(res.official_app_number).toBe('MVA-2026-98741');
    expect(res.has_acknowledgment_slip).toBe(true);
    expect(storage.upload.mock.calls[0][1]).toMatch(/^acknowledgments\/booking-1\/\d+\.pdf$/);
    expect(notifications.notify).toHaveBeenCalledWith(
      ['citizen-1'],
      expect.objectContaining({ type: 'request_update', link: expect.stringMatching(/^https?:\/\/.+\/bookings\/booking-1$/) }),
      expect.any(Function),
    );
  });

  it('refuses operators from another centre', async () => {
    const { service, storage } = setup(false);
    await expect(service.markFiled('op-2', 'booking-1', input)).rejects.toThrow('not found or unauthorized');
    expect(storage.upload).not.toHaveBeenCalled();
  });

  it('refuses an already completed request', async () => {
    const { service } = setup(true, 'completed');
    await expect(service.markFiled('op-1', 'booking-1', input)).rejects.toThrow('already completed');
  });

  it('rejects a file whose bytes are not the declared type', () => {
    expect(() => decodeSlip(Buffer.from('<html>').toString('base64'), 'application/pdf')).toThrow('does not match');
  });

  it('validates the application number format', () => {
    expect(markFiledSchema.safeParse({ ...input, official_app_number: 'MVA-2026-98741' }).success).toBe(true);
    expect(markFiledSchema.safeParse({ ...input, official_app_number: '<script>' }).success).toBe(false);
  });
});

describe('createBooking slot availability & race protection', () => {
  const partnerId = '123e4567-e89b-12d3-a456-426614174000';

  function nextWeekdayDateStr(targetDow = 1): string {
    const now = new Date();
    for (let offset = 1; offset <= 14; offset++) {
      const candidate = istDay(now, offset);
      if (new Date(`${candidate}T00:00:00.000Z`).getUTCDay() === targetDow) {
        return candidate;
      }
    }
    return istDay(now, 1);
  }

  function createSlotTestHarness(opts: {
    partner?: Record<string, any>;
    override?: any;
    schedule?: any;
    initialBookings?: Array<{ id: string; appointment_at: Date; status?: string }>;
    readDelayMs?: number;
  }) {
    const partner = {
      id: partnerId,
      business_name: 'Sri Sai MeeSeva',
      verification_status: 'verified',
      is_listed: true,
      is_available: true,
      working_hours: {},
      ...opts.partner,
    };

    const records = (opts.initialBookings ?? []).map((b) => ({
      ...b,
      status: b.status ?? 'new',
    }));

    // Simple FIFO async mutex modeling pg_advisory_xact_lock per transaction
    let lockChain = Promise.resolve();
    const lockCalls: number[] = [];

    const prisma: any = {
      partners: {
        findUnique: vi.fn().mockResolvedValue(partner),
      },
      $transaction: vi.fn().mockImplementation(async (callback) => {
        const lockHolder: { release?: () => void } = {};
        const acquire = async () => {
          const prev = lockChain;
          let release!: () => void;
          lockChain = new Promise<void>((resolve) => {
            release = resolve;
          });
          await prev;
          lockHolder.release = release;
        };

        const tx: any = {
          $executeRaw: vi.fn().mockImplementation(async () => {
            lockCalls.push(lockCalls.length + 1);
            await acquire();
            return 1;
          }),
          partner_slot_overrides: {
            findUnique: vi.fn().mockResolvedValue(opts.override ?? null),
          },
          partner_schedules: {
            findUnique: vi.fn().mockResolvedValue(
              opts.schedule === undefined
                ? {
                    partner_id: partnerId,
                    day_of_week: 1,
                    open_time: '09:00',
                    close_time: '12:00',
                    has_break: true,
                    break_start: '10:30',
                    break_end: '11:00',
                    slot_duration_minutes: 30,
                    max_concurrent_bookings: 2,
                    is_active: true,
                  }
                : opts.schedule,
            ),
          },
          service_requests: {
            findMany: vi.fn().mockImplementation(async ({ where }: any) => {
              if (opts.readDelayMs) {
                await new Promise((r) => setTimeout(r, opts.readDelayMs));
              }
              const excluded = new Set(where?.status?.notIn ?? []);
              return records
                .filter((r) => !excluded.has(r.status))
                .map((r) => ({ id: r.id, appointment_at: r.appointment_at }));
            }),
            create: vi.fn().mockImplementation(async ({ data }: any) => {
              const row = {
                id: `booking-${records.length + 1}`,
                ...data,
                partners: partner,
                partner_services: null,
                service_request_events: [],
                partner_reviews: null,
                created_at: new Date(),
                updated_at: new Date(),
              };
              records.push({
                id: row.id,
                appointment_at: data.appointment_at,
                status: data.status,
              });
              return row;
            }),
          },
          service_request_events: {
            create: vi.fn().mockResolvedValue({ id: 'ev-1' }),
          },
        };

        try {
          return await callback(tx);
        } finally {
          lockHolder.release?.();
        }
      }),
    };

    return { service: new BookingsService(prisma), prisma, records, lockCalls };
  }

  it('allows booking a free slot and ignores cancelled bookings for capacity', async () => {
    const monday = nextWeekdayDateStr(1);
    const slotAt = new Date(`${monday}T09:30:00+05:30`);
    const { service, records, lockCalls } = createSlotTestHarness({
      initialBookings: [
        { id: 'b1', appointment_at: slotAt, status: 'accepted' },
        { id: 'b2', appointment_at: slotAt, status: 'cancelled' },
      ],
    });

    const created = await service.createBooking('user-1', {
      partner_id: partnerId,
      appointment_at: slotAt.toISOString(),
    });

    expect(created.id).toBe('booking-3');
    expect(records).toHaveLength(3);
    expect(lockCalls).toHaveLength(1);
  });

  it('refuses a booking when the slot is already full', async () => {
    const monday = nextWeekdayDateStr(1);
    const slotAt = new Date(`${monday}T09:00:00+05:30`);
    const { service } = createSlotTestHarness({
      initialBookings: [
        { id: 'b1', appointment_at: slotAt, status: 'new' },
        { id: 'b2', appointment_at: new Date(`${monday}T09:15:00+05:30`), status: 'accepted' },
      ],
    });

    await expect(
      service.createBooking('user-3', {
        partner_id: partnerId,
        appointment_at: slotAt.toISOString(),
      }),
    ).rejects.toThrow(ConflictException);
  });

  it('refuses past bookings with a clear error', async () => {
    const yesterday = istDay(new Date(), -1);
    const { service } = createSlotTestHarness({});

    await expect(
      service.createBooking('user-1', {
        partner_id: partnerId,
        appointment_at: new Date(`${yesterday}T10:00:00+05:30`).toISOString(),
      }),
    ).rejects.toThrow(/already passed/i);
  });

  it('refuses holiday override, closed day, paused centre, and lunch-break/outside-hours times', async () => {
    const monday = nextWeekdayDateStr(1);
    const sunday = nextWeekdayDateStr(0);

    // 1. Holiday override
    const holidayHarness = createSlotTestHarness({
      override: { is_closed: true, reason: 'Republic Day Holiday' },
    });
    await expect(
      holidayHarness.service.createBooking('user-1', {
        partner_id: partnerId,
        appointment_at: new Date(`${monday}T09:30:00+05:30`).toISOString(),
      }),
    ).rejects.toThrow('Republic Day Holiday');

    // 2. Closed day in partner_schedules
    const closedDayHarness = createSlotTestHarness({
      schedule: {
        partner_id: partnerId,
        day_of_week: 1,
        open_time: '09:00',
        close_time: '18:00',
        has_break: false,
        break_start: null,
        break_end: null,
        slot_duration_minutes: 30,
        max_concurrent_bookings: 2,
        is_active: false,
      },
    });
    await expect(
      closedDayHarness.service.createBooking('user-1', {
        partner_id: partnerId,
        appointment_at: new Date(`${monday}T09:30:00+05:30`).toISOString(),
      }),
    ).rejects.toThrow(/closed on this day/i);

    // 3. Sunday closed by default fallback when no schedule row exists
    const sundayHarness = createSlotTestHarness({ schedule: null });
    await expect(
      sundayHarness.service.createBooking('user-1', {
        partner_id: partnerId,
        appointment_at: new Date(`${sunday}T10:00:00+05:30`).toISOString(),
      }),
    ).rejects.toThrow(/closed on Sundays/i);

    // 4. Emergency pause (is_available: false)
    const pausedHarness = createSlotTestHarness({ partner: { is_available: false } });
    await expect(
      pausedHarness.service.createBooking('user-1', {
        partner_id: partnerId,
        appointment_at: new Date(`${monday}T09:30:00+05:30`).toISOString(),
      }),
    ).rejects.toThrow(/temporarily closed/i);

    // 5. Lunch break (10:30-11:00) -> not an open slot
    const breakHarness = createSlotTestHarness({});
    await expect(
      breakHarness.service.createBooking('user-1', {
        partner_id: partnerId,
        appointment_at: new Date(`${monday}T10:30:00+05:30`).toISOString(),
      }),
    ).rejects.toThrow(BadRequestException);
  });

  it('refuses a booking for a slot on today that has already started', async () => {
    vi.useFakeTimers();
    try {
      // Monday 2026-12-28 09:15 IST -> 09:00-09:30 slot has already started
      vi.setSystemTime(new Date('2026-12-28T09:15:00+05:30'));
      const { service } = createSlotTestHarness({});

      await expect(
        service.createBooking('user-1', {
          partner_id: partnerId,
          // 09:20 is after `now`, inside the already-started 09:00-09:30 slot
          appointment_at: new Date('2026-12-28T09:20:00+05:30').toISOString(),
        }),
      ).rejects.toThrow(/already passed/i);
    } finally {
      vi.useRealTimers();
    }
  });

  it('prevents overbooking when two citizens race for the last place in a slot', async () => {
    const monday = nextWeekdayDateStr(1);
    const slotAt = new Date(`${monday}T09:30:00+05:30`);
    const { service, records, lockCalls } = createSlotTestHarness({
      // max_concurrent_bookings = 2, 1 already taken -> only 1 place left
      initialBookings: [{ id: 'existing-1', appointment_at: slotAt, status: 'new' }],
      readDelayMs: 25,
    });

    const [resA, resB] = await Promise.allSettled([
      service.createBooking('citizen-a', {
        partner_id: partnerId,
        appointment_at: slotAt.toISOString(),
      }),
      service.createBooking('citizen-b', {
        partner_id: partnerId,
        appointment_at: slotAt.toISOString(),
      }),
    ]);

    const fulfilled = [resA, resB].filter((r) => r.status === 'fulfilled');
    const rejected = [resA, resB].filter((r): r is PromiseRejectedResult => r.status === 'rejected');

    expect(fulfilled).toHaveLength(1);
    expect(rejected).toHaveLength(1);
    expect(rejected[0].reason).toBeInstanceOf(ConflictException);
    expect(records).toHaveLength(2);
    expect(lockCalls).toHaveLength(2);
  });
});
