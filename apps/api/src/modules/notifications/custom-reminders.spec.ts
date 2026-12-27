import { describe, expect, it, vi } from 'vitest';
import { NotificationsService } from './notifications.service.js';

/** The user's own "remind me at <time>" reminders (Set reminder button). */
describe('runCustomReminders', () => {
  const at = new Date('2026-12-20T03:30:00Z');

  function setup(due: any[]) {
    const updateMany = vi.fn(async () => ({ count: 1 }));
    const prisma: any = {
      $queryRaw: vi.fn(async () => due),
      reminders: { updateMany },
      opportunities: {
        findMany: vi.fn(async () => [
          { id: 'job-1', slug: 'ssc-cgl', type: 'govt_job', title: 'SSC CGL', application_end: new Date('2026-12-31') },
        ]),
      },
    };
    const svc = new NotificationsService(prisma, {} as any, {} as any, {} as any);
    const notifyMany = vi.spyOn(svc as any, 'notifyMany').mockResolvedValue(1);
    return { svc, notifyMany, updateMany, prisma };
  }

  it('sends each claimed reminder once, even if the type is muted, keyed by its time', async () => {
    const { svc, notifyMany } = setup([{ id: 'r1', user_id: 'u1', item_id: 'job-1', note: 'Pay the fee', remind_at: at }]);
    expect(await svc.runCustomReminders()).toBe(1);
    const [items] = notifyMany.mock.calls[0] as any[];
    expect(items).toEqual([
      {
        userId: 'u1',
        key: `reminder:r1:${at.toISOString()}`, // snoozing changes remind_at → a new key → fires again
        n: expect.objectContaining({
          title: 'Reminder: SSC CGL',
          body: 'Last date: 2026-12-31. Pay the fee',
          link: '/jobs/ssc-cgl',
          always: true,
        }),
      },
    ]);
  });

  it('does no work when nothing is due', async () => {
    const { svc, notifyMany, prisma } = setup([]);
    expect(await svc.runCustomReminders()).toBe(0);
    expect(prisma.opportunities.findMany).not.toHaveBeenCalled();
    expect(notifyMany).not.toHaveBeenCalled();
  });

  it('marks claimed reminders failed when sending throws', async () => {
    const { svc, notifyMany, updateMany } = setup([{ id: 'r1', user_id: 'u1', item_id: 'job-1', note: null, remind_at: at }]);
    notifyMany.mockRejectedValueOnce(new Error('db down'));
    await expect(svc.runCustomReminders()).rejects.toThrow('db down');
    expect(updateMany).toHaveBeenCalledWith({ where: { id: { in: ['r1'] } }, data: { status: 'failed' } });
  });
});
