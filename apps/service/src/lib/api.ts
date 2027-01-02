import { DIRECT_UPLOAD_TIMEOUT_MS, directApiBase } from '@applyfields/types/src/direct-api';

const BACKEND_API_URL =
  process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, '') ||
  'http://localhost:4000/api/v1';

/**
 * Browser → same-site '/api/v1' (next.config rewrite proxies it to the API), so login cookies are
 * stored for THIS site. Calling onrender.com directly made them third-party cookies, which Safari,
 * Brave and incognito Chrome drop — sign-in "worked" and then bounced back to /login.
 */
export const API_URL = typeof window === 'undefined' ? BACKEND_API_URL : '/api/v1';

/**
 * The main citizen site (links back from this portal). One definition for the whole app.
 * ponytail: live Vercel URL because applyfields.com is still a parked domain (its /lander 403s);
 * switch to https://applyfields.com once DNS points at Vercel, or set NEXT_PUBLIC_MAIN_WEB_URL.
 */
export const MAIN_WEB_URL =
  process.env.NEXT_PUBLIC_MAIN_WEB_URL ||
  (process.env.NODE_ENV === 'production' ? 'https://applyfields-web-two.vercel.app' : 'http://localhost:3000');

/** The career site (apps/career). */
export const CAREER_PORTAL_URL =
  process.env.NEXT_PUBLIC_CAREER_PORTAL_URL ||
  (process.env.NODE_ENV === 'production' ? 'https://applyfields-career.vercel.app' : 'http://localhost:3005');

/** Partner portal on Vercel (partners.applyfields.com has no DNS yet); localhost in dev. */
export const PARTNER_PORTAL_URL =
  process.env.NEXT_PUBLIC_PARTNER_PORTAL_URL ||
  (process.env.NODE_ENV === 'production' ? 'https://applyfields.vercel.app' : 'http://localhost:3002');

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

/** One silent POST /auth/refresh (httpOnly refresh cookie) when the access token has expired. */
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

/** fetch + one retry after a silent refresh on 401. `init` is a function so the retry sends the new token. */
async function send(url: string, init: () => RequestInit): Promise<Response> {
  const res = await fetch(url, init());
  if (res.status !== 401 || typeof window === 'undefined' || url.includes('/auth/')) return res;
  return (await refreshSession()) ? fetch(url, init()) : res;
}

