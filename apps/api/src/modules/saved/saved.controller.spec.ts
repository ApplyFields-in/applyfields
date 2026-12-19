import { SavedController } from './saved.controller.js';

/** Roadmap stars live in saved_items only: they must never create user_roadmaps rows (that would mean "started"). */
function setup() {
  const calls: { upsertCreate?: Record<string, unknown>; listWhere?: Record<string, unknown> } = {};
  // Only the tables the star path may touch. Anything else (e.g. user_roadmaps) is undefined and would throw.
  const prisma = {
    roadmaps: { findFirst: async () => ({ id: 'r1' }) },
    saved_items: {
      upsert: async (args: { create: Record<string, unknown> }) => {
        calls.upsertCreate = args.create;
        return { reminder_enabled: args.create.reminder_enabled };
      },
      deleteMany: async () => ({ count: 1 }),
      findMany: async (args: { where: Record<string, unknown> }) => {
        calls.listWhere = args.where;
        return [];
      },
    },
    gov_services: { findMany: async () => [] },
  };
  const opportunities = { cardMap: async () => new Map() };
  const controller = new SavedController(prisma as never, opportunities as never, {} as never);
  const req = { user: { userId: 'u1' } } as never;
  return { controller, req, calls };
}

it('starring a roadmap saves it with no reminders', async () => {
  const { controller, req, calls } = setup();
  const res = await controller.save(req, 'roadmap', 'software-engineer', {});
  expect(res).toEqual({ saved: true, reminder_enabled: false });
  expect(calls.upsertCreate).toMatchObject({ user_id: 'u1', item_type: 'roadmap', item_id: 'r1', reminder_enabled: false });
});

it('unstarring a roadmap works', async () => {
  const { controller, req } = setup();
  expect(await controller.unsave(req, 'roadmap', 'software-engineer')).toEqual({ saved: false, reminder_enabled: false });
});

it('GET /saved without ?type leaves roadmaps out (web and app Saved pages)', async () => {
  const { controller, req, calls } = setup();
  await controller.list(req);
  expect(calls.listWhere).toEqual({ user_id: 'u1', item_type: { in: ['opportunity', 'service', 'institution'] } });
});
