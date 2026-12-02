import { Logger, type OnApplicationShutdown } from '@nestjs/common';
import { ThrottlerStorageService, type ThrottlerStorage } from '@nestjs/throttler';
import type { ThrottlerStorageRecord } from '@nestjs/throttler/dist/throttler-storage-record.interface.js';
import { Redis } from 'ioredis';

const logger = new Logger('RedisSupport');

let sharedClient: Redis | null = null;
let sharedUrl: string | undefined;
let lastErrorAt = 0;

function activeRedisUrl(): string | undefined {
  if (process.env.NODE_ENV === 'test' || process.env.VITEST) return undefined;
  return process.env.REDIS_URL?.trim() || undefined;
}

export function isRedisConfigured(): boolean {
  return Boolean(activeRedisUrl());
}

/**
 * Shared Redis client when REDIS_URL is configured (null in tests or single-instance dev).
 * Never throws on connection hiccups so every caller falls back cleanly to local memory.
 */
export function getRedisClient(): Redis | null {
  const url = activeRedisUrl();
  if (!url) return null;

  if (sharedClient && sharedUrl === url) {
    return sharedClient;
  }

  if (sharedClient) {
    try {
      sharedClient.disconnect();
    } catch {}
    sharedClient = null;
  }

  sharedUrl = url;
  const client = new Redis(url, {
    maxRetriesPerRequest: 2,
    enableReadyCheck: true,
    retryStrategy: (times) => Math.min(times * 500, 10_000),
  });
  client.on('error', (err) => {
    const now = Date.now();
    if (now - lastErrorAt > 30_000) {
      lastErrorAt = now;
      logger.warn(`Redis connection notice: ${err.message}`);
    }
  });
  sharedClient = client;
  return client;
}

/** Dedicated connection for Pub/Sub subscribers (ioredis requires a separate client when subscribed). */
export function createRedisSubscriber(): Redis | null {
  const url = activeRedisUrl();
  if (!url) return null;
  const sub = new Redis(url, {
    maxRetriesPerRequest: 2,
    enableReadyCheck: true,
    retryStrategy: (times) => Math.min(times * 500, 10_000),
  });
  sub.on('error', (err) => {
    const now = Date.now();
    if (now - lastErrorAt > 30_000) {
      lastErrorAt = now;
      logger.warn(`Redis subscriber notice: ${err.message}`);
    }
  });
  return sub;
}

export async function closeRedisClients(): Promise<void> {
  if (sharedClient) {
    const c = sharedClient;
    sharedClient = null;
    sharedUrl = undefined;
    try {
      await c.quit();
    } catch {
      try {
        c.disconnect();
      } catch {}
    }
  }
}

/**
 * Atomically claims a single-use token (passkey challenge / SSO handoff jti) until `expiresAtMs`.
 * Returns `true` if newly claimed, `false` if already spent.
 */
export async function claimReplayToken(
  namespace: string,
  tokenId: string,
  expiresAtMs: number,
  localMap: Map<string, number>,
): Promise<boolean> {
  const now = Date.now();
  for (const [id, exp] of localMap) {
    if (exp < now) localMap.delete(id);
  }
  if (localMap.has(tokenId)) {
    return false;
  }

  const redis = getRedisClient();
  if (redis && redis.status === 'ready') {
    try {
      const ttlSeconds = Math.max(1, Math.ceil((expiresAtMs - now) / 1000));
      const res = await redis.set(`af:once:${namespace}:${tokenId}`, '1', 'EX', ttlSeconds, 'NX');
      if (res !== 'OK') {
        return false;
      }
      localMap.set(tokenId, expiresAtMs);
      return true;
    } catch (err) {
      logger.warn(`claimReplayToken fallback to local memory: ${(err as Error).message}`);
    }
  }

  localMap.set(tokenId, expiresAtMs);
  return true;
}

export interface FixedWindowHit {
  count: number;
  retryAfterS: number;
}