export async function apiGet<T>(path: string): Promise<ApiResponse<T>> {
  try {
    const url = `${API_URL}${path.startsWith('/') ? path : `/${path}`}`;
    let res = await send(url, () => ({
      method: 'GET',
      cache: 'no-store',
      credentials: 'include',
      headers: {
        Accept: 'application/json',
        ...getAuthHeader(),
      },
      signal: AbortSignal.timeout(20000),}));
    // Session over but a dead token still sent: public pages (centre directory) load signed-out.
    if (res.status === 401 && typeof window !== 'undefined' && !path.startsWith('/me')) {
      res = await fetch(url, {
        method: 'GET',
        cache: 'no-store',
        credentials: 'omit',
        headers: { Accept: 'application/json' },
        signal: AbortSignal.timeout(20000),
      });
    }

    if (!res.ok) {
      let errText = `Request failed (${res.status})`;
      try {
        const body = await res.json();
        if (body?.message) {
          errText = Array.isArray(body.message) ? body.message.join(', ') : body.message;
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

export async function apiPost<T, B = unknown>(path: string, body?: B, timeoutMs = 30000): Promise<ApiResponse<T>> {
  try {
    const payload = body ? JSON.stringify(body) : undefined;
    const direct = directApiBase(payload, process.env.NEXT_PUBLIC_API_URL); // file too big for Vercel
    const res = await send(`${direct ?? API_URL}${path.startsWith('/') ? path : `/${path}`}`, () => ({
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
        ...getAuthHeader(),
      },
      body: payload,
      credentials: direct ? 'omit' : 'include',
      signal: AbortSignal.timeout(direct ? DIRECT_UPLOAD_TIMEOUT_MS : timeoutMs),}));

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
      error: err instanceof Error ? err.message : 'Network connection failed',
      status: 0,
    };
  }
}

export const apiPatch = <T, B = unknown>(path: string, body?: B) => apiWrite<T, B>('PATCH', path, body);
export const apiPut = <T, B = unknown>(path: string, body?: B) => apiWrite<T, B>('PUT', path, body);
export const apiDelete = <T>(path: string) => apiWrite<T>('DELETE', path);

async function apiWrite<T, B = unknown>(method: 'PATCH' | 'PUT' | 'DELETE', path: string, body?: B): Promise<ApiResponse<T>> {
  try {
    const res = await send(`${API_URL}${path.startsWith('/') ? path : `/${path}`}`, () => ({
      method,
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
        ...getAuthHeader(),
      },
      body: body ? JSON.stringify(body) : undefined,
      credentials: 'include',
      signal: AbortSignal.timeout(30000),}));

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
      error: err instanceof Error ? err.message : 'Network connection failed',
      status: 0,
    };
  }
}

// ============================================================================
// CITIZEN SERVICES & BOOKINGS API HELPERS
// ============================================================================

import type {
  BookingDetail,
  BookingDispute,
  CreateBookingDisputeInput,
  BookingListResponse,
  ChatMessageItem,
  CreateBookingInput,
  MarkFiledInput,
  PartnerDirectoryResponse,
  UpdateBookingStatusInput,
  PartnerDetail,
  SendChatMessageInput,
  UserDocumentListResponse,
} from '@applyfields/types';

export async function listDirectoryPartners(
  query?: Record<string, string>,
): Promise<ApiResponse<PartnerDirectoryResponse>> {
  const q = query ? `?${new URLSearchParams(query).toString()}` : '';
  return apiGet<PartnerDirectoryResponse>(`/partners/directory${q}`);
}

export async function getPartnerBySlug(slug: string): Promise<ApiResponse<PartnerDetail>> {
  return apiGet<PartnerDetail>(`/partners/${encodeURIComponent(slug)}`);
}

export async function createBooking(
  input: CreateBookingInput,
): Promise<ApiResponse<BookingDetail>> {
  return apiPost<BookingDetail, CreateBookingInput>('/bookings', input);
}

export async function getBookingById(
  id: string,
): Promise<ApiResponse<BookingDetail>> {
  return apiGet<BookingDetail>(`/bookings/${encodeURIComponent(id)}`);
}

/** Citizen: the locker documents the centre may open for this booking (replaces the set). */
export async function shareBookingDocuments(id: string, documentIds: string[]): Promise<ApiResponse<BookingDetail>> {
  return apiPut<BookingDetail>(`/bookings/${encodeURIComponent(id)}/documents`, { document_ids: documentIds });
}

/** 10-minute link to a document the citizen shared for this booking (centre or the citizen; logged). */
export async function getSharedDocumentUrl(bookingId: string, shareId: string): Promise<ApiResponse<{ url: string }>> {
  return apiGet<{ url: string }>(`/bookings/${encodeURIComponent(bookingId)}/documents/${encodeURIComponent(shareId)}`);
}

/** The signed-in citizen's Document Locker (GET /documents). */
export async function listMyDocuments(): Promise<ApiResponse<UserDocumentListResponse>> {
  return apiGet<UserDocumentListResponse>('/documents');
}

/** Saves a print file to the citizen's My documents (POST /documents), ready to share with a booking. */
export async function uploadPrintFile(file: File): Promise<ApiResponse<{ id: string }>> {
  const fileBase64 = await new Promise<string>((resolve) => {
    const r = new FileReader();
    r.onload = () => resolve(String(r.result));
    r.onerror = () => resolve('');
    r.readAsDataURL(file);
  });
  if (!fileBase64) return { data: null, error: 'This file could not be read.', status: 0 };
  // Some phones and Windows give no type for .docx; the API checks the real content either way.
  const mimeType = file.type || 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';
  const res = await apiPost<{ id?: string; document?: { id: string } }>(
    '/documents',
    { documentTypeCode: 'other', title: `Print: ${file.name}`.slice(0, 200), fileName: file.name, mimeType, fileBase64 },
    120_000, // a few MB on a slow phone connection (bigger files get DIRECT_UPLOAD_TIMEOUT_MS)
  );
  const id = res.data?.document?.id ?? res.data?.id;
  return id ? { data: { id }, error: null, status: res.status } : { data: null, error: res.error, status: res.status };
}

export async function deleteMyDocument(id: string): Promise<ApiResponse<unknown>> {
  return apiDelete(`/documents/${encodeURIComponent(id)}`);
}

export async function getMyBookings(): Promise<ApiResponse<BookingListResponse>> {
  return apiGet<BookingListResponse>('/bookings/my');
}

/**
 * Download the order summary PDF (signed-in citizen or the centre). Goes through send() so an
 * expired login is refreshed first — a plain link can't do that. Returns an error message or null.
 */
export async function downloadBookingSummary(id: string): Promise<string | null> {
  try {
    const res = await send(`${API_URL}/bookings/${encodeURIComponent(id)}/summary`, () => ({
      credentials: 'include',
      headers: getAuthHeader(),
      signal: AbortSignal.timeout(30000),
    }));
    if (res.status === 401) return 'Please sign in to download your order summary.';
    if (!res.ok) return 'Could not create the PDF right now. Please try again.';
    const url = URL.createObjectURL(await res.blob());
    const a = document.createElement('a');
    a.href = url;
    a.download = `ApplyFields-order-AF-${id.slice(0, 8).toUpperCase()}.pdf`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 10_000); // let the download start first
    return null;
  } catch {
    return 'Could not reach the server. Please check your internet and try again.';
  }
}

