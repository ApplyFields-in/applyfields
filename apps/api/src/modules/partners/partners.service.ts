import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  Logger,
  NotFoundException,
  Optional,
  ServiceUnavailableException,
} from '@nestjs/common';
import { existsSync, readFileSync } from 'node:fs';
import type {
  AdminPartnerItem,
  AdminPartnerListResponse,
  AdminPartnerServiceVerifyInput,
  AdminPartnerVerifyInput,
  AvailableSlotsResponse,
  CreateSlotOverrideInput,
  DaySchedule,
  HolidayOverride,
  PartnerDetail,
  PartnerEarningsSummary,
  PartnerDirectoryQuery,
  PartnerDirectoryResponse,
  PartnerDocumentSummary,
  PartnerRegistrationInput,
  PartnerScheduleMatrix,
  PartnerServiceDetail,
  PartnerServiceInput,
  PartnerServiceSummary,
  PartnerSummary,
  PartnerTaxInput,
  PartnerTaxResponse,
  PartnerType,
  PartnerUpdateInput,
  PartnerVerificationStatus,
  TimeSlot,
  UpdatePartnerScheduleInput,
} from '@applyfields/types';
import { z } from 'zod';
import { PrismaService } from '../../prisma/prisma.service.js';
import { buildAuthorizationLetter } from './authorization-letter.js';
import { StorageService } from '../../common/storage.service.js';
import { VaultService } from '../../common/vault.service.js';
import { NotificationsService } from '../notifications/notifications.service.js';
import { renderEmail, sendWithResend, SENDERS } from '../notifications/email.js';
import {
  COLLEGE_PARTNER_TYPES,
  PARTNER_DOCUMENT_KINDS,
  PARTNER_DOCUMENT_MIME_TYPES,
  REQUIRED_CENTRE_DOCUMENTS,
  REQUIRED_COLLEGE_DOCUMENTS,
} from './partner-documents.js';
import { cleanPartnerTax, MAX_SERVED_PINS, partnerTaxProblem } from './partner-tax.js';

import type {
  partner_type,
  verification_status,
} from '../../generated/prisma/enums.js';
import type { partner_schedules } from '../../generated/prisma/client.js';
const addDays = (d: Date, n: number) => new Date(d.getTime() + n * 86_400_000);

/** Services sent with each centre in the directory. The apps filter centres by service from these, so a short cut-off hides centres. */
const DIRECTORY_SERVICES = 100;

/** The services citizens may see and book: switched on by the centre and approved by staff. */
export const LIVE_SERVICE = { is_active: true, approval_status: 'verified' as const };

const PIN_CODE = /^[1-9][0-9]{5}$/;

export const partnerDirectoryQuerySchema = z.object({
  q: z.string().trim().optional(),
  type: z.string().trim().optional(),
  state: z.string().trim().optional(),
  district: z.string().trim().optional(),
  pincode: z.string().trim().optional(),
  service: z.string().trim().optional(),
  lat: z.coerce.number().min(-90).max(90).optional(),
  lng: z.coerce.number().min(-180).max(180).optional(),
  limit: z.coerce.number().min(1).max(100).default(20),
  offset: z.coerce.number().min(0).default(0),
});

/** Great-circle distance in km (haversine). Straight line, not road distance. */
export function distanceKm(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const rad = Math.PI / 180;
  const dLat = (lat2 - lat1) * rad;
  const dLng = (lng2 - lng1) * rad;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1 * rad) * Math.cos(lat2 * rad) * Math.sin(dLng / 2) ** 2;
  return 6371 * 2 * Math.asin(Math.sqrt(a));
}

/** Shape only; the rules (PAN, GSTIN check digit, IFSC…) are partnerTaxProblem, run in taxColumns(). */
export const partnerTaxSchema = z.object({
  pan: z.string().max(20),
  gst_registered: z.boolean(),
  gstin: z.string().max(30).optional(),
  account_holder: z.string().max(200),
  ifsc: z.string().max(20),
  bank_account: z.string().max(40).optional(),
});

export const partnerRegisterSchema = z.object({
  business_name: z.string().trim().min(2).max(150),
  type: z.enum([
    'meeseva',
    'csc',
    'xerox_printing',
    'browsing_centre',
    'typing_centre',
    'passport_studio',
    'application_assistance',
    'consultant',
    'college',
    'university',
    'training_institute',
    'other',
  ]),
  owner_name: z.string().trim().min(2).max(100),
  phone: z
    .string()
    .trim()
    .regex(/^(\+91)?[6-9]\d{9}$/, 'Invalid Indian mobile number'),
  whatsapp: z.string().trim().optional(),
  email: z.string().trim().email().optional(),
  address: z.string().trim().min(3).max(300),
  state_code: z.string().trim().length(2).toUpperCase().transform((s) => (s === 'TG' ? 'TS' : s)),
  district: z.string().trim().min(2).max(100),
  city: z.string().trim().min(2).max(100),
  pincode: z
    .string()
    .trim()
    .regex(/^[1-9][0-9]{5}$/, 'Invalid 6-digit Indian PIN code'),
  latitude: z.number().optional(),
  longitude: z.number().optional(),
  service_areas: z.array(z.string().trim().max(100)).max(MAX_SERVED_PINS + 10).optional().default([]),
  working_hours: z
    .record(z.string(), z.array(z.string()))
    .optional()
    .default({}),
  description: z.string().trim().max(1000).optional(),
  /** Colleges: the college page they picked at sign-up. Their desk edits only this college, once approved. */
  institution_id: z.string().uuid().optional(),
  /** Shops: the services ticked at sign-up (catalog ones carry service_id). Price is optional, set later too. */
  services: z
    .array(
      z.object({
        name: z.string().trim().min(2).max(120),
        service_id: z.string().uuid().optional(),
        charge_paise: z.number().int().min(0).max(10_000_000).optional(),
      }),
    )
    .max(40)
    .optional(),
  tax: partnerTaxSchema.optional(),
});

export const partnerUpdateSchema = z.object({
  business_name: z.string().trim().min(2).max(150).optional(),
  description: z.string().trim().max(1000).optional(),
  owner_name: z.string().trim().min(2).max(100).optional(),
  phone: z
    .string()
    .trim()
    .regex(/^(\+91)?[6-9]\d{9}$/)
    .optional(),
  whatsapp: z.string().trim().optional(),
  address: z.string().trim().min(3).max(300).optional(),
  state_code: z.string().trim().length(2).toUpperCase().transform((s) => (s === 'TG' ? 'TS' : s)).optional(),
  district: z.string().trim().min(2).max(100).optional(),
  city: z.string().trim().min(2).max(100).optional(),
  pincode: z
    .string()
    .trim()
    .regex(/^[1-9][0-9]{5}$/)
    .optional(),
  latitude: z.number().optional(),
  longitude: z.number().optional(),
  working_hours: z.record(z.string(), z.array(z.string())).optional(),
  is_available: z.boolean().optional(),
  service_areas: z
    .array(z.string().trim().regex(PIN_CODE, 'Areas you serve must be 6-digit PIN codes'))
    .max(MAX_SERVED_PINS, `You can list up to ${MAX_SERVED_PINS} PIN codes`)
    .transform((pins) => [...new Set(pins)])
    .optional(),
});

const MAX_PARTNER_DOCUMENT_BYTES = 10 * 1024 * 1024;

export const partnerDocumentUploadSchema = z.object({
  document_kind: z.enum(PARTNER_DOCUMENT_KINDS),
  file_name: z.string().trim().min(1).max(200),
  mime_type: z.enum(PARTNER_DOCUMENT_MIME_TYPES),
  file_base64: z.string().min(10),
});
export type PartnerDocumentUploadInput = z.infer<typeof partnerDocumentUploadSchema>;

export const partnerServiceInputSchema = z.object({
  name: z.string().trim().min(2).max(120),
  description: z.string().trim().max(500).optional(),
  charge_paise: z.number().int().min(0).optional(),
  charge_text: z.string().trim().max(100).optional(),
  estimated_time_text: z.string().trim().max(100).optional(),
  is_active: z.boolean().optional().default(true),
  service_id: z.string().uuid().optional(),
});

export const partnerVerifySchema = z.object({
  verification_status: z.enum(['pending', 'verified', 'rejected']),
  is_listed: z.boolean(),
  reviewer_note: z.string().trim().max(500).optional(),
});

export const partnerServicesVerifySchema = z
  .object({
    service_ids: z.array(z.string().uuid()).min(1).max(200),
    status: z.enum(['verified', 'rejected']),
    note: z.string().trim().max(500).optional(),
  })
  .refine((v) => v.status === 'verified' || !!v.note, {
    message: 'Write why the service is rejected: the centre sees it.',
    path: ['note'],
  });

export const dayScheduleSchema = z.object({
  dayOfWeek: z.number().int().min(0).max(6),
  dayName: z.string().optional(),
  isOpen: z.boolean(),
  openTime: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, 'Must be HH:mm (e.g. 09:00)'),
  closeTime: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, 'Must be HH:mm (e.g. 20:00)'),
  hasBreak: z.boolean().default(false),
  breakStart: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, 'Must be HH:mm').nullish(),
  breakEnd: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, 'Must be HH:mm').nullish(),
});

