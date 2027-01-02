/**
 * Vercel refuses request bodies over 4.5 MB (413), and our sites reach the API through a Vercel
 * rewrite. A 10 MB file is about 14 MB as base64, so those bodies go straight to the API instead.
 * Returns the API base for such a body, or null to use the normal same-site '/api/v1'.
 *
 * Callers must sign the request with the Authorization header and `credentials: 'omit'`: the login
 * cookies belong to our own site, not to the API's domain.
 */
const MAX_PROXIED_BODY = 4_000_000;

/** Time for a 10 MB file on a slow phone connection, plus the API waking up. */
export const DIRECT_UPLOAD_TIMEOUT_MS = 180_000;

export function directApiBase(
  body: string | undefined,
  apiUrl: string | undefined,
  hostname: string | undefined = globalThis.location?.hostname,
): string | null {
  // No hostname = server code (already direct). Localhost has no size limit, and must never fall back to the live API.
  if (!body || body.length <= MAX_PROXIED_BODY || !hostname || /^(localhost|127\.0\.0\.1)$/.test(hostname)) return null;
  // Vercel has the env with or without /api/v1, or not at all (services portal): same rules as next.config.
  const base = (apiUrl || 'https://applyfields.onrender.com').replace(/\/$/, '').replace(/\/api\/v1$/, '');
  return `${base}/api/v1`;
}
