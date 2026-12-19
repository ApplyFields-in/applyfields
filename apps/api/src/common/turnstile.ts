/**
 * Cloudflare Turnstile check for endpoints that send a code (SMS costs money; bots pump it).
 * Off until TURNSTILE_SECRET_KEY is set, like MSG91. Fails closed once on: a Cloudflare outage
 * blocks sign-up codes rather than letting bots through.
 */
const VERIFY_URL = 'https://challenges.cloudflare.com/turnstile/v0/siteverify';

export async function captchaPassed(
  token: string | undefined,
  ip?: string,
  secret = process.env.TURNSTILE_SECRET_KEY,
  fetchImpl: typeof fetch = fetch,
): Promise<boolean> {
  if (!secret) return true;
  if (!token) return false;
  try {
    const body = new URLSearchParams({ secret, response: token });
    if (ip) body.set('remoteip', ip);
    const res = await fetchImpl(VERIFY_URL, { method: 'POST', body, signal: AbortSignal.timeout(5000) });
    const json = (await res.json()) as { success?: boolean };
    return json.success === true;
  } catch {
    return false;
  }
}
