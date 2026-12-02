import { describe, expect, it } from 'vitest';
import { CacheService } from './cache.service.js';
import {
  checkFixedWindowLimit,
  claimReplayToken,
  isRedisConfigured,
  RedisThrottlerStorage,
} from './redis.js';
import { listJobsShared, recordJobRun } from './job-runs.js';

describe('Redis scaling fallbacks (test / single-instance mode)', () => {
  it('stays disabled in test environment', () => {
    expect(isRedisConfigured()).toBe(false);
  });

  it('claims replay tokens atomically once until expiry', async () => {
    const local = new Map<string, number>();
    const future = Date.now() + 60_000;
    expect(await claimReplayToken('handoff', 'jti-1', future, local)).toBe(true);
    expect(await claimReplayToken('handoff', 'jti-1', future, local)).toBe(false);
    expect(await claimReplayToken('handoff', 'jti-2', future, local)).toBe(true);
  });

  it('enforces fixed-window counters in local fallback', async () => {
    const local = new Map<string, { count: number; resetAt: number }>();
    const t = 2_000_000;
    expect((await checkFixedWindowLimit('k', 60_000, local, t)).count).toBe(1);
    expect((await checkFixedWindowLimit('k', 60_000, local, t + 500)).count).toBe(2);
    expect((await checkFixedWindowLimit('k', 60_000, local, t + 60_000)).count).toBe(1);
  });

  it('delegates throttler increments cleanly to fallback storage', async () => {
    const storage = new RedisThrottlerStorage();
    const r1 = await storage.increment('ip-1', 60_000, 2, 0, 'default');
    const r2 = await storage.increment('ip-1', 60_000, 2, 0, 'default');
    const r3 = await storage.increment('ip-1', 60_000, 2, 0, 'default');
    expect(r1.isBlocked).toBe(false);
    expect(r2.isBlocked).toBe(false);
    expect(r3.isBlocked).toBe(true);
    await storage.onApplicationShutdown();
  });

  it('bounds L1 CacheService entries and wraps producers', async () => {
    const cache = new CacheService();
    let calls = 0;
    const v1 = await cache.wrap('health-test', 30, async () => ++calls);
    const v2 = await cache.wrap('health-test', 30, async () => ++calls);
    expect(v1).toBe(1);
    expect(v2).toBe(1);
    cache.deletePrefix('health-');
    const v3 = await cache.wrap('health-test', 30, async () => ++calls);
    expect(v3).toBe(2);
  });

  it('records and reads scheduled job runs in fallback mode', async () => {
    recordJobRun('auto-close', true, 'Closed 0 listings');
    const jobs = await listJobsShared();
    const autoClose = jobs.find((j) => j.id === 'auto-close');
    expect(autoClose?.runs[0]?.message).toBe('Closed 0 listings');
  });
});
