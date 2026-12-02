import { Injectable, Logger, type OnModuleDestroy, type OnModuleInit } from '@nestjs/common';
import type { ChatbotQueryResponse } from '@applyfields/types';
import type { Redis } from 'ioredis';
import { createRedisSubscriber, getRedisClient } from '../../common/redis.js';

export interface CachedResponseEntry {
  response: ChatbotQueryResponse;
  created_at: number;
  expires_at: number;
  hits: number;
  normalized_query: string;
}

const DEFAULT_TTL_MS = 12 * 60 * 60 * 1000; // 12 hours
const MAX_CACHE_SIZE = 5000;
const REDIS_PREFIX = 'af:semantic:';
const INV_CHANNEL = 'af:semantic:inv';

@Injectable()
export class SemanticCacheService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger('SemanticCacheService');
  private readonly cache = new Map<string, CachedResponseEntry>();
  private subscriber: Redis | null = null;

  onModuleInit(): void {
    const sub = createRedisSubscriber();
    if (!sub) return;
    this.subscriber = sub;
    void sub.subscribe(INV_CHANNEL).catch(() => {});
    sub.on('message', (_channel, prefix) => {
      if (prefix) this.invalidateLocalPrefix(prefix);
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

  /**
   * Normalizes a user query into a canonical representation for semantic matching
   */
  normalizeQuery(query: string): string {
    return query
      .toLowerCase()
      .replace(/[^\w\s]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  /**
   * Generates a deterministic cache key based on opportunity scope and normalized question
   */
  generateKey(opportunitySlug: string | undefined | null, query: string): string {
    const scope = (opportunitySlug || 'global').toLowerCase().trim();
    const norm = this.normalizeQuery(query);
    return `cache:${scope}:${norm}`;
  }

  /**
   * Retrieves a cached response from L1 memory if valid and not expired
   */
  get(opportunitySlug: string | undefined | null, query: string): ChatbotQueryResponse | null {
    const key = this.generateKey(opportunitySlug, query);
    const entry = this.cache.get(key);

    if (!entry) {
      return null;
    }

    if (Date.now() > entry.expires_at) {
      this.cache.delete(key);
      return null;
    }

    entry.hits += 1;
    this.logger.debug(`[SemanticCache] Cache HIT for key: ${key} (hits: ${entry.hits})`);

    return {
      ...entry.response,
      mode: 'deterministic',
    };
  }

  /**
   * Checks L1 first and falls back to shared Redis when running multiple API instances.
   */
  async getAsync(
    opportunitySlug: string | undefined | null,
    query: string,
  ): Promise<ChatbotQueryResponse | null> {
    const local = this.get(opportunitySlug, query);
    if (local) return local;

    const redis = getRedisClient();
    if (!redis || redis.status !== 'ready') return null;

    const key = this.generateKey(opportunitySlug, query);
    try {
      const raw = await redis.get(`${REDIS_PREFIX}${key}`);
      if (!raw) return null;
      const entry = JSON.parse(raw) as CachedResponseEntry;
      if (Date.now() > entry.expires_at) {
        void redis.del(`${REDIS_PREFIX}${key}`).catch(() => {});
        return null;
      }
      this.cache.set(key, entry);
      return {
        ...entry.response,
        mode: 'deterministic',
      };
    } catch {
      return null;
    }
  }

  /**
   * Stores a response in cache (L1 + Redis when configured) with 12-hour TTL
   */
  set(
    opportunitySlug: string | undefined | null,
    query: string,
    response: ChatbotQueryResponse,
    ttlMs: number = DEFAULT_TTL_MS,
  ): void {
    if (this.cache.size >= MAX_CACHE_SIZE) {
      const firstKey = this.cache.keys().next().value;
      if (firstKey) this.cache.delete(firstKey);
    }

    const key = this.generateKey(opportunitySlug, query);
    const now = Date.now();
    const entry: CachedResponseEntry = {
      response,
      created_at: now,
      expires_at: now + ttlMs,
      hits: 0,
      normalized_query: this.normalizeQuery(query),
    };

    this.cache.set(key, entry);

    const redis = getRedisClient();
    if (redis && redis.status === 'ready') {
      void redis
        .set(`${REDIS_PREFIX}${key}`, JSON.stringify(entry), 'PX', Math.max(1000, ttlMs))
        .catch(() => {});
    }

    this.logger.debug(`[SemanticCache] Cached response for key: ${key}`);
  }

  private invalidateLocalPrefix(prefix: string): number {
    let count = 0;
    for (const key of this.cache.keys()) {
      if (key.startsWith(prefix)) {
        this.cache.delete(key);
        count++;
      }
    }
    return count;
  }

  private async invalidateRedisPrefix(prefix: string): Promise<void> {
    const redis = getRedisClient();
    if (!redis || redis.status !== 'ready') return;
    let cursor = '0';
    do {
      const [next, keys] = await redis.scan(cursor, 'MATCH', `${REDIS_PREFIX}${prefix}*`, 'COUNT', 100);
      cursor = next;
      if (keys.length > 0) await redis.del(...keys);
    } while (cursor !== '0');
  }

  /**
   * Invalidates all cached entries for a specific opportunity (e.g. when an admin updates it)
   */
  invalidateOpportunity(opportunitySlug: string): number {
    const prefix = `cache:${opportunitySlug.toLowerCase().trim()}:`;
    const count = this.invalidateLocalPrefix(prefix);
    const redis = getRedisClient();
    if (redis && redis.status === 'ready') {
      void this.invalidateRedisPrefix(prefix).catch(() => {});
      void redis.publish(INV_CHANNEL, prefix).catch(() => {});
    }
    this.logger.log(`[SemanticCache] Invalidated ${count} entries for opportunity: ${opportunitySlug}`);
    return count;
  }

  /**
   * Returns cache metrics for admin observability
   */
  getMetrics(): { total_entries: number; total_hits: number } {
    let totalHits = 0;
    for (const entry of this.cache.values()) {
      totalHits += entry.hits;
    }
    return {
      total_entries: this.cache.size,
      total_hits: totalHits,
    };
  }
}
