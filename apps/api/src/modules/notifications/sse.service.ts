import { Injectable, Logger, type OnModuleDestroy, type OnModuleInit } from '@nestjs/common';
import type { Response } from 'express';
import type { Redis } from 'ioredis';
import { createRedisSubscriber, getRedisClient } from '../../common/redis.js';

const SSE_CHANNEL = 'af:sse:events';

interface SseBusMessage {
  target: 'user' | 'all';
  userId?: string;
  event: string;
  data: unknown;
}

@Injectable()
export class SseService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(SseService.name);
  private readonly clients = new Map<string, Set<Response>>();
  private subscriber: Redis | null = null;
  private subReady = false;

  constructor() {
    // Send heartbeat comment every 25 seconds to keep proxies from dropping idle SSE streams
    setInterval(() => {
      this.pingAll();
    }, 25_000).unref();
  }

  onModuleInit(): void {
    const sub = createRedisSubscriber();
    if (!sub) return;
    this.subscriber = sub;
    sub.on('ready', () => {
      void sub
        .subscribe(SSE_CHANNEL)
        .then(() => {
          this.subReady = true;
        })
        .catch((err) => {
          this.subReady = false;
          this.logger.warn(`SSE Redis subscribe failed: ${(err as Error).message}`);
        });
    });
    sub.on('close', () => {
      this.subReady = false;
    });
    sub.on('message', (_channel, raw) => {
      try {
        const msg = JSON.parse(raw) as SseBusMessage;
        if (msg.target === 'user' && msg.userId) {
          this.writeToLocalUser(msg.userId, msg.event, msg.data);
        } else if (msg.target === 'all') {
          this.writeToAllLocal(msg.event, msg.data);
        }
      } catch {}
    });
  }

  async onModuleDestroy(): Promise<void> {
    this.subReady = false;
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

  /** Registers an active HTTP response as an SSE client for the given user. */
  addClient(userId: string, res: Response): void {
    if (!this.clients.has(userId)) {
      this.clients.set(userId, new Set());
    }
    this.clients.get(userId)!.add(res);

    // Initial connection event
    res.write(`event: connected\ndata: ${JSON.stringify({ timestamp: Date.now() })}\n\n`);

    res.on('close', () => {
      const set = this.clients.get(userId);
      if (set) {
        set.delete(res);
        if (set.size === 0) {
          this.clients.delete(userId);
        }
      }
    });
  }

  private writeToLocalUser(userId: string, event: string, data: unknown): void {
    const userClients = this.clients.get(userId);
    if (!userClients || userClients.size === 0) return;

    const payload = `event: ${event}\ndata: ${JSON.stringify(data)}\n\n`;
    for (const res of userClients) {
      try {
        res.write(payload);
      } catch (err) {
        this.logger.debug(`Failed to write SSE to client: ${(err as Error).message}`);
      }
    }
  }

  private writeToAllLocal(event: string, data: unknown): void {
    const payload = `event: ${event}\ndata: ${JSON.stringify(data)}\n\n`;
    for (const set of this.clients.values()) {
      for (const res of set) {
        try {
          res.write(payload);
        } catch {
          // Handled on close
        }
      }
    }
  }

  /** Emits an event to a specific user across all open tabs and API instances. */
  sendToUser(userId: string, event: string, data: unknown): void {
    const redis = getRedisClient();
    if (redis && redis.status === 'ready' && this.subReady) {
      const msg: SseBusMessage = { target: 'user', userId, event, data };
      void redis.publish(SSE_CHANNEL, JSON.stringify(msg)).catch(() => {
        this.writeToLocalUser(userId, event, data);
      });
      return;
    }
    this.writeToLocalUser(userId, event, data);
  }

  /** Broadcasts an event to all currently connected users across instances. */
  broadcast(event: string, data: unknown): void {
    const redis = getRedisClient();
    if (redis && redis.status === 'ready' && this.subReady) {
      const msg: SseBusMessage = { target: 'all', event, data };
      void redis.publish(SSE_CHANNEL, JSON.stringify(msg)).catch(() => {
        this.writeToAllLocal(event, data);
      });
      return;
    }
    this.writeToAllLocal(event, data);
  }

  /** Count of active live SSE connections on this instance */
  getActiveConnectionsCount(): number {
    let total = 0;
    for (const set of this.clients.values()) {
      total += set.size;
    }
    return total;
  }

  private pingAll(): void {
    for (const set of this.clients.values()) {
      for (const res of set) {
        try {
          res.write(': ping\n\n');
        } catch {
          // Handled on close
        }
      }
    }
  }
}