export const holidayOverrideSchema = z.object({
  id: z.string().optional(),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Must be YYYY-MM-DD'),
  reason: z.string().trim().max(250).nullish(),
  isClosed: z.boolean().default(true),
});

export const updatePartnerScheduleSchema = z.object({
  schedule: z.array(dayScheduleSchema),
  slotDuration: z.union([z.literal(15), z.literal(30), z.literal(45), z.literal(60)]).default(30),
  maxConcurrent: z.number().int().min(1).max(10).default(2),
  isEmergencyPaused: z.boolean().optional(),
  holidayOverrides: z.array(holidayOverrideSchema).optional(),
});

export const createSlotOverrideSchema = z.object({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Must be YYYY-MM-DD'),
  isClosed: z.boolean().default(false),
  openTime: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, 'Must be HH:mm').nullish(),
  closeTime: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, 'Must be HH:mm').nullish(),
  reason: z.string().trim().max(250).nullish(),
});

function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^\w\s-]/g, '')
    .trim()
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export const DAY_NAMES = [
  'Sunday',
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
];

export const DEFAULT_SCHEDULE: DaySchedule[] = [
  {
    dayOfWeek: 0,
    dayName: 'Sunday',
    isOpen: false,
    openTime: '10:00',
    closeTime: '14:00',
    hasBreak: false,
    breakStart: '12:00',
    breakEnd: '13:00',
  },
  {
    dayOfWeek: 1,
    dayName: 'Monday',
    isOpen: true,
    openTime: '09:00',
    closeTime: '20:00',
    hasBreak: true,
    breakStart: '13:00',
    breakEnd: '14:00',
  },
  {
    dayOfWeek: 2,
    dayName: 'Tuesday',
    isOpen: true,
    openTime: '09:00',
    closeTime: '20:00',
    hasBreak: true,
    breakStart: '13:00',
    breakEnd: '14:00',
  },
  {
    dayOfWeek: 3,
    dayName: 'Wednesday',
    isOpen: true,
    openTime: '09:00',
    closeTime: '20:00',
    hasBreak: true,
    breakStart: '13:00',
    breakEnd: '14:00',
  },
  {
    dayOfWeek: 4,
    dayName: 'Thursday',
    isOpen: true,
    openTime: '09:00',
    closeTime: '20:00',
    hasBreak: true,
    breakStart: '13:00',
    breakEnd: '14:00',
  },
  {
    dayOfWeek: 5,
    dayName: 'Friday',
    isOpen: true,
    openTime: '09:00',
    closeTime: '20:00',
    hasBreak: true,
    breakStart: '13:00',
    breakEnd: '14:00',
  },
  {
    dayOfWeek: 6,
    dayName: 'Saturday',
    isOpen: true,
    openTime: '09:30',
    closeTime: '18:00',
    hasBreak: true,
    breakStart: '13:00',
    breakEnd: '14:00',
  },
];

export function timeToMinutes(hhmm: string): number {
  const [h, m] = hhmm.split(':').map((v) => parseInt(v, 10));
  return (h || 0) * 60 + (m || 0);
}