/**
 * Increments a fixed-window counter in Redis when connected, or in `localMap` when single-instance.
 */
export async function checkFixedWindowLimit(
  bucketKey: string,
  windowMs: number,
  localMap: Map<string, { count: number; resetAt: number }>,
  now = Date.now(),
): Promise<FixedWindowHit> {
  const redis = getRedisClient();
  if (redis && redis.status === 'ready') {
    try {
      const key = `af:rl:${bucketKey}`;
      const count = await redis.incr(key);
      let pttl = count === 1 ? -1 : await redis.pttl(key);
      if (pttl < 0) {
        await redis.pexpire(key, windowMs);
        pttl = windowMs;
      }
      return { count, retryAfterS: Math.max(1, Math.ceil(pttl / 1000)) };
    } catch (err) {
      logger.warn(`checkFixedWindowLimit fallback to local memory: ${(err as Error).message}`);
    }
  }

  const entry = localMap.get(bucketKey);
  if (!entry || entry.resetAt <= now) {
    if (localMap.size > 50_000) {
      for (const [k, v] of localMap) {
        if (v.resetAt <= now) localMap.delete(k);
      }
    }
    localMap.set(bucketKey, { count: 1, resetAt: now + windowMs });
    return { count: 1, retryAfterS: Math.max(1, Math.ceil(windowMs / 1000)) };
  }
  entry.count += 1;
  return {
    count: entry.count,
    retryAfterS: Math.max(1, Math.ceil((entry.resetAt - now) / 1000)),
  };
}

/**
 * ThrottlerStorage backed by shared Redis when REDIS_URL is configured; otherwise delegates
 * to Nest's official in-memory ThrottlerStorageService.
 */
export class RedisThrottlerStorage implements ThrottlerStorage, OnApplicationShutdown {
  private readonly fallback = new ThrottlerStorageService();

  async increment(
    key: string,
    ttl: number,
    limit: number,
    blockDuration: number,
    throttlerName: string,
  ): Promise<ThrottlerStorageRecord> {
    const redis = getRedisClient();
    if (!redis || redis.status !== 'ready') {
      return this.fallback.increment(key, ttl, limit, blockDuration, throttlerName);
    }

    try {
      const rlKey = `af:throttle:${throttlerName}:${key}`;
      const blockKey = `${rlKey}:blocked`;

      if (blockDuration > 0) {
        const blockPttl = await redis.pttl(blockKey);
        if (blockPttl > 0) {
          return {
            totalHits: limit + 1,
            timeToExpire: Math.max(1, Math.ceil(ttl / 1000)),
            isBlocked: true,
            timeToBlockExpire: Math.max(1, Math.ceil(blockPttl / 1000)),
          };
        }
      }

      const totalHits = await redis.incr(rlKey);
      let pttl = totalHits === 1 ? -1 : await redis.pttl(rlKey);
      if (pttl < 0) {
        await redis.pexpire(rlKey, ttl);
        pttl = ttl;
      }
      const timeToExpire = Math.max(1, Math.ceil(pttl / 1000));

      if (totalHits > limit) {
        let timeToBlockExpire = timeToExpire;
        if (blockDuration > 0) {
          await redis.set(blockKey, '1', 'PX', blockDuration);
          timeToBlockExpire = Math.max(1, Math.ceil(blockDuration / 1000));
        }
        return {
          totalHits,
          timeToExpire,
          isBlocked: true,
          timeToBlockExpire,
        };
      }

      return {
        totalHits,
        timeToExpire,
        isBlocked: false,
        timeToBlockExpire: 0,
      };
    } catch (err) {
      logger.warn(`RedisThrottlerStorage fallback: ${(err as Error).message}`);
      return this.fallback.increment(key, ttl, limit, blockDuration, throttlerName);
    }
  }

  async onApplicationShutdown(): Promise<void> {
    this.fallback.onApplicationShutdown();
    await closeRedisClients();
  }
}
