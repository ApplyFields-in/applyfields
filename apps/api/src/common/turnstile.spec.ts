import { describe, expect, it, vi } from 'vitest';
import { captchaPassed } from './turnstile.js';

const reply = (body: unknown) => vi.fn(async () => new Response(JSON.stringify(body))) as unknown as typeof fetch;

describe('captchaPassed', () => {
  it('is off without a secret', async () => {
    expect(await captchaPassed(undefined, undefined, '')).toBe(true);
  });

  it('needs a token once on', async () => {
    expect(await captchaPassed(undefined, undefined, 's', reply({ success: true }))).toBe(false);
  });

  it('trusts only success: true from Cloudflare', async () => {
    const ok = reply({ success: true });
    expect(await captchaPassed('t', '1.2.3.4', 's', ok)).toBe(true);
    const body = (ok as unknown as ReturnType<typeof vi.fn>).mock.calls[0][1].body as URLSearchParams;
    expect(body.get('remoteip')).toBe('1.2.3.4');
    expect(await captchaPassed('t', undefined, 's', reply({ success: false }))).toBe(false);
  });

  it('fails closed when Cloudflare is unreachable', async () => {
    const down = vi.fn(async () => {
      throw new Error('network');
    }) as unknown as typeof fetch;
    expect(await captchaPassed('t', undefined, 's', down)).toBe(false);
  });
});