export function minutesToTime(mins: number): string {
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

export function formatTime12(hhmm: string): string {
  const [hStr, mStr] = hhmm.split(':');
  let h = parseInt(hStr, 10);
  const ampm = h >= 12 ? 'PM' : 'AM';
  h = h % 12;
  if (h === 0) h = 12;
  return `${String(h).padStart(2, '0')}:${mStr} ${ampm}`;
}

export function formatSlotTimeRange(start: string, end: string): string {
  return `${formatTime12(start)} – ${formatTime12(end)}`;
}

export function getPeriod(
  startMinutes: number,
): 'morning' | 'afternoon' | 'evening' {
  if (startMinutes < 12 * 60) return 'morning';
  if (startMinutes < 16 * 60) return 'afternoon';
  return 'evening';
}

/** Is this appointment in this slot? Slots are IST wall-clock times; appointments are stored as exact instants. */
export function matchesSlot(
  appointmentAt: Date,
  dateStr: string,
  slotStart: string,
  slotEnd: string,
): boolean {
  const startMin = timeToMinutes(slotStart);
  const endMin = timeToMinutes(slotEnd);

  const ist = new Date(appointmentAt.getTime() + IST_OFFSET_MS);
  const istMin = ist.getUTCHours() * 60 + ist.getUTCMinutes();
  return istDay(appointmentAt) === dateStr && istMin >= startMin && istMin < endMin;
}

/** Days ahead a citizen can book: same as the 7 dates in the services portal's slot picker. */
const BOOKING_DAYS = 7;

const IST_OFFSET_MS = 5.5 * 60 * 60 * 1000;

/** The IST calendar day `addDays` from now, as YYYY-MM-DD. */
export function istDay(now: Date, addDays = 0): string {
  return new Date(now.getTime() + IST_OFFSET_MS + addDays * 86_400_000).toISOString().slice(0, 10);
}

/** When a slot starts: centres work in IST. */
export const slotStart = (dateStr: string, startTime: string) => new Date(`${dateStr}T${startTime}:00+05:30`);

type DayHours = Pick<
  partner_schedules,
  | 'is_active'
  | 'open_time'
  | 'close_time'
  | 'has_break'
  | 'break_start'
  | 'break_end'
  | 'slot_duration_minutes'
  | 'max_concurrent_bookings'
>;

/** A day's slots from the centre's hours, before bookings are counted. Slots that already started today are left out. */
export function buildDaySlots(
  workingHours: unknown,
  daySchedule: DayHours | null | undefined,
  dateStr: string,
  now: Date,
): { slots: TimeSlot[]; closedReason?: string } {
  const dayOfWeek = new Date(`${dateStr}T00:00:00.000Z`).getUTCDay();
  let openTime = '09:00';
  let closeTime = '20:00';
  let hasBreak = true;
  let breakStart: string | null = '13:00';
  let breakEnd: string | null = '14:00';
  let slotDuration = 30;
  let maxConcurrent = 2;

  if (daySchedule) {
    if (!daySchedule.is_active) {
      return { slots: [], closedReason: 'Center is closed on this day of the week' };
    }
    openTime = daySchedule.open_time;
    closeTime = daySchedule.close_time;
    hasBreak = daySchedule.has_break;
    breakStart = daySchedule.break_start;
    breakEnd = daySchedule.break_end;
    slotDuration = daySchedule.slot_duration_minutes || 30;
    maxConcurrent = daySchedule.max_concurrent_bookings || 2;
  } else {
    // Fallback: check the working_hours JSON or default schedule
    const dayName = DAY_NAMES[dayOfWeek] ?? '';
    const wh = (workingHours as Record<string, string[]>) || {};
    const whTimes = wh[dayName.toLowerCase()];
    if (whTimes && whTimes.length >= 2) {
      openTime = whTimes[0];
      closeTime = whTimes[1];
    } else if (dayOfWeek === 0) {
      return { slots: [], closedReason: 'Center is closed on Sundays' };
    }
  }

  const slots: TimeSlot[] = [];
  const startMin = timeToMinutes(openTime);
  const endMin = timeToMinutes(closeTime);
  const bStartMin = hasBreak && breakStart ? timeToMinutes(breakStart) : null;
  const bEndMin = hasBreak && breakEnd ? timeToMinutes(breakEnd) : null;

  let curMin = startMin;
  while (curMin + slotDuration <= endMin) {
    const slotStartMin = curMin;
    const slotEndMin = curMin + slotDuration;
    curMin += slotDuration;

    // Exclude lunch break times
    if (bStartMin !== null && bEndMin !== null) {
      if (slotStartMin < bEndMin && slotEndMin > bStartMin) {
        continue;
      }
    }

    const startTimeStr = minutesToTime(slotStartMin);
    const endTimeStr = minutesToTime(slotEndMin);
    const period = getPeriod(slotStartMin);
    const timeLabel = formatSlotTimeRange(startTimeStr, endTimeStr);
    const slotId = `slot-${dateStr}-${startTimeStr.replace(':', '')}`;

    slots.push({
      id: slotId,
      time: timeLabel,
      startTime: startTimeStr,
      endTime: endTimeStr,
      period,
      remainingCapacity: maxConcurrent,
      totalCapacity: maxConcurrent,
      isAvailable: true,
    });
  }
  return { slots: dateStr === istDay(now) ? slots.filter((s) => slotStart(dateStr, s.startTime) > now) : slots };
}

/** Take the booked places off each slot. */
export function countBookings(slots: TimeSlot[], bookedAt: (Date | null)[], dateStr: string): void {
  for (const slot of slots) {
    const booked = bookedAt.filter((at) => at && matchesSlot(at, dateStr, slot.startTime, slot.endTime)).length;
    slot.remainingCapacity = Math.max(0, slot.totalCapacity - booked);
    slot.isAvailable = slot.remainingCapacity > 0;
  }
}

@Injectable()
export class PartnersService {
  private readonly logger = new Logger(PartnersService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly storage: StorageService = new StorageService(),
    @Optional() private readonly notifications?: NotificationsService,
    @Optional() private readonly vault: VaultService = new VaultService(),
  ) {}

  /** Tell support staff (admin app push + in-app + email). Never blocks or fails the partner's action. */
  private alertSupport(title: string, body: string, partnerId: string, key: string): void {
    void this.notifications
      ?.notifyStaff(['support'], { title, body, path: `/partners/${partnerId}` }, key)
      .catch((err: Error) => this.logger.warn(`Staff alert failed (${key}): ${err.message}`));
  }

  /**
   * Tell the partner's owner + staff that staff approved or rejected them: in-app, web push, phone push
   * and email. Never blocks or fails the review.
   */
  private notifyDecision(p: {
    id: string;
    type: string;
    business_name: string;
    email?: string | null;
    verification_status: string;
    verification_note: string | null;
    updated_at: Date;
  }): void {
    if (!this.notifications || !['verified', 'rejected'].includes(p.verification_status)) return;
    const college = (COLLEGE_PARTNER_TYPES as readonly string[]).includes(p.type);
    const base = (process.env.PARTNER_URL ?? 'https://applyfields.vercel.app').replace(/\/$/, '');
    const approved = p.verification_status === 'verified';
    const n = approved
      ? {
          type: 'system' as const,
          title: college
            ? 'Your college desk & services are approved'
            : 'Your centre is approved on ApplyFields',
          body: college
            ? `${p.business_name} has been verified and approved. Sign in to manage your courses, fees, and student admission enquiries.`
            : `${p.business_name} is approved and live in the ApplyFields Services Hub. Citizens can see and book each of your services once staff approve it.`,
          link: `${base}${college ? '/institution/dashboard' : '/dashboard'}`,
        }
      : {
          type: 'system' as const,
          title: 'Your ApplyFields application needs changes',
          body: `${p.verification_note || 'We could not verify your documents.'} Upload the corrected document to send it back for review.`,
          link: `${base}${college ? '/institution/under-review' : '/under-review'}`,
        };
    void (async () => {
      const members = await this.prisma.partner_members.findMany({
        where: { partner_id: p.id },
        include: { users: { select: { email: true, email_verified_at: true } } },
      });
      // One per decision: a later re-approval after a rejection is a new message.
      const key = `partner_status:${p.id}:${p.verification_status}:${p.updated_at.getTime()}`;
      await this.notifications!.notifyAccount(
        members.map((m) => m.user_id),
        n,
        key,
      );

      // Also deliver directly to the registered partner/centre email if not already covered by a verified member email.
      const businessEmail = p.email?.trim();
      if (businessEmail && process.env.RESEND_API_KEY) {
        const covered = members.some(
          (m) =>
            m.users?.email?.toLowerCase() === businessEmail.toLowerCase() &&
            Boolean(m.users?.email_verified_at),
        );
        if (!covered) {
          await sendWithResend(
            businessEmail,
            renderEmail({
              title: n.title,
              body: n.body,
              url: n.link,
              unsubscribeUrl: `${base}/settings`,
              preferencesUrl: `${base}/settings`,
              sender: 'partners',
            }),
            `${key}:partner_email`,
            undefined,
            SENDERS.partners(),
          );
        }
      }
    })().catch((err: Error) => this.logger.warn(`Partner decision notice failed (${p.id}): ${err.message}`));
  }

  // =========================================================================
  // PUBLIC DIRECTORY & SEARCH
  // =========================================================================

  async listDirectory(
    query: PartnerDirectoryQuery,
  ): Promise<PartnerDirectoryResponse> {
    const where: any = {
      is_listed: true,
      verification_status: 'verified',
    };

    if (query.type) {
      // 'meeseva,csc' → either kind, so the app finds the nearest centre of both in one call
      const types = query.type.split(',').map((t) => t.trim()).filter(Boolean) as partner_type[];
      where.type = types.length > 1 ? { in: types } : types[0];
    }
    if (query.state) {
      const st = query.state.toUpperCase().trim();
      where.state_code = st === 'TG' ? 'TS' : st;
    }
    if (query.district) {
      where.district = { contains: query.district, mode: 'insensitive' };
    }
    if (query.pincode) {
      // The centre's own PIN, or one it says it serves. AND, because `q` below owns where.OR.
      const pin = query.pincode.trim();
      where.AND = [{ OR: [{ pincode: pin }, { service_areas: { has: pin } }] }];
    }
    if (query.q) {
      const q = query.q.trim();
      where.OR = [
        { business_name: { contains: q, mode: 'insensitive' } },
        { city: { contains: q, mode: 'insensitive' } },
        { district: { contains: q, mode: 'insensitive' } },
        { pincode: { contains: q } },
        { service_areas: { has: q } },
        {
          partner_services: {
            some: {
              name: { contains: q, mode: 'insensitive' },
              ...LIVE_SERVICE,
            },
          },
        },
      ];
    }
    if (query.service) {
      where.partner_services = {
        some: {
          name: { contains: query.service.trim(), mode: 'insensitive' },
          ...LIVE_SERVICE,
        },
      };
    }

    if (query.lat !== undefined && query.lng !== undefined) {
      return this.listNearest(where, query.lat, query.lng, query.limit ?? 20, query.offset ?? 0);
    }

    const [total, rows] = await Promise.all([
      this.prisma.partners.count({ where }),
      this.prisma.partners.findMany({
        where,
        take: query.limit ?? 20,
        skip: query.offset ?? 0,
        orderBy: [{ rating_avg: 'desc' }, { created_at: 'desc' }],
        include: {
          partner_services: {
            where: LIVE_SERVICE,
            take: DIRECTORY_SERVICES,
          },
        },
      }),
    ]);

    const items: PartnerSummary[] = rows.map((p) => this.mapToSummary(p));

    return { total, items: await this.withNextSlots(items) };
  }

  /**
   * Nearest first. Ranks every matching centre that has coordinates, then loads one page.
   * ponytail: ranks in memory over all matching centres' lat/lng (two numbers each). Fine
   * into the tens of thousands; past that, a PostGIS / earthdistance index on (latitude, longitude).
   */
  private async listNearest(
    where: any,
    lat: number,
    lng: number,
    limit: number,
    offset: number,
  ): Promise<PartnerDirectoryResponse> {
    const points = await this.prisma.partners.findMany({
      where: { ...where, latitude: { not: null }, longitude: { not: null } },
      select: { id: true, latitude: true, longitude: true },
    });
    const ranked = points
      .map((p) => ({ id: p.id, km: distanceKm(lat, lng, Number(p.latitude), Number(p.longitude)) }))
      .sort((a, b) => a.km - b.km);
    const page = ranked.slice(offset, offset + limit);

    const rows = await this.prisma.partners.findMany({
      where: { id: { in: page.map((p) => p.id) } },
      include: { partner_services: { where: LIVE_SERVICE, take: DIRECTORY_SERVICES } },
    });
    const byId = new Map(rows.map((r) => [r.id, r]));
    const items = page.flatMap((p) => {
      const row = byId.get(p.id);
      return row ? [{ ...this.mapToSummary(row), distance_km: Math.round(p.km * 10) / 10 }] : [];
    });
    return { total: ranked.length, items: await this.withNextSlots(items) };
  }

  /**
   * Adds each centre's next free slot, using the same rules as getAvailableSlots. Three queries for
   * the whole page, whatever its size. If they fail the directory still loads, without the times.
   */
  private async withNextSlots(items: PartnerSummary[], now = new Date()): Promise<PartnerSummary[]> {
    const ids = items.filter((p) => p.is_available).map((p) => p.id);
    if (!ids.length) return items;
    const days = Array.from({ length: BOOKING_DAYS }, (_, i) => istDay(now, i));
    const first = new Date(`${days[0]}T00:00:00.000Z`);
    const last = new Date(`${days[days.length - 1]}T00:00:00.000Z`);
    try {
      const [schedules, closures, bookings] = await Promise.all([
        this.prisma.partner_schedules.findMany({ where: { partner_id: { in: ids } } }),
        this.prisma.partner_slot_overrides.findMany({
          where: { partner_id: { in: ids }, is_closed: true, override_date: { gte: first, lte: last } },
          select: { partner_id: true, override_date: true },
        }),
        this.prisma.service_requests.findMany({
          where: {
            partner_id: { in: ids },
            status: { notIn: ['cancelled', 'rejected'] },
            // a day either side, as in getAvailableSlots: matchesSlot does the exact match
            appointment_at: { gte: new Date(first.getTime() - 86_400_000), lt: new Date(last.getTime() + 2 * 86_400_000) },
          },
          select: { partner_id: true, appointment_at: true },
        }),
      ]);

      const nextSlot = (p: PartnerSummary): string | null => {
        const booked = bookings.filter((b) => b.partner_id === p.id).map((b) => b.appointment_at);
        for (const day of days) {
          if (closures.some((c) => c.partner_id === p.id && c.override_date.toISOString().slice(0, 10) === day)) continue;
          const weekday = new Date(`${day}T00:00:00.000Z`).getUTCDay();
          const hours = schedules.find((s) => s.partner_id === p.id && s.day_of_week === weekday);
          const { slots } = buildDaySlots(p.working_hours, hours, day, now);
          countBookings(slots, booked, day);
          const free = slots.find((s) => s.isAvailable);
          if (free) return slotStart(day, free.startTime).toISOString();
        }
        return null;
      };
      return items.map((p) => (p.is_available ? { ...p, next_slot_at: nextSlot(p) } : p));
    } catch (err) {
      this.logger.warn(`Next free slots failed: ${(err as Error).message}`);
      return items;
    }
  }

  async getBySlug(slug: string): Promise<PartnerDetail> {
    const partner = await this.prisma.partners.findUnique({
      where: { slug },
      include: {
        partner_services: {
          where: LIVE_SERVICE,
          orderBy: { name: 'asc' },
        },
      },
    });

    if (
      !partner ||
      !partner.is_listed ||
      partner.verification_status !== 'verified'
    ) {
      throw new NotFoundException(
        `Partner center "${slug}" not found or not active`,
      );
    }

    return this.mapToDetail(partner);
  }

  // =========================================================================
  // ONBOARDING & PARTNER SELF-SERVICE
  // =========================================================================

  async register(
    userId: string | null,
    input: PartnerRegistrationInput,
  ): Promise<PartnerDetail> {
    const baseSlug = slugify(input.business_name) || 'partner';
    let slug = baseSlug;
    let counter = 1;

    // Check slug collision
    while (await this.prisma.partners.findUnique({ where: { slug } })) {
      slug = `${baseSlug}-${input.pincode ? input.pincode.slice(-4) : counter}`;
      counter++;
    }

    const isCollege = (COLLEGE_PARTNER_TYPES as readonly string[]).includes(input.type);
    const institutionId = isCollege ? input.institution_id ?? null : null;
    if (institutionId) {
      const [inst, owner] = await Promise.all([
        this.prisma.institutions.findUnique({ where: { id: institutionId }, select: { id: true } }),
        this.prisma.partners.findFirst({
          where: { institution_id: institutionId, verification_status: 'verified' },
          select: { id: true },
        }),
      ]);
      if (!inst) throw new BadRequestException('That college was not found. Pick it again from the list.');
      if (owner) {
        throw new ConflictException('This college already has an approved desk on ApplyFields. Contact support if that is wrong.');
      }
    }

    const services = isCollege ? [] : input.services ?? [];
    const catalogIds = [...new Set(services.flatMap((s) => (s.service_id ? [s.service_id] : [])))];
    if (catalogIds.length) {
      const found = await this.prisma.gov_services.count({ where: { id: { in: catalogIds } } });
      if (found !== catalogIds.length) throw new BadRequestException('One of the selected services no longer exists. Reload and try again.');
    }

    const tax = input.tax && !isCollege ? this.taxColumns(input.tax) : null;

    const partner = await this.prisma.$transaction(async (tx) => {
      const created = await tx.partners.create({
        data: {
          slug,
          institution_id: institutionId,
          type: input.type as partner_type,
          business_name: input.business_name,
          owner_name: input.owner_name,
          phone: input.phone,
          whatsapp: input.whatsapp || input.phone,
          email: input.email,
          address: input.address,
          state_code: input.state_code.toUpperCase(),
          district: input.district,
          city: input.city,
          pincode: input.pincode,
          latitude:
            input.latitude !== undefined && input.latitude !== null
              ? input.latitude
              : null,
          longitude:
            input.longitude !== undefined && input.longitude !== null
              ? input.longitude
              : null,
          service_areas: input.service_areas ?? [],
          working_hours: input.working_hours ?? {},
          description: input.description,
          verification_status: 'pending',
          is_listed: false,
          is_available: true,
        },
      });

      if (services.length) {
        await tx.partner_services.createMany({
          data: services.map((s) => ({
            partner_id: created.id,
            service_id: s.service_id ?? null,
            name: s.name,
            charge_paise: s.charge_paise ?? null,
          })),
        });
      }

      if (tax) await tx.partner_tax_details.create({ data: { partner_id: created.id, ...tax } });

      if (userId) {
        await tx.partner_members.create({
          data: {
            partner_id: created.id,
            user_id: userId,
            role: 'owner',
          },
        });
      }

      return created;
    });

    // Staff hear about the new partner once its KYC files are all in (uploadDocument), not at sign-up:
    // the partner may skip KYC for now.
    return this.mapToDetail({ ...partner, partner_services: [] });
  }

  /** Founder §20.6: completed services, earnings, commission, pending/paid amounts, payout history. Owner only. */
  async getEarnings(userId: string): Promise<PartnerEarningsSummary> {
    const membership = await this.requirePartnerOwner(userId);
    if (membership.role !== 'owner') {
      throw new ForbiddenException('Earnings are visible to the centre owner only.');
    }
    const status = await this.prisma.partners.findUnique({
      where: { id: membership.partner_id },
      select: { verification_status: true },
    });
    if (status?.verification_status !== 'verified') {
      throw new ForbiddenException('The cash drawer opens once ApplyFields approves your centre.');
    }
    const partnerId = membership.partner_id;
    const completed = { partner_id: partnerId, status: 'completed' as const };

    const [totals, unpriced, payouts, recent] = await Promise.all([
      this.prisma.service_requests.aggregate({ where: completed, _count: true, _sum: { final_paise: true } }),
      this.prisma.service_requests.count({ where: { ...completed, final_paise: null } }),
      this.prisma.partner_payouts.findMany({ where: { partner_id: partnerId }, orderBy: { period_end: 'desc' } }),
      this.prisma.service_requests.findMany({
        where: completed,
        orderBy: { completed_at: 'desc' },
        take: 20,
        select: {
          id: true,
          final_paise: true,
          completed_at: true,
          partner_services: { select: { name: true } },
          gov_services: { select: { name: true } },
        },
      }),
    ]);

    // Settled = covered by a payout period. Everything completed after the latest period is unsettled.
    const lastEnd = payouts.find((p) => p.status !== 'failed')?.period_end ?? null;
    const unsettled = await this.prisma.service_requests.aggregate({
      where: { ...completed, ...(lastEnd ? { completed_at: { gte: addDays(lastEnd, 1) } } : {}) },
      _sum: { final_paise: true },
    });

    const sum = (status: string[], key: 'net_paise' | 'commission_paise') =>
      payouts.filter((p) => status.includes(p.status)).reduce((s, p) => s + p[key], 0);

    return {
      completed_count: totals._count,
      unpriced_count: unpriced,
      gross_paise: totals._sum.final_paise ?? 0,
      commission_paise: sum(['pending', 'processing', 'paid'], 'commission_paise'),
      paid_paise: sum(['paid'], 'net_paise'),
      pending_payout_paise: sum(['pending', 'processing'], 'net_paise'),
      unsettled_paise: unsettled._sum.final_paise ?? 0,
      last_settled_until: lastEnd ? lastEnd.toISOString().slice(0, 10) : null,
      recent: recent.map((r) => ({
        id: r.id,
        service_name: r.partner_services?.name ?? r.gov_services?.name ?? null,
        final_paise: r.final_paise,
        completed_at: r.completed_at?.toISOString() ?? null,
      })),
      payouts: payouts.map((p) => ({
        id: p.id,
        period_start: p.period_start.toISOString().slice(0, 10),
        period_end: p.period_end.toISOString().slice(0, 10),
        gross_paise: p.gross_paise,
        commission_paise: p.commission_paise,
        net_paise: p.net_paise,
        status: p.status,
        paid_at: p.paid_at?.toISOString() ?? null,
        reference: p.reference,
      })),
    };
  }

  async getPartnerForUser(userId: string): Promise<PartnerDetail> {
    const membership = await this.prisma.partner_members.findFirst({
      where: { user_id: userId },
      include: {
        partners: {
          include: {
            partner_services: {
              orderBy: { created_at: 'desc' },
            },
            partner_documents: {
              orderBy: { created_at: 'desc' },
            },
          },
        },
      },
    });

    if (!membership || !membership.partners) {
      throw new NotFoundException(
        'No partner center profile found linked to this account.',
      );
    }

    return this.mapToDetail(membership.partners);
  }

  async updateProfile(
    userId: string,
    input: PartnerUpdateInput,
  ): Promise<PartnerDetail> {
    const membership = await this.requirePartnerOwner(userId);

    const updated = await this.prisma.partners.update({
      where: { id: membership.partner_id },
      data: {
        ...(input.business_name && { business_name: input.business_name }),
        ...(input.description !== undefined && {
          description: input.description,
        }),
        ...(input.owner_name && { owner_name: input.owner_name }),
        ...(input.phone && { phone: input.phone }),
        ...(input.whatsapp && { whatsapp: input.whatsapp }),
        ...(input.address && { address: input.address }),
        ...(input.state_code && { state_code: input.state_code.toUpperCase() }),
        ...(input.district && { district: input.district }),
        ...(input.city && { city: input.city }),
        ...(input.pincode && { pincode: input.pincode }),
        ...(input.latitude !== undefined && { latitude: input.latitude }),
        ...(input.longitude !== undefined && { longitude: input.longitude }),
        ...(input.working_hours && { working_hours: input.working_hours }),
        ...(input.is_available !== undefined && {
          is_available: input.is_available,
        }),
        ...(input.service_areas && { service_areas: input.service_areas }),
      },
      include: {
        partner_services: true,
        partner_documents: true,
      },
    });

    return this.mapToDetail(updated);
  }

  /** Validate typed PAN / GST / bank details and turn them into columns. The account number is stored encrypted. */
  private taxColumns(
    raw: PartnerTaxInput,
    saved?: { bank_account_enc: Uint8Array<ArrayBuffer>; bank_account_key: Uint8Array<ArrayBuffer>; bank_account_last4: string } | null,
  ) {
    const t = cleanPartnerTax(raw);
    const problem = partnerTaxProblem(t, !!saved);
    if (problem) throw new BadRequestException(problem);
    let account = saved;
    if (t.bank_account) {
      const { data, encryptedKey } = this.vault.encrypt(Buffer.from(t.bank_account, 'utf8'));
      account = {
        bank_account_enc: new Uint8Array(data),
        bank_account_key: new Uint8Array(encryptedKey),
        bank_account_last4: t.bank_account.slice(-4),
      };
    }
    return {
      pan: t.pan,
      gst_registered: t.gst_registered,
      gstin: t.gstin ?? null,
      account_holder: t.account_holder,
      ifsc: t.ifsc,
      bank_account_enc: account!.bank_account_enc,
      bank_account_key: account!.bank_account_key,
      bank_account_last4: account!.bank_account_last4,
    };
  }

  /** PAN, GST and bank details. withAccount adds the full account number (admins, to make the payout). */
  private async readTax(partnerId: string, withAccount = false): Promise<PartnerTaxResponse> {
    const row = await this.prisma.partner_tax_details.findUnique({ where: { partner_id: partnerId } });
    if (!row) return { details: null };
    return {
      details: {
        pan: row.pan,
        gst_registered: row.gst_registered,
        gstin: row.gstin,
        account_holder: row.account_holder,
        ifsc: row.ifsc,
        bank_account_last4: row.bank_account_last4,
        updated_at: row.updated_at.toISOString(),
        ...(withAccount && {
          bank_account: this.vault
            .decrypt(Buffer.from(row.bank_account_enc), Buffer.from(row.bank_account_key))
            .toString('utf8'),
        }),
      },
    };
  }

  private async requireTaxOwner(userId: string): Promise<string> {
    const membership = await this.requirePartnerOwner(userId);
    if (membership.role !== 'owner') {
      throw new ForbiddenException('Only the centre owner can see or change tax and bank details.');
    }
    return membership.partner_id;
  }

  async getTax(userId: string): Promise<PartnerTaxResponse> {
    return this.readTax(await this.requireTaxOwner(userId));
  }

  async adminGetTax(partnerId: string, withAccount: boolean): Promise<PartnerTaxResponse> {
    return this.readTax(partnerId, withAccount);
  }

  async saveTax(userId: string, input: PartnerTaxInput): Promise<PartnerTaxResponse> {
    const partnerId = await this.requireTaxOwner(userId);
    const saved = await this.prisma.partner_tax_details.findUnique({ where: { partner_id: partnerId } });
    const data = this.taxColumns(input, saved);
    // Which fields changed, never their values: this goes to the audit log.
    const changed = (['pan', 'gst_registered', 'gstin', 'account_holder', 'ifsc'] as const).filter(
      (k) => saved?.[k] !== data[k],
    ) as string[];
    if (input.bank_account?.trim()) changed.push('bank_account');

    await this.prisma.$transaction([
      this.prisma.partner_tax_details.upsert({
        where: { partner_id: partnerId },
        create: { partner_id: partnerId, ...data },
        update: { ...data, updated_at: new Date() },
      }),
      this.prisma.audit_logs.create({
        data: {
          actor_id: userId,
          action: 'partner_tax_details_saved',
          target_type: 'partner',
          target_id: partnerId,
          details: { changed },
        },
      }),
    ]);
    // A changed account is how a stolen login redirects payouts, so staff always hear about it.
    if (saved && changed.length) {
      this.alertSupport(
        'Centre changed its tax or bank details',
        `Changed: ${changed.join(', ').replace(/_/g, ' ')}. Call the centre to confirm before the next payout.`,
        partnerId,
        `staff_partner_tax:${partnerId}:${Date.now()}`,
      );
    }
    return this.readTax(partnerId);
  }

  /** A live centre added or renamed a service. One alert an hour per centre: a saved rate card adds many at once. */
  private async alertServiceReview(partnerId: string): Promise<void> {
    if (!this.notifications) return;
    const p = await this.prisma.partners
      .findUnique({ where: { id: partnerId }, select: { business_name: true, verification_status: true } })
      .catch(() => null);
    if (p?.verification_status !== 'verified') return; // still under review: staff see its services then
    this.alertSupport(
      'New services to approve',
      `${p.business_name} added or changed services. Approve them so citizens can book.`,
      partnerId,
      `staff_partner_services:${partnerId}:${Math.floor(Date.now() / 3_600_000)}`,
    );
  }

  async listServices(userId: string): Promise<PartnerServiceDetail[]> {
    const membership = await this.requirePartnerOwner(userId);

    const services = await this.prisma.partner_services.findMany({
      where: { partner_id: membership.partner_id },
      orderBy: { created_at: 'desc' },
    });

    return services.map((s) => this.mapService(s));
  }

  async addService(
    userId: string,
    input: PartnerServiceInput,
  ): Promise<PartnerServiceDetail> {
    const membership = await this.requirePartnerOwner(userId);

    const created = await this.prisma.partner_services.create({
      data: {
        partner_id: membership.partner_id,
        name: input.name,
        description: input.description,
        charge_paise: input.charge_paise,
        charge_text: input.charge_text,
        estimated_time_text: input.estimated_time_text,
        is_active: input.is_active ?? true,
        service_id: input.service_id,
      },
    });

    void this.alertServiceReview(membership.partner_id);
    return this.mapService(created);
  }

  async updateService(
    userId: string,
    serviceId: string,
    input: Partial<PartnerServiceInput>,
  ): Promise<PartnerServiceDetail> {
    const membership = await this.requirePartnerOwner(userId);

    const existing = await this.prisma.partner_services.findUnique({
      where: { id: serviceId },
    });

    if (!existing || existing.partner_id !== membership.partner_id) {
      throw new NotFoundException('Service not found or unauthorized');
    }

    // Staff approved it under its old name, so a new name is checked again. A rejected one goes back in the
    // queue once the centre corrects its name or description. Prices are the centre's own call.
    const renamed = !!input.name && input.name !== existing.name;
    const reworded = input.description !== undefined && input.description !== (existing.description ?? '');
    const review = renamed || (reworded && existing.approval_status === 'rejected');

    const updated = await this.prisma.partner_services.update({
      where: { id: serviceId },
      data: {
        ...(review && { approval_status: 'pending' as const, approval_note: null }),
        ...(input.name && { name: input.name }),
        ...(input.description !== undefined && {
          description: input.description,
        }),
        ...(input.charge_paise !== undefined && {
          charge_paise: input.charge_paise,
        }),
        ...(input.charge_text !== undefined && {
          charge_text: input.charge_text,
        }),
        ...(input.estimated_time_text !== undefined && {
          estimated_time_text: input.estimated_time_text,
        }),
        ...(input.is_active !== undefined && { is_active: input.is_active }),
      },
    });

    if (review) void this.alertServiceReview(membership.partner_id);
    return this.mapService(updated);
  }

  async deleteService(
    userId: string,
    serviceId: string,
  ): Promise<{ success: boolean }> {
    const membership = await this.requirePartnerOwner(userId);

    const existing = await this.prisma.partner_services.findUnique({
      where: { id: serviceId },
    });

    if (!existing || existing.partner_id !== membership.partner_id) {
      throw new NotFoundException('Service not found or unauthorized');
    }

    await this.prisma.partner_services.delete({
      where: { id: serviceId },
    });

    return { success: true };
  }

  async uploadDocument(
    userId: string,
    doc: PartnerDocumentUploadInput,
  ): Promise<PartnerDocumentSummary> {
    const membership = await this.requirePartnerOwner(userId);

    const base64 = doc.file_base64.includes(';base64,')
      ? doc.file_base64.split(';base64,')[1]
      : doc.file_base64;
    const buffer = Buffer.from(base64, 'base64');
    if (buffer.length === 0) throw new BadRequestException('The file is empty.');
    if (buffer.length > MAX_PARTNER_DOCUMENT_BYTES) {
      throw new BadRequestException('The file is larger than 10 MB.');
    }

    const safeName = doc.file_name.replace(/[^a-zA-Z0-9._-]/g, '_');
    const path = `partners/${membership.partner_id}/${doc.document_kind}/${Date.now()}_${safeName}`;
    const { data: encryptedData, encryptedKey } = this.vault.encrypt(buffer);
    const uploaded = await this.storage.upload(
      this.storage.documentsBucket,
      path,
      encryptedData,
      doc.mime_type,
    );
    // No record without a file: admin would approve against nothing.
    if (!uploaded) {
      throw new ServiceUnavailableException('Could not store the file right now. Please try again.');
    }

    // A rejected partner fixing their documents goes back in the review queue.
    await this.prisma.partners.updateMany({
      where: { id: membership.partner_id, verification_status: 'rejected' },
      data: { verification_status: 'pending' },
    });

    const created = await this.prisma.partner_documents.create({
      data: {
        partner_id: membership.partner_id,
        document_kind: doc.document_kind,
        storage_path: path,
        encrypted_key: new Uint8Array(encryptedKey),
        status: 'pending',
      },
    });

    if (this.notifications) {
      const p = await this.prisma.partners
        .findUnique({
          where: { id: membership.partner_id },
          select: {
            business_name: true,
            type: true,
            partner_documents: { where: { status: { not: 'rejected' } }, select: { id: true, document_kind: true } },
          },
        })
        .catch(() => null);
      const name = p?.business_name ?? 'A partner';
      const kinds = new Set(p?.partner_documents.map((d) => d.document_kind));
      const college = !!p && (COLLEGE_PARTNER_TYPES as readonly string[]).includes(p.type);
      const required: readonly string[] = college ? REQUIRED_COLLEGE_DOCUMENTS : REQUIRED_CENTRE_DOCUMENTS;
      const complete = required.every((k) => kinds.has(k));
      // This upload is the one that completed the set (first file of a required kind).
      const justCompleted =
        complete &&
        required.includes(doc.document_kind) &&
        !p!.partner_documents.some((d) => d.document_kind === doc.document_kind && d.id !== created.id);
      if (justCompleted) {
        this.alertSupport(
          college ? 'New college ready for review' : 'New centre ready for review',
          `${name} sent all KYC documents. Check them and approve or reject.`,
          membership.partner_id,
          `staff_partner_ready:${created.id}`,
        );
      } else if (complete) {
        // A replacement file after the set was complete. Mid-onboarding uploads stay quiet.
        this.alertSupport(
          'KYC document to check',
          `${name} uploaded ${doc.document_kind.replace(/_/g, ' ')}.`,
          membership.partner_id,
          `staff_kyc_doc:${created.id}`,
        );
      }
    }

    return {
      id: created.id,
      partner_id: created.partner_id,
      document_kind: created.document_kind,
      storage_path: created.storage_path,
      status: created.status as PartnerVerificationStatus,
      reviewer_note: created.reviewer_note,
      reviewed_at: created.reviewed_at
        ? created.reviewed_at.toISOString()
        : null,
      created_at: created.created_at.toISOString(),
    };
  }

  // =========================================================================
  // SCHEDULE & SLOT RESERVATION ENGINE (Session 18)
  // =========================================================================

  async getScheduleForUser(userId: string): Promise<PartnerScheduleMatrix> {
    const membership = await this.requirePartnerOwner(userId);
    return this.getScheduleForPartner(membership.partner_id);
  }

  async getScheduleForPartner(
    partnerId: string,
  ): Promise<PartnerScheduleMatrix> {
    const partner = await this.prisma.partners.findUnique({
      where: { id: partnerId },
    });
    if (!partner) {
      throw new NotFoundException('Partner not found');
    }

    const [dbSchedules, dbOverrides] = await Promise.all([
      this.prisma.partner_schedules.findMany({
        where: { partner_id: partnerId },
        orderBy: { day_of_week: 'asc' },
      }),
      this.prisma.partner_slot_overrides.findMany({
        where: { partner_id: partnerId },
        orderBy: { override_date: 'asc' },
      }),
    ]);

    const slotDuration = dbSchedules[0]?.slot_duration_minutes ?? 30;
    const maxConcurrent = dbSchedules[0]?.max_concurrent_bookings ?? 2;

    const scheduleMap = new Map<number, (typeof dbSchedules)[0]>();
    for (const s of dbSchedules) {
      scheduleMap.set(s.day_of_week, s);
    }

    const workingHours =
      (partner.working_hours as Record<string, string[]>) || {};

    const schedule: DaySchedule[] = [];
    for (let day = 0; day <= 6; day++) {
      const dayName = DAY_NAMES[day] ?? `Day ${day}`;
      const existing = scheduleMap.get(day);
      if (existing) {
        schedule.push({
          dayOfWeek: existing.day_of_week,
          dayName,
          isOpen: existing.is_active,
          openTime: existing.open_time,
          closeTime: existing.close_time,
          hasBreak: existing.has_break,
          breakStart: existing.break_start,
          breakEnd: existing.break_end,
        });
      } else {
        const defaultDay = DEFAULT_SCHEDULE.find((d) => d.dayOfWeek === day);
        const whTimes = workingHours[dayName.toLowerCase()];
        if (whTimes && whTimes.length >= 2) {
          schedule.push({
            dayOfWeek: day,
            dayName,
            isOpen: true,
            openTime: whTimes[0] ?? '09:00',
            closeTime: whTimes[1] ?? '20:00',
            hasBreak: defaultDay?.hasBreak ?? true,
            breakStart: defaultDay?.breakStart ?? '13:00',
            breakEnd: defaultDay?.breakEnd ?? '14:00',
          });
        } else if (defaultDay) {
          schedule.push({ ...defaultDay, dayName });
        } else {
          schedule.push({
            dayOfWeek: day,
            dayName,
            isOpen: day !== 0,
            openTime: '09:00',
            closeTime: '20:00',
            hasBreak: true,
            breakStart: '13:00',
            breakEnd: '14:00',
          });
        }
      }
    }

    const holidayOverrides: HolidayOverride[] = dbOverrides.map((o) => ({
      id: o.id,
      date:
        o.override_date instanceof Date
          ? o.override_date.toISOString().slice(0, 10)
          : String(o.override_date).slice(0, 10),
      isClosed: o.is_closed,
      reason: o.reason,
    }));

    return {
      partnerId,
      schedule,
      slotDuration,
      maxConcurrent,
      isEmergencyPaused: !partner.is_available,
      holidayOverrides,
      updatedAt: partner.updated_at.toISOString(),
    };
  }

  async updateSchedule(
    userId: string,
    input: UpdatePartnerScheduleInput,
  ): Promise<PartnerScheduleMatrix> {
    const membership = await this.requirePartnerOwner(userId);
    const partnerId = membership.partner_id;

    // Update partner availability (emergency pause) and sync working_hours JSON
    const workingHours: Record<string, string[]> = {};
    for (const day of input.schedule) {
      if (day.isOpen) {
        const dayName = DAY_NAMES[day.dayOfWeek] || `day_${day.dayOfWeek}`;
        workingHours[dayName.toLowerCase()] = [day.openTime, day.closeTime];
      }
    }

    await this.prisma.partners.update({
      where: { id: partnerId },
      data: {
        ...(input.isEmergencyPaused !== undefined && {
          is_available: !input.isEmergencyPaused,
        }),
        working_hours: workingHours,
      },
    });

    // Upsert day schedules
    for (const day of input.schedule) {
      await this.prisma.partner_schedules.upsert({
        where: {
          partner_id_day_of_week: {
            partner_id: partnerId,
            day_of_week: day.dayOfWeek,
          },
        },
        create: {
          partner_id: partnerId,
          day_of_week: day.dayOfWeek,
          open_time: day.openTime,
          close_time: day.closeTime,
          has_break: day.hasBreak ?? false,
          break_start: day.breakStart ?? null,
          break_end: day.breakEnd ?? null,
          slot_duration_minutes: input.slotDuration,
          max_concurrent_bookings: input.maxConcurrent,
          is_active: day.isOpen,
        },
        update: {
          open_time: day.openTime,
          close_time: day.closeTime,
          has_break: day.hasBreak ?? false,
          break_start: day.breakStart ?? null,
          break_end: day.breakEnd ?? null,
          slot_duration_minutes: input.slotDuration,
          max_concurrent_bookings: input.maxConcurrent,
          is_active: day.isOpen,
          updated_at: new Date(),
        },
      });
    }

    // Upsert holiday overrides if provided
    if (input.holidayOverrides && input.holidayOverrides.length > 0) {
      for (const hol of input.holidayOverrides) {
        const overrideDate = new Date(`${hol.date}T00:00:00.000Z`);
        await this.prisma.partner_slot_overrides.upsert({
          where: {
            partner_id_override_date: {
              partner_id: partnerId,
              override_date: overrideDate,
            },
          },
          create: {
            partner_id: partnerId,
            override_date: overrideDate,
            is_closed: hol.isClosed ?? true,
            reason: hol.reason ?? null,
          },
          update: {
            is_closed: hol.isClosed ?? true,
            reason: hol.reason ?? null,
          },
        });
      }
    }

    return this.getScheduleForPartner(partnerId);
  }

  async addOverride(
    userId: string,
    input: CreateSlotOverrideInput,
  ): Promise<HolidayOverride> {
    const membership = await this.requirePartnerOwner(userId);
    const partnerId = membership.partner_id;
    const overrideDate = new Date(`${input.date}T00:00:00.000Z`);

    const record = await this.prisma.partner_slot_overrides.upsert({
      where: {
        partner_id_override_date: {
          partner_id: partnerId,
          override_date: overrideDate,
        },
      },
      create: {
        partner_id: partnerId,
        override_date: overrideDate,
        is_closed: input.isClosed ?? true,
        reason: input.reason ?? null,
      },
      update: {
        is_closed: input.isClosed ?? true,
        reason: input.reason ?? null,
      },
    });

    return {
      id: record.id,
      date: input.date,
      isClosed: record.is_closed,
      reason: record.reason,
    };
  }

  async removeOverride(
    userId: string,
    overrideId: string,
  ): Promise<{ success: boolean }> {
    const membership = await this.requirePartnerOwner(userId);
    const partnerId = membership.partner_id;

    const existing = await this.prisma.partner_slot_overrides.findUnique({
      where: { id: overrideId },
    });

    if (!existing || existing.partner_id !== partnerId) {
      throw new NotFoundException('Override not found or unauthorized');
    }

    await this.prisma.partner_slot_overrides.delete({
      where: { id: overrideId },
    });

    return { success: true };
  }

  async getAvailableSlots(
    partnerIdOrSlug: string,
    dateStr: string,
  ): Promise<AvailableSlotsResponse> {
    if (!dateStr || !/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
      throw new BadRequestException(
        'A valid date query parameter in YYYY-MM-DD format is required',
      );
    }

    const isUuid =
      /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
        partnerIdOrSlug,
      );
    const partner = isUuid
      ? await this.prisma.partners.findUnique({
          where: { id: partnerIdOrSlug },
        })
      : await this.prisma.partners.findUnique({
          where: { slug: partnerIdOrSlug },
        });

    if (!partner) {
      throw new NotFoundException('Partner center not found');
    }

    const [year, month, day] = dateStr.split('-').map(Number);
    const dateObj = new Date(Date.UTC(year, month - 1, day));
    const dayOfWeek = dateObj.getUTCDay(); // 0 = Sun, 1 = Mon ... 6 = Sat

    // 1. Emergency Pause check
    if (!partner.is_available) {
      return {
        partnerId: partner.id,
        date: dateStr,
        dayOfWeek,
        isClosed: true,
        closedReason: 'Center is temporarily closed / emergency paused today',
        totalSlots: 0,
        availableSlotsCount: 0,
        slots: [],
      };
    }

    // 2. Blackout dates check in partner_slot_overrides
    const overrideDate = new Date(`${dateStr}T00:00:00.000Z`);
    const override = await this.prisma.partner_slot_overrides.findUnique({
      where: {
        partner_id_override_date: {
          partner_id: partner.id,
          override_date: overrideDate,
        },
      },
    });

    if (override && override.is_closed) {
      return {
        partnerId: partner.id,
        date: dateStr,
        dayOfWeek,
        isClosed: true,
        closedReason:
          override.reason || 'Closed for holiday or scheduled event',
        totalSlots: 0,
        availableSlotsCount: 0,
        slots: [],
      };
    }

    // 3. Operating hours check in partner_schedules
    const daySchedule = await this.prisma.partner_schedules.findUnique({
      where: {
        partner_id_day_of_week: {
          partner_id: partner.id,
          day_of_week: dayOfWeek,
        },
      },
    });

    // 4. Discrete slots for the day
    const { slots, closedReason } = buildDaySlots(partner.working_hours, daySchedule, dateStr, new Date());
    if (closedReason) {
      return {
        partnerId: partner.id,
        date: dateStr,
        dayOfWeek,
        isClosed: true,
        closedReason,
        totalSlots: 0,
        availableSlotsCount: 0,
        slots: [],
      };
    }

    // 5. Query active bookings for capacity deduction
    const activeBookings = await this.prisma.service_requests.findMany({
      where: {
        partner_id: partner.id,
        status: {
          notIn: ['cancelled', 'rejected'],
        },
        appointment_at: {
          gte: new Date(Date.UTC(year, month - 1, day - 1, 0, 0, 0)),
          lte: new Date(Date.UTC(year, month - 1, day + 1, 23, 59, 59)),
        },
      },
      select: {
        id: true,
        appointment_at: true,
      },
    });

    countBookings(slots, activeBookings.map((b) => b.appointment_at), dateStr);

    return {
      partnerId: partner.id,
      date: dateStr,
      dayOfWeek,
      isClosed: false,
      totalSlots: slots.length,
      availableSlotsCount: slots.filter((s) => s.isAvailable).length,
      slots,
    };
  }

  // =========================================================================
  // ADMIN WORKFLOWS & VERIFICATION (StaffGuard)
  // =========================================================================

  async adminListPartners(query: {
    status?: string;
    type?: string;
    q?: string;
    /** 'pending': only approved centres that have services waiting for approval. */
    services?: string;
    page?: number;
    limit?: number;
  }): Promise<AdminPartnerListResponse> {
    const page = Math.max(1, query.page ?? 1);
    const limit = Math.max(1, Math.min(100, query.limit ?? 20));
    const skip = (page - 1) * limit;

    const where: any = {};
    if (query.status) {
      where.verification_status = query.status as verification_status;
    }
    if (query.type) {
      where.type = query.type as partner_type;
    }
    if (query.services === 'pending') {
      where.verification_status = 'verified';
      where.partner_services = { some: { is_active: true, approval_status: 'pending' } };
    }
    if (query.q) {
      const q = query.q.trim();
      where.OR = [
        { business_name: { contains: q, mode: 'insensitive' } },
        { owner_name: { contains: q, mode: 'insensitive' } },
        { city: { contains: q, mode: 'insensitive' } },
        { district: { contains: q, mode: 'insensitive' } },
        { phone: { contains: q } },
      ];
    }

    const [total, rows] = await Promise.all([
      this.prisma.partners.count({ where }),
      this.prisma.partners.findMany({
        where,
        take: limit,
        skip,
        orderBy: { created_at: 'desc' },
        include: {
          partner_members: {
            take: 1,
            include: {
              users: { select: { id: true, email: true } },
            },
          },
          partner_services: { where: { is_active: true } },
          _count: {
            select: { partner_documents: true },
          },
        },
      }),
    ]);

    const items: AdminPartnerItem[] = rows.map((p) => {
      const summary = this.mapToSummary(p);
      const ownerMember = p.partner_members?.[0];
      return {
        ...summary,
        owner_user_id: ownerMember?.users?.id ?? null,
        owner_user_email: ownerMember?.users?.email ?? null,
        documents_count: p._count?.partner_documents ?? 0,
        pending_services_count: p.partner_services.filter((s) => s.approval_status === 'pending').length,
        created_at: p.created_at.toISOString(),
        updated_at: p.updated_at.toISOString(),
      };
    });

    return { total, items };
  }

  async adminVerifyPartner(
    partnerId: string,
    reviewerId: string,
    input: AdminPartnerVerifyInput,
  ): Promise<PartnerDetail> {
    const existing = await this.prisma.partners.findUnique({
      where: { id: partnerId },
      include: { partner_documents: { select: { document_kind: true, status: true } } },
    });
    if (!existing) {
      throw new NotFoundException(`Partner with ID "${partnerId}" not found`);
    }

    if (input.verification_status === 'verified') {
      const required: readonly string[] = (COLLEGE_PARTNER_TYPES as readonly string[]).includes(existing.type)
        ? REQUIRED_COLLEGE_DOCUMENTS
        : REQUIRED_CENTRE_DOCUMENTS;
      const approved = new Set(
        existing.partner_documents.filter((d) => d.status === 'verified').map((d) => d.document_kind),
      );
      const missing = required.filter((k) => !approved.has(k));
      if (missing.length) {
        throw new BadRequestException(
          `Approve these documents first: ${missing.map((k) => k.replace(/_/g, ' ')).join(', ')}.`,
        );
      }
    }

    const updated = await this.prisma.partners.update({
      where: { id: partnerId },
      data: {
        verification_status: input.verification_status as verification_status,
        // Shown to the partner on their under-review page (why it was rejected / what to fix).
        verification_note: input.reviewer_note ?? null,
        is_listed: input.is_listed,
        verified_by: reviewerId,
        verified_at: new Date(),
        updated_at: new Date(),
      },
      include: {
        partner_services: true,
        partner_documents: true,
      },
    });
    if (updated.verification_status !== existing.verification_status) this.notifyDecision(updated);

    return this.mapToDetail(updated);
  }

  /** Approve or reject some of a centre's services. Citizens see and book only approved ones. */
  async adminVerifyServices(
    partnerId: string,
    reviewerId: string,
    input: AdminPartnerServiceVerifyInput,
  ): Promise<PartnerServiceDetail[]> {
    const partner = await this.prisma.partners.findUnique({
      where: { id: partnerId },
      select: { business_name: true, verification_status: true, partner_services: { select: { id: true, name: true } } },
    });
    if (!partner) throw new NotFoundException(`Partner with ID "${partnerId}" not found`);
    const picked = partner.partner_services.filter((s) => input.service_ids.includes(s.id));
    if (picked.length !== new Set(input.service_ids).size) {
      throw new BadRequestException('One of these services is no longer on the centre\'s rate card. Reload and try again.');
    }

    const approved = input.status === 'verified';
    await this.prisma.$transaction([
      this.prisma.partner_services.updateMany({
        where: { id: { in: input.service_ids }, partner_id: partnerId },
        data: { approval_status: input.status, approval_note: approved ? null : input.note, updated_at: new Date() },
      }),
      this.prisma.audit_logs.create({
        data: {
          actor_id: reviewerId,
          action: approved ? 'partner_services_approved' : 'partner_services_rejected',
          target_type: 'partner',
          target_id: partnerId,
          details: { service_ids: input.service_ids, note: input.note ?? null },
        },
      }),
    ]);

    // Approvals during the centre's own review stay quiet: "Your centre is approved" follows.
    if (this.notifications && (!approved || partner.verification_status === 'verified')) {
      const what = picked.length === 1 ? `"${picked[0].name}"` : `${picked.length} services`;
      const link = `${(process.env.PARTNER_URL ?? 'https://applyfields.vercel.app').replace(/\/$/, '')}/services`;
      const at = Date.now();
      void this.prisma.partner_members
        .findMany({ where: { partner_id: partnerId }, select: { user_id: true } })
        .then((members) =>
          this.notifications!.notify(
            members.map((m) => m.user_id),
            {
              type: 'system',
              title: approved ? `${what} approved` : `${what} not approved`,
              body: approved
                ? `Citizens can now book ${picked.length === 1 ? 'it' : 'them'} at ${partner.business_name}.`
                : `${input.note} Correct it on your rate card to send it back for review.`,
              link,
            },
            () => `partner_services:${partnerId}:${at}`,
          ),
        )
        .catch((err: Error) => this.logger.warn(`Service review message failed for ${partnerId}: ${err.message}`));
    }

    const services = await this.prisma.partner_services.findMany({
      where: { partner_id: partnerId },
      orderBy: { created_at: 'desc' },
    });
    return services.map((s) => this.mapService(s));
  }

  async adminGetPartner(partnerId: string): Promise<PartnerDetail> {
    const existing = await this.prisma.partners.findUnique({
      where: { id: partnerId },
      include: {
        partner_services: true,
        partner_documents: { orderBy: { created_at: 'desc' } },
      },
    });
    if (!existing) {
      throw new NotFoundException(`Partner with ID "${partnerId}" not found`);
    }
    const detail = this.mapToDetail(existing);
    const baseUrl = (process.env.API_URL || process.env.NEXT_PUBLIC_API_URL || '').replace(/\/$/, '');
    detail.documents = (detail.documents ?? []).map((d) => ({
      ...d,
      url: `${baseUrl}/api/v1/admin/partners/documents/${d.id}/file`,
    }));
    return detail;
  }

  async getPartnerDocumentFile(documentId: string): Promise<{ buffer: Buffer; fileName: string; mimeType: string }> {
    const doc = await this.prisma.partner_documents.findUnique({
      where: { id: documentId },
    });
    if (!doc) {
      throw new NotFoundException(`Partner document with ID "${documentId}" not found`);
    }

    let rawBytes: Buffer | null = null;
    if (existsSync(doc.storage_path)) {
      rawBytes = readFileSync(doc.storage_path);
    } else if (this.storage) {
      rawBytes = await this.storage.download(this.storage.documentsBucket, doc.storage_path);
    }
    if (!rawBytes) {
      throw new NotFoundException('Document file not found in storage.');
    }
    const encryptedKey = doc.encrypted_key ? Buffer.from(doc.encrypted_key) : null;
    const buffer = this.vault.decrypt(rawBytes, encryptedKey);
    const ext = doc.storage_path.replace(/\.enc$/i, '').split('.').pop() || 'pdf';
    const mimeType = ext === 'png' ? 'image/png' : ext === 'jpg' || ext === 'jpeg' ? 'image/jpeg' : 'application/pdf';
    return {
      buffer,
      fileName: `${doc.document_kind}.${ext}`,
      mimeType,
    };
  }

  /** Colleges: the authorisation letter (PDF) their principal signs, stamps and uploads back. Owner only. */
  async authorizationLetter(userId: string): Promise<{ pdf: Uint8Array; slug: string }> {
    const { partner_id } = await this.requirePartnerOwner(userId);
    const p = await this.prisma.partners.findUnique({ where: { id: partner_id } });
    if (!p || !(COLLEGE_PARTNER_TYPES as readonly string[]).includes(p.type)) {
      throw new BadRequestException('The authorisation letter is only for colleges.');
    }
    const pdf = await buildAuthorizationLetter({
      partnerId: p.id,
      collegeName: p.business_name,
      address: [p.address, p.city, p.pincode].filter(Boolean).join(', '),
      representative: p.owner_name ?? '-',
      email: p.email,
      phone: p.phone ?? '-',
    });
    return { pdf, slug: p.slug };
  }

  async adminVerifyDocument(
    docId: string,
    reviewerId: string,
    status: 'verified' | 'rejected',
    reviewer_note?: string,
  ): Promise<PartnerDocumentSummary> {
    const existing = await this.prisma.partner_documents.findUnique({
      where: { id: docId },
    });
    if (!existing) {
      throw new NotFoundException(`Document with ID "${docId}" not found`);
    }

    const updated = await this.prisma.partner_documents.update({
      where: { id: docId },
      data: {
        status: status as verification_status,
        reviewer_note: reviewer_note ?? null,
        reviewed_by: reviewerId,
        reviewed_at: new Date(),
      },
    });

    return {
      id: updated.id,
      partner_id: updated.partner_id,
      document_kind: updated.document_kind,
      storage_path: updated.storage_path,
      status: updated.status as PartnerVerificationStatus,
      reviewer_note: updated.reviewer_note,
      reviewed_at: updated.reviewed_at
        ? updated.reviewed_at.toISOString()
        : null,
      created_at: updated.created_at.toISOString(),
    };
  }

  // =========================================================================
  // HELPERS & MAPPERS
  // =========================================================================

  private async requirePartnerOwner(userId: string) {
    const membership = await this.prisma.partner_members.findFirst({
      where: { user_id: userId },
    });
    if (!membership) {
      throw new ForbiddenException(
        'You do not have a partner account registered.',
      );
    }
    return membership;
  }

  private mapServiceSummary(s: any): PartnerServiceSummary {
    return {
      id: s.id,
      partner_id: s.partner_id,
      service_id: s.service_id,
      name: s.name,
      description: s.description,
      charge_paise: s.charge_paise,
      charge_text: s.charge_text,
      estimated_time_text: s.estimated_time_text,
      is_active: s.is_active,
      approval_status: s.approval_status,
    };
  }

  private mapService(s: any): PartnerServiceDetail {
    return {
      ...this.mapServiceSummary(s),
      approval_note: s.approval_note ?? null,
      created_at: (s.created_at ?? new Date()).toISOString(),
      updated_at: (s.updated_at ?? new Date()).toISOString(),
    };
  }

  private mapToSummary(p: any): PartnerSummary {
    return {
      id: p.id,
      slug: p.slug,
      type: p.type as PartnerType,
      business_name: p.business_name,
      description: p.description,
      logo_url: p.logo_url,
      owner_name: p.owner_name,
      phone: p.phone,
      whatsapp: p.whatsapp,
      email: p.email,
      address: p.address,
      state_code: p.state_code,
      district: p.district,
      city: p.city,
      pincode: p.pincode,
      latitude: p.latitude ? Number(p.latitude) : null,
      longitude: p.longitude ? Number(p.longitude) : null,
      service_areas: p.service_areas || [],
      working_hours: (p.working_hours as Record<string, string[]>) || {},
      is_available: p.is_available,
      verification_status: p.verification_status as PartnerVerificationStatus,
      is_listed: p.is_listed,
      rating_avg: p.rating_avg ? Number(p.rating_avg) : 0,
      rating_count: p.rating_count || 0,
      services: (p.partner_services || []).map((s: any) => this.mapServiceSummary(s)),
    };
  }

  private mapToDetail(p: any): PartnerDetail {
    const summary = this.mapToSummary(p);
    return {
      ...summary,
      institution_id: p.institution_id || null,
      verification_note: p.verification_note ?? null,
      verified_at: p.verified_at ? p.verified_at.toISOString() : null,
      created_at: p.created_at
        ? p.created_at.toISOString()
        : new Date().toISOString(),
      updated_at: p.updated_at
        ? p.updated_at.toISOString()
        : new Date().toISOString(),
      services: (p.partner_services || []).map((s: any) => this.mapService(s)),
      documents: (p.partner_documents || []).map((d: any) => ({
        id: d.id,
        partner_id: d.partner_id,
        document_kind: d.document_kind,
        storage_path: d.storage_path,
        status: d.status as PartnerVerificationStatus,
        reviewer_note: d.reviewer_note,
        reviewed_at: d.reviewed_at ? d.reviewed_at.toISOString() : null,
        created_at: d.created_at
          ? d.created_at.toISOString()
          : new Date().toISOString(),
      })),
    };
  }
}
