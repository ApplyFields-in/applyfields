import type { CallHandler, ExecutionContext } from '@nestjs/common';
import { lastValueFrom, of } from 'rxjs';
import { describe, expect, it, vi } from 'vitest';
import { HttpCacheInterceptor } from './http-cache.interceptor.js';

function run(req: { method: string; originalUrl: string; headers?: Record<string, string> }, headersSent: boolean) {
  const setHeader = vi.fn(() => {
    if (headersSent) throw Object.assign(new Error('Cannot set headers'), { code: 'ERR_HTTP_HEADERS_SENT' });
  });
  const ctx = {
    switchToHttp: () => ({
      getRequest: () => ({ headers: {}, ...req }),
      getResponse: () => ({ headersSent, setHeader }),
    }),
  } as unknown as ExecutionContext;
  const next: CallHandler = { handle: () => of(undefined) };
  return { done: lastValueFrom(new HttpCacheInterceptor().intercept(ctx, next)), setHeader };
}

describe('HttpCacheInterceptor', () => {
  it('skips headers when an @Res() handler already sent the response', async () => {
    const { done, setHeader } = run({ method: 'GET', originalUrl: '/api/v1/me/resume/download' }, true);
    await expect(done).resolves.toBeUndefined();
    expect(setHeader).not.toHaveBeenCalled();
  });

  it('still marks private GETs no-store', async () => {
    const { done, setHeader } = run({ method: 'GET', originalUrl: '/api/v1/me' }, false);
    await done;
    expect(setHeader).toHaveBeenCalledWith('Cache-Control', 'private, no-cache, no-store, must-revalidate');
  });

  it('never publicly caches /prepare, even with no auth header', async () => {
    const { done, setHeader } = run({ method: 'GET', originalUrl: '/api/v1/opportunities/ssc-cgl-2026/prepare' }, false);
    await done;
    expect(setHeader).toHaveBeenCalledExactlyOnceWith('Cache-Control', 'private, no-cache, no-store, must-revalidate');
  });

  it('still caches public listings', async () => {
    const { done, setHeader } = run({ method: 'GET', originalUrl: '/api/v1/opportunities' }, false);
    await done;
    expect(setHeader).toHaveBeenCalledWith('Cache-Control', expect.stringContaining('public'));
  });
});