/** Short-lived download link for the acknowledgment slip (citizen or partner centre only). */
export async function getBookingSlipUrl(id: string): Promise<ApiResponse<{ url: string }>> {
  return apiGet<{ url: string }>(`/bookings/${encodeURIComponent(id)}/slip`);
}

/** Operator desk: requests for the signed-in partner centre. */
export async function getPartnerInbox(): Promise<ApiResponse<BookingListResponse>> {
  return apiGet<BookingListResponse>('/bookings/partner/inbox');
}

/** Operator desk: start a citizen's booking with the 4-digit start code from their app. */
export async function startBookingWithCode(id: string, startCode: string): Promise<ApiResponse<BookingDetail>> {
  return apiPatch<BookingDetail, UpdateBookingStatusInput>(`/bookings/partner/${encodeURIComponent(id)}`, {
    status: 'in_progress',
    start_code: startCode,
    partner_note: 'Citizen arrived at the desk (start code checked)',
  });
}

/** Operator desk: save the official application number + slip, complete the request, notify the citizen. */
export async function markBookingFiled(
  id: string,
  input: MarkFiledInput,
): Promise<ApiResponse<BookingDetail>> {
  return apiPost<BookingDetail, MarkFiledInput>(`/bookings/partner/${encodeURIComponent(id)}/filed`, input);
}

export async function cancelBooking(
  id: string,
  reason?: string,
): Promise<ApiResponse<BookingDetail>> {
  return apiPost<BookingDetail, { reason?: string }>(
    `/bookings/${encodeURIComponent(id)}/cancel`,
    { reason },
  );
}

/** Raise a complaint about your own booking (goes to the ApplyFields disputes desk). */
export async function fileBookingDispute(
  id: string,
  input: CreateBookingDisputeInput,
): Promise<ApiResponse<BookingDispute>> {
  return apiPost<BookingDispute, CreateBookingDisputeInput>(`/bookings/${encodeURIComponent(id)}/dispute`, input);
}

/** Operator desk: send a started job back to fix (needs_fix) or reopen it (in_progress), with a note. */
export async function setBookingFixStatus(
  id: string,
  status: 'needs_fix' | 'in_progress',
  partnerNote: string,
): Promise<ApiResponse<BookingDetail>> {
  return apiPatch<BookingDetail, UpdateBookingStatusInput>(`/bookings/partner/${encodeURIComponent(id)}`, {
    status,
    partner_note: partnerNote.slice(0, 500),
  });
}

export async function getBookingMessages(
  bookingId: string,
): Promise<ApiResponse<ChatMessageItem[]>> {
  return apiGet<ChatMessageItem[]>(`/bookings/${encodeURIComponent(bookingId)}/messages`);
}

export async function sendBookingMessage(
  bookingId: string,
  input: SendChatMessageInput,
): Promise<ApiResponse<ChatMessageItem>> {
  return apiPost<ChatMessageItem, SendChatMessageInput>(
    `/bookings/${encodeURIComponent(bookingId)}/messages`,
    input,
  );
}

export async function markBookingMessagesRead(
  bookingId: string,
  reader_type: 'citizen' | 'partner' = 'citizen',
): Promise<ApiResponse<{ count: number }>> {
  return apiPatch<{ count: number }, { reader_type: 'citizen' | 'partner' }>(
    `/bookings/${encodeURIComponent(bookingId)}/messages/read`,
    { reader_type },
  );
}


// ============================================================================
// LOCATION ("where are you?") & SAVED ADDRESSES
// ============================================================================

import type { LocationPlace, SaveAddressInput, SavedAddress } from '@applyfields/types';

export const searchPlaces = (q: string) => apiGet<LocationPlace[]>(`/locations/search?q=${encodeURIComponent(q)}`);
export const nearestPlace = (lat: number, lng: number) => apiGet<LocationPlace | null>(`/locations/nearest?lat=${lat}&lng=${lng}`);
export const listMyAddresses = () => apiGet<SavedAddress[]>('/me/addresses');
export const saveMyAddress = (input: SaveAddressInput) => apiPost<SavedAddress[], SaveAddressInput>('/me/addresses', input);
export const deleteMyAddress = (id: string) => apiDelete<SavedAddress[]>(`/me/addresses/${id}`);
