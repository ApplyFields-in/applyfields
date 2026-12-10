import { BadRequestException, Body, Controller, Delete, Get, HttpCode, NotFoundException, Param, ParseUUIDPipe, Patch, Post, Req, UseGuards } from '@nestjs/common';
import type { OpportunityType, UserReminder } from '@applyfields/types';
import { z } from 'zod';
import { ZodPipe } from '../../common/zod.pipe.js';
import { PrismaService } from '../../prisma/prisma.service.js';
import { AuthGuard, type AuthenticatedRequest } from '../auth/auth.guard.js';

const MAX_PENDING = 100;
const MAX_AHEAD_MS = 2 * 365 * 86_400_000;

const when = z.coerce.date().refine((d) => {
  const ms = d.getTime() - Date.now();
  return ms > -60_000 && ms < MAX_AHEAD_MS; // a minute of slack for clocks; at most two years ahead
}, 'Pick a time in the future (within two years)');
const note = z.string().trim().max(500).nullish();
const createSchema = z.object({ slug: z.string().min(1).max(200), remind_at: when, note });
const updateSchema = z.object({ remind_at: when, note });

/**
 * The user's own reminders: "remind me about this job at <time>". Sent by
 * NotificationsService.runCustomReminders (in-app + push). Every query is scoped to the signed-in user.
 */
@Controller('reminders')
@UseGuards(AuthGuard)
export class RemindersController {
  constructor(private readonly prisma: PrismaService) {}

  /** Upcoming first (soonest on top), then the last 50 that went out. */
  @Get()
  async list(@Req() req: AuthenticatedRequest): Promise<UserReminder[]> {
    const base = { user_id: req.user.userId, kind: 'custom' };
    const [upcoming, past] = await Promise.all([
      this.prisma.reminders.findMany({ where: { ...base, status: 'pending' }, orderBy: { remind_at: 'asc' }, take: MAX_PENDING }),
      this.prisma.reminders.findMany({ where: { ...base, status: { not: 'pending' } }, orderBy: { remind_at: 'desc' }, take: 50 }),
    ]);
    const rows = [...upcoming, ...past];
    const opps = await this.prisma.opportunities.findMany({
      where: { id: { in: [...new Set(rows.map((r) => r.item_id))] } },
      select: { id: true, slug: true, type: true, title: true, application_end: true },
    });
    const oppBy = new Map(opps.map((o) => [o.id, o]));
    return rows.flatMap((r) => {
      const o = oppBy.get(r.item_id);
      return o ? [toDto(r, o)] : [];
    });
  }

  @Post()
  async create(@Req() req: AuthenticatedRequest, @Body(new ZodPipe(createSchema)) body: z.infer<typeof createSchema>): Promise<UserReminder> {
    const userId = req.user.userId;
    const opp = await this.prisma.opportunities.findFirst({
      where: { slug: body.slug, status: { in: ['published', 'closed'] } },
      select: { id: true, slug: true, type: true, title: true, application_end: true },
    });
    if (!opp) throw new NotFoundException('Opportunity not found.');
    const pending = await this.prisma.reminders.count({ where: { user_id: userId, kind: 'custom', status: 'pending' } });
    if (pending >= MAX_PENDING) throw new BadRequestException(`You can have up to ${MAX_PENDING} upcoming reminders.`);
    const row = await this.prisma.reminders.create({
      data: {
        user_id: userId,
        item_type: 'opportunity',
        item_id: opp.id,
        kind: 'custom',
        title: opp.title,
        remind_at: body.remind_at,
        note: body.note || null,
        channels: ['in_app', 'push'],
      },
    });
    return toDto(row, opp);
  }

  /** Edit or snooze: new time (and note); a reminder that already went out is armed again. */
  @Patch(':id')
  async update(
    @Req() req: AuthenticatedRequest,
    @Param('id', ParseUUIDPipe) id: string,
    @Body(new ZodPipe(updateSchema)) body: z.infer<typeof updateSchema>,
  ): Promise<UserReminder> {
    const where = { id, user_id: req.user.userId, kind: 'custom' };
    const { count } = await this.prisma.reminders.updateMany({
      where,
      data: {
        remind_at: body.remind_at,
        ...(body.note !== undefined && { note: body.note || null }),
        status: 'pending',
        sent_at: null,
        updated_at: new Date(),
      },
    });
    if (!count) throw new NotFoundException('Reminder not found.');
    const row = await this.prisma.reminders.findFirstOrThrow({ where });
    const opp = await this.prisma.opportunities.findUniqueOrThrow({
      where: { id: row.item_id },
      select: { id: true, slug: true, type: true, title: true, application_end: true },
    });
    return toDto(row, opp);
  }

  @Delete(':id')
  @HttpCode(204)
  async remove(@Req() req: AuthenticatedRequest, @Param('id', ParseUUIDPipe) id: string): Promise<void> {
    const { count } = await this.prisma.reminders.deleteMany({ where: { id, user_id: req.user.userId, kind: 'custom' } });
    if (!count) throw new NotFoundException('Reminder not found.');
  }
}

function toDto(
  r: { id: string; remind_at: Date; note: string | null; status: UserReminder['status'] },
  o: { slug: string; type: string; title: string; application_end: Date | null },
): UserReminder {
  return {
    id: r.id,
    slug: o.slug,
    type: o.type as OpportunityType,
    title: o.title,
    application_end: o.application_end?.toISOString().slice(0, 10) ?? null,
    remind_at: r.remind_at.toISOString(),
    note: r.note,
    status: r.status,
  };
}
