import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { EligibilityService } from '../eligibility/eligibility.service.js';
import { NotificationsService } from './notifications.service.js';

/** The morning message names yesterday's new listings a person qualifies for; everyone else gets the usual one. */
describe('runDailyCadence morning', () => {
  beforeEach(() => void vi.useFakeTimers({ now: new Date('2027-01-05T04:00:00Z'), toFake: ['Date'] })); // 09:30 IST
  afterEach(() => void vi.useRealTimers());

  const opp = (slug: string, type = 'govt_job') => ({
    id: `id-${slug}`, slug, type, title: slug.toUpperCase(), organizations: { name: 'Some Board', short_name: null },
  });
  const rule = (slug: string, over = {}) => ({
    opportunities: { slug }, opportunity_posts: null, age_min: null, age_max: null, age_as_on_date: null, age_relaxations: [],
    qualification_level: null, qualification_streams: [], min_percentage: null, final_year_allowed: null, gender: 'any',
    domicile_states: [], categories_allowed: [], income_max: null, other_conditions: [], ...over,
  });
  const person = (user_id: string, over = {}) => ({
    user_id, date_of_birth: new Date('2003-05-01'), gender: 'male', category: 'OBC', is_pwbd: false, is_ex_serviceman: false,
    domicile_state_code: 'TS', annual_family_income: 200000, ...over,
  });

  /** u1 is a graduate from Telangana, u2 has passed 10th in Delhi, u3 has not filled in a profile. */
  function setup(fresh: any[], rules: any[]) {
    const prisma: any = {
      users: { findMany: async () => ['u1', 'u2', 'u3'].map((id) => ({ id, user_profiles: { full_name: `${id} Name` } })) },
      opportunities: { findFirst: async () => opp('newest'), findMany: vi.fn(async () => fresh) },
      careers: { findFirst: async () => null },
      opportunity_eligibility: { findMany: async () => rules },
      user_profiles: { findMany: async () => [person('u1'), person('u2', { domicile_state_code: 'DL' })] },
      user_education: {
        findMany: async () =>
          [['u1', 'graduate'], ['u2', '10th']].map(([user_id, level]) => ({
            user_id, level, degree: null, stream: null, status: 'completed', score: null, score_type: null,
          })),
      },
    };
    const svc = new NotificationsService(prisma, {} as any, {} as any, new EligibilityService(prisma));
    const notify = vi.spyOn(svc, 'notifyMany').mockImplementation(async (items) => items.length);
    const send = async () => {
      await svc.runDailyCadence('morning');
      return Object.fromEntries(notify.mock.calls[0][0].map((i) => [i.userId, i]));
    };
    return { prisma, send };
  }

  it('counts and names the new jobs a person qualifies for', async () => {
    const { send } = setup(
      [opp('a'), opp('b'), opp('c')],
      [rule('a', { qualification_level: 'graduate' }), rule('b', { domicile_states: ['TS'] }), rule('c', { gender: 'female' })],
    );
    const sent = await send();
    expect(sent.u1.n).toMatchObject({
      type: 'profile_match', mute_key: 'daily_morning', title: '2 new jobs you qualify for', body: 'A, B', link: '/eligibility', item_id: null,
    });
  });

  it('opens the listing itself when there is one match', async () => {
    const { send } = setup([opp('a', 'scholarship')], [rule('a', { domicile_states: ['TS'] })]);
    const { u1 } = await send();
    expect(u1.n).toMatchObject({
      title: '1 new scholarship you qualify for', link: '/scholarships/a', item_type: 'opportunity', item_id: 'id-a',
    });
  });

  it('names three, counts the rest, and says listings when the kinds are mixed', async () => {
    const { send } = setup(['a', 'b', 'c', 'd'].map((s) => opp(s, s === 'd' ? 'exam' : 'govt_job')), ['a', 'b', 'c', 'd'].map((s) => rule(s)));
    const { u1 } = await send();
    expect(u1.n).toMatchObject({ title: '4 new listings you qualify for', body: 'A, B, C and 1 more', link: '/eligibility' });
  });

  it('keeps the usual message, and only one, for people with no match or no profile', async () => {
    const { send } = setup([opp('a')], [rule('a', { qualification_level: 'graduate' })]);
    const sent = await send();
    expect(Object.keys(sent)).toEqual(['u1', 'u2', 'u3']);
    expect(sent.u2.n.title).toBe('Hi u2, looking good today! ✨');
    expect(sent.u3.n.title).toBe('Hi u3, looking good today! ✨');
    expect(sent.u1.key).toBe('daily_cadence:morning:2027-01-05:u1');
  });

  it('looks at listings published yesterday, India time, that are still open', async () => {
    const { prisma, send } = setup([], []);
    await send();
    expect(prisma.opportunities.findMany.mock.calls[0][0].where).toEqual({
      status: 'published',
      published_at: { gte: new Date('2027-01-03T18:30:00Z'), lt: new Date('2027-01-04T18:30:00Z') },
      OR: [{ application_end: null }, { application_end: { gte: new Date('2027-01-05T00:00:00Z') } }],
    });
  });
});
