import { NotFoundException } from '@nestjs/common';
import { describe, expect, it, vi } from 'vitest';
import type { MaybeUserRequest } from '../auth/auth.guard.js';
import { OpportunitiesController } from './opportunities.controller.js';

function controller(item: unknown, subscribed: boolean) {
  const isUserSubscribed = vi.fn(async () => subscribed);
  const findBySlug = vi.fn(async () => item);
  const cache = { wrap: (_k: string, _s: number, fn: () => unknown) => fn() };
  const c = new OpportunitiesController({ findBySlug } as never, {} as never, cache as never, {} as never, { isUserSubscribed } as never);
  return { c, isUserSubscribed };
}
const CGL = { type: 'govt_job', title: 'SSC CGL 2026', organization: { name: 'Staff Selection Commission', short_name: 'SSC' } };
const guest = {} as MaybeUserRequest;
const user = { user: { userId: 'u1' } } as unknown as MaybeUserRequest;

describe('GET /opportunities/:slug/prepare', () => {
  it('guest: free part only, and Plus is not looked up', async () => {
    const { c, isUserSubscribed } = controller(CGL, true);
    const { guide } = await c.prepare(guest, 'x');
    expect(guide).toMatchObject({ exam: 'SSC CGL', plus: false, more: null });
    expect(isUserSubscribed).not.toHaveBeenCalled();
  });

  it('signed in without Plus: still locked', async () => {
    const { guide } = await controller(CGL, false).c.prepare(user, 'x');
    expect(guide).toMatchObject({ plus: false, more: null });
  });

  it('Plus: the whole list', async () => {
    const { c, isUserSubscribed } = controller(CGL, true);
    const { guide } = await c.prepare(user, 'x');
    expect(guide?.plus).toBe(true);
    expect(guide?.more?.books).toHaveLength(guide!.locked.books);
    expect(isUserSubscribed).toHaveBeenCalledWith('u1');
  });

  it('no matching guide → null; unknown slug → 404', async () => {
    const other = { ...CGL, title: 'Project Associate' };
    await expect(controller(other, true).c.prepare(user, 'x')).resolves.toEqual({ guide: null });
    await expect(controller(null, true).c.prepare(user, 'x')).rejects.toBeInstanceOf(NotFoundException);
  });
});
