/**
 * The ONLY place the website talks to the backend (apps/api, NestJS).
 * Rule: the website never calls Supabase or the scraper directly — only this API.
 */
import { describeHttpError } from './errors';

/** The API's own address (server code; also what UI text shows, so server and browser render the same). */
export const BACKEND_API_URL = (
  process.env.API_URL ??
  process.env.NEXT_PUBLIC_API_URL ??
  'http://localhost:4000/api/v1'
).replace(/\/$/, '');

/**
 * Browser → same-site '/api/v1' (next.config rewrite proxies it to the API), so the login cookies
 * are stored for THIS site and the server-side session check in (main)/layout.tsx can see them.
 * Calling the API's own domain stored them for onrender.com instead, and every staff login bounced
 * back to /login. Server code calls the API directly.
 */
export const API_URL = typeof window === 'undefined' ? BACKEND_API_URL : '/api/v1';

// Links to the other portals (real domains in production, local ports in dev).
const PROD = process.env.NODE_ENV === 'production';
export const WEB_URL = process.env.NEXT_PUBLIC_WEB_URL ?? (PROD ? 'https://applyfields.com' : 'http://localhost:3000');
/** The career site (apps/career): career pages are not on the citizen website any more. */
export const CAREER_URL = process.env.NEXT_PUBLIC_CAREER_PORTAL_URL ?? (PROD ? 'https://applyfields-career.vercel.app' : 'http://localhost:3005');
export const SERVICE_URL =
  process.env.NEXT_PUBLIC_SERVICE_PORTAL_URL ?? (PROD ? 'https://service.applyfields.com' : 'http://localhost:3003');
export const PARTNER_URL =
  process.env.NEXT_PUBLIC_PARTNER_PORTAL_URL ?? (PROD ? 'https://partners.applyfields.com' : 'http://localhost:3002');

export interface ApiFetchResult<T> {
  data: T | null;
  status: number;
  ok: boolean;
  error?: string;
}

/**
 * Fetch helper that forwards the user's auth cookie/token to the API.
 * Uses cookies() from next/headers when running on the server, or credentials: 'include' in browser.
 */
export async function apiFetch<T>(path: string, options: RequestInit = {}): Promise<ApiFetchResult<T>> {
  const url = `${API_URL}${path.startsWith('/') ? path : `/${path}`}`;
  const headers: Record<string, string> = {
    Accept: 'application/json',
    ...(options.headers as Record<string, string> || {}),
  };

  if (typeof window === 'undefined') {
    // Server-side (Server Components, Route Handlers, Server Actions)
    try {
      const { cookies } = await import('next/headers');
      const cookieStore = await cookies();
      const allCookies = cookieStore.toString();

      if (allCookies) {
        headers['cookie'] = allCookies;
      }
    } catch {
      // Cookies not available outside request scope
    }
    // Mark server-rendered calls as ours so the API doesn't rate-limit them as one Vercel IP.
    if (process.env.PROXY_SHARED_SECRET) headers['x-af-proxy-key'] = process.env.PROXY_SHARED_SECRET;
  } else {
    // Browser-side: include Bearer token if present in localStorage
    const token = localStorage.getItem('accessToken') || localStorage.getItem('adminToken');
    if (token && !headers['Authorization'] && !headers['authorization']) {
      headers['Authorization'] = `Bearer ${token}`;
    }
  }

  try {
    const res = await fetch(url, {
      ...options,
      headers,
      credentials: options.credentials ?? 'include',
      cache: options.cache ?? 'no-store',
      signal: options.signal ?? AbortSignal.timeout(10000),
    });

    if (!res.ok) {
      console.warn(`[admin apiFetch] Status ${res.status} for ${path}`);
      let errorText = '';
      try {
        const body = await res.json();
        if (body?.message) {
          errorText = Array.isArray(body.message) ? body.message.join(', ') : body.message;
        }
        // Publish 400s carry the reasons in `missing` (e.g. "Last date passed …"); show them.
        if (Array.isArray(body?.missing) && body.missing.length) {
          errorText += `: ${body.missing.join('; ')}`;
        }
      } catch {}
      return { data: null, status: res.status, ok: false, error: describeHttpError(res.status, errorText) };
    }

    const data = (await res.json()) as T;
    return { data, status: res.status, ok: true };
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Unknown error';
    console.warn(`[admin apiFetch] Error fetching ${url}:`, msg);
    return { data: null, status: 0, ok: false, error: describeHttpError(0, msg) };
  }
}

/** GET a JSON endpoint with full status info (status, ok, data, error) */
export async function apiGetWithStatus<T>(path: string): Promise<ApiFetchResult<T>> {
  return apiFetch<T>(path, { method: 'GET' });
}

/** GET a JSON endpoint. Returns null if the API is down or answers with an error. */
export async function apiGet<T>(path: string): Promise<T | null> {
  const res = await apiGetWithStatus<T>(path);
  return res.data;
}

export type ApiMutationResult<T> = ApiFetchResult<T>;

/** POST to a JSON endpoint. */
export async function apiPost<T, B = unknown>(path: string, body?: B): Promise<ApiFetchResult<T>> {
  return apiFetch<T>(path, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });
}

/** PUT to a JSON endpoint. */
export async function apiPut<T, B = unknown>(path: string, body?: B): Promise<ApiFetchResult<T>> {
  return apiFetch<T>(path, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
    },
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });
}

/** PATCH to a JSON endpoint. */
export async function apiPatch<T, B = unknown>(path: string, body?: B): Promise<ApiFetchResult<T>> {
  return apiFetch<T>(path, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
    },
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });
}

/** DELETE a JSON endpoint. */
export async function apiDelete<T>(path: string): Promise<ApiFetchResult<T>> {
  return apiFetch<T>(path, {
    method: 'DELETE',
  });
}


