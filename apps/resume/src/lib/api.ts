const BACKEND_API_URL =
  process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, '') ||
  'http://localhost:4000/api/v1';

/** Browser → same-site '/api/v1' rewrite proxy so httpOnly cookies work first-party. */
export const API_URL = typeof window === 'undefined' ? BACKEND_API_URL : '/api/v1';

export const MAIN_WEB_URL =
  process.env.NEXT_PUBLIC_MAIN_WEB_URL ||
  (process.env.NODE_ENV === 'production' ? 'https://applyfields-web-two.vercel.app' : 'http://localhost:3000');

export const SERVICE_PORTAL_URL =
  process.env.NEXT_PUBLIC_SERVICE_PORTAL_URL ||
  (process.env.NODE_ENV === 'production' ? 'https://applyfields-4alm.vercel.app' : 'http://localhost:3003');

export interface ApiResponse<T> {
  data: T | null;
  error: string | null;
  status: number;
}

function getAuthHeader(): Record<string, string> {
  if (typeof window === 'undefined') return {};
  const token = localStorage.getItem('accessToken');
  return token ? { Authorization: `Bearer ${token}` } : {};
}

let refreshing: Promise<boolean> | null = null;

function refreshSession(): Promise<boolean> {
  refreshing ??= (async () => {
    try {
      const res = await fetch(`${API_URL}/auth/refresh`, { method: 'POST', credentials: 'include' });
      const json = res.ok ? await res.json().catch(() => null) : null;
      if (json?.accessToken) localStorage.setItem('accessToken', json.accessToken);
      return Boolean(json?.accessToken);
    } catch {
      return false;
    } finally {
      refreshing = null;
    }
  })();
  return refreshing;
}

async function send(url: string, init: () => RequestInit): Promise<Response> {
  const res = await fetch(url, init());
  if (res.status !== 401 || typeof window === 'undefined' || url.includes('/auth/')) return res;
  return (await refreshSession()) ? fetch(url, init()) : res;
}

async function request<T>(
  method: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE',
  path: string,
  body?: unknown,
): Promise<ApiResponse<T>> {
  try {
    const res = await send(`${API_URL}${path.startsWith('/') ? path : `/${path}`}`, () => ({
      method,
      cache: method === 'GET' ? 'no-store' : undefined,
      headers: {
        Accept: 'application/json',
        ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}),
        ...getAuthHeader(),
      },
      body: body !== undefined ? JSON.stringify(body) : undefined,
      credentials: 'include',
      signal: AbortSignal.timeout(30000),
    }));

    if (!res.ok) {
      let errText = `Request failed (${res.status})`;
      try {
        const json = await res.json();
        if (json?.message) {
          errText = Array.isArray(json.message) ? json.message.join(', ') : json.message;
        }
      } catch {}
      return { data: null, error: errText, status: res.status };
    }

    const data = (await res.json()) as T;
    return { data, error: null, status: res.status };
  } catch (err) {
    return {
      data: null,
      error: err instanceof Error ? err.message : 'Network error connecting to API',
      status: 0,
    };
  }
}

export const apiGet = <T>(path: string) => request<T>('GET', path);
export const apiPost = <T, B = unknown>(path: string, body?: B) => request<T>('POST', path, body);
export const apiPut = <T, B = unknown>(path: string, body?: B) => request<T>('PUT', path, body);
export const apiDelete = <T>(path: string) => request<T>('DELETE', path);
