import { Injectable, Logger, type OnModuleDestroy, type OnModuleInit } from '@nestjs/common';
import type { Redis } from 'ioredis';
import { createRedisSubscriber, getRedisClient } from './redis.js';

interface CacheEntry<T> {
  value: T;
  expiresAt: number;
}

const MAX_LOCAL_ENTRIES = 5000;
const REDIS_PREFIX = 'af:cache:';
const INV_CHANNEL = 'af:cache:inv';

/**
 * Shared L1 + Redis cache for high-throughput public read endpoints
 * (/health, /home, /opportunities, /updates, /career, /partners, /services).
 */
@Injectable()
export class CacheService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(CacheService.name);
  private readonly store = new Map<string, CacheEntry<any>>();
  private subscriber: Redis | null = null;

  onModuleInit(): void {
    const sub = createRedisSubscriber();
    if (!sub) return;
    this.subscriber = sub;
    void sub.subscribe(INV_CHANNEL).catch((err) => {
      this.logger.warn(`Cache invalidation subscribe failed: ${(err as Error).message}`);
    });
    sub.on('message', (_channel, msg) => {
      try {
        const parsed = JSON.parse(msg) as { op?: string; target?: string };
        if (parsed.op === 'del' && parsed.target) this.store.delete(parsed.target);
        else if (parsed.op === 'prefix' && parsed.target) this.deleteLocalPrefix(parsed.target);
        else if (parsed.op === 'clear') this.store.clear();
      } catch {}
    });
  }

  async onModuleDestroy(): Promise<void> {
    if (this.subscriber) {
      const sub = this.subscriber;
      this.subscriber = null;
      try {
        await sub.quit();
      } catch {
        try {
          sub.disconnect();
        } catch {}
      }
    }
  }

  private evictIfNeeded(now = Date.now()): void {
    if (this.store.size < MAX_LOCAL_ENTRIES) return;
    for (const [k, entry] of this.store) {
      if (entry.expiresAt <= now) this.store.delete(k);
    }
    while (this.store.size >= MAX_LOCAL_ENTRIES) {
      const oldest = this.store.keys().next().value;
      if (!oldest) break;
      this.store.delete(oldest);
    }
  }

  private deleteLocalPrefix(prefix: string): void {
    for (const key of this.store.keys()) {
      if (key.startsWith(prefix)) {
        this.store.delete(key);
      }
    }
  }

  get<T>(key: string): T | undefined {
    const entry = this.store.get(key);
    if (!entry) return undefined;
    if (Date.now() > entry.expiresAt) {
      this.store.delete(key);
      return undefined;
    }
    return entry.value as T;
  }

  set<T>(key: string, value: T, ttlSeconds: number): void {
    const now = Date.now();
    this.evictIfNeeded(now);
    this.store.set(key, {
      value,
      expiresAt: now + ttlSeconds * 1000,
    });
  }

  delete(key: string): void {
    this.store.delete(key);
    const redis = getRedisClient();
    if (redis && redis.status === 'ready') {
      void redis.del(`${REDIS_PREFIX}${key}`).catch(() => {});
      void redis.publish(INV_CHANNEL, JSON.stringify({ op: 'del', target: key })).catch(() => {});
    }
  }

  deletePrefix(prefix: string): void {
    this.deleteLocalPrefix(prefix);
    const redis = getRedisClient();
    if (redis && redis.status === 'ready') {
      void this.deleteRedisPattern(`${REDIS_PREFIX}${prefix}*`).catch(() => {});
      void redis.publish(INV_CHANNEL, JSON.stringify({ op: 'prefix', target: prefix })).catch(() => {});
    }
  }

  clear(): void {
    this.store.clear();
    const redis = getRedisClient();
    if (redis && redis.status === 'ready') {
      void this.deleteRedisPattern(`${REDIS_PREFIX}*`).catch(() => {});
      void redis.publish(INV_CHANNEL, JSON.stringify({ op: 'clear' })).catch(() => {});
    }
  }

  private async deleteRedisPattern(pattern: string): Promise<void> {
    const redis = getRedisClient();
    if (!redis || redis.status !== 'ready') return;
    let cursor = '0';
    do {
      const [next, keys] = await redis.scan(cursor, 'MATCH', pattern, 'COUNT', 100);
      cursor = next;
      if (keys.length > 0) {
        await redis.del(...keys);
      }
    } while (cursor !== '0');
  }

  async wrap<T>(
    key: string,
    ttlSeconds: number,
    producer: () => Promise<T>,
  ): Promise<T> {
    const local = this.get<T>(key);
    if (local !== undefined) {
      return local;
    }

    const redis = getRedisClient();
    if (redis && redis.status === 'ready') {
      try {
        const raw = await redis.get(`${REDIS_PREFIX}${key}`);
        if (raw !== null) {
          const parsed = JSON.parse(raw) as T;
          this.set(key, parsed, ttlSeconds);
          return parsed;
        }
      } catch {}
    }

    const fresh = await producer();
    this.set(key, fresh, ttlSeconds);
    if (redis && redis.status === 'ready') {
      try {
        await redis.set(`${REDIS_PREFIX}${key}`, JSON.stringify(fresh), 'EX', Math.max(1, ttlSeconds));
      } catch {}
    }
    return fresh;
  }
}
