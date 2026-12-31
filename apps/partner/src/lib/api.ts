import type {
  BookingDetail,
  BookingListResponse,
  ChatMessageItem,
  ConversationListResponse,
  PartnerDetail,
  PartnerDocumentMimeType,
  PartnerDocumentSummary,
  PartnerRegistrationInput,
  PartnerServiceDetail,
  PartnerServiceInput,
  PartnerTaxInput,
  PartnerTaxResponse,
  PartnerUpdateInput,
  SendChatMessageInput,
  UpdateBookingStatusInput,
  InstitutionPartnerProfile,
  UpdateInstitutionProfileInput,
  InstitutionEnquiryListResponse,
  InstitutionEnquiry,
  RespondInstitutionEnquiryInput,
  InstitutionListResponse,
  InstitutionSummary,
} from '@applyfields/types';
import { PARTNER_DOCUMENT_MIME_TYPES } from '@applyfields/types/src/partner-documents';



const BACKEND_API_URL =
  process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, '') ||
  'http://localhost:4000/api/v1';

/**
 * Browser → same-site '/api/v1' (next.config rewrite proxies it to the API), so login cookies are
 * stored for THIS site. Calling onrender.com directly made them third-party cookies, which Safari,
 * Brave and incognito Chrome drop — sign-in "worked" and then bounced back to /login.
 */
/** Citizen website (legal pages, help). applyfields.com is parked, so production falls back to the live Vercel site. */
export const MAIN_WEB_URL =
  process.env.NEXT_PUBLIC_MAIN_WEB_URL ||
  (process.env.NODE_ENV === 'production' ? 'https://applyfields-web-two.vercel.app' : 'http://localhost:3000');

export const API_URL = typeof window === 'undefined' ? BACKEND_API_URL : '/api/v1';

export interface ApiResponse<T> {
  data: T | null;
  error: string | null;
  status: number;
}

function getAuthHeader(): Record<string, string> {
  if (typeof window === 'undefined') return {};
  const token = localStorage.getItem('accessToken') || localStorage.getItem('partnerToken');
  return token ? { Authorization: `Bearer ${token}` } : {};
}

let isRefreshing = false;
let refreshPromise: Promise<boolean> | null = null;

async function attemptTokenRefresh(): Promise<boolean> {
  if (typeof window === 'undefined') return false;

  if (isRefreshing && refreshPromise) {
    return refreshPromise;
  }

  isRefreshing = true;
  refreshPromise = (async () => {
    try {
      const res = await fetch(`${API_URL}/auth/refresh`, {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
          ...getAuthHeader(),
        },
      });
      if (res.ok) {
        const json = await res.json().catch(() => null);
        if (json?.accessToken && typeof window !== 'undefined') {
          localStorage.setItem('accessToken', json.accessToken);
        }
        return true;
      }
      return false;
    } catch {
      return false;
    } finally {
      isRefreshing = false;
      refreshPromise = null;
    }
  })();

  return refreshPromise;
}

export async function apiGet<T>(path: string): Promise<ApiResponse<T>> {
  try {
    let res = await fetch(`${API_URL}${path.startsWith('/') ? path : `/${path}`}`, {
      method: 'GET',
      cache: 'no-store',
      credentials: 'include',
      headers: {
        Accept: 'application/json',
        ...getAuthHeader(),
      },
      signal: AbortSignal.timeout(20000),
    });

    if (res.status === 401 && typeof window !== 'undefined') {
      const refreshed = await attemptTokenRefresh();
      if (refreshed) {
        res = await fetch(`${API_URL}${path.startsWith('/') ? path : `/${path}`}`, {
          method: 'GET',
          cache: 'no-store',
          credentials: 'include',
          headers: {
            Accept: 'application/json',
            ...getAuthHeader(),
          },
          signal: AbortSignal.timeout(20000),
        });
      }
      // Session over but a dead token still sent: public lookups (college search) load signed-out.
      if (res.status === 401 && !path.startsWith('/me') && !path.startsWith('/partners/me')) {
        res = await fetch(`${API_URL}${path.startsWith('/') ? path : `/${path}`}`, {
          method: 'GET',
          cache: 'no-store',
          credentials: 'omit',
          headers: { Accept: 'application/json' },
          signal: AbortSignal.timeout(20000),
        });
      }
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

export async function apiPost<T, B = unknown>(path: string, body?: B): Promise<ApiResponse<T>> {
  try {
    let res = await fetch(`${API_URL}${path.startsWith('/') ? path : `/${path}`}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
        ...getAuthHeader(),
      },
      body: body ? JSON.stringify(body) : undefined,
      credentials: 'include',
      signal: AbortSignal.timeout(30000),
    });

    if (res.status === 401 && typeof window !== 'undefined' && !path.includes('/auth/login') && !path.includes('/auth/refresh')) {
      const refreshed = await attemptTokenRefresh();
      if (refreshed) {
        res = await fetch(`${API_URL}${path.startsWith('/') ? path : `/${path}`}`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json',
          },
          body: body ? JSON.stringify(body) : undefined,
          credentials: 'include',
          signal: AbortSignal.timeout(30000),
        });
      }
    }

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

export async function apiPatch<T, B = unknown>(path: string, body?: B): Promise<ApiResponse<T>> {
  try {
    let res = await fetch(`${API_URL}${path.startsWith('/') ? path : `/${path}`}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: body ? JSON.stringify(body) : undefined,
      credentials: 'include',
      signal: AbortSignal.timeout(25000),
    });

    if (res.status === 401 && typeof window !== 'undefined') {
      const refreshed = await attemptTokenRefresh();
      if (refreshed) {
        res = await fetch(`${API_URL}${path.startsWith('/') ? path : `/${path}`}`, {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json',
          },
          body: body ? JSON.stringify(body) : undefined,
          credentials: 'include',
          signal: AbortSignal.timeout(25000),
        });
      }
    }

    if (!res.ok) {
      let errText = `Update failed (${res.status})`;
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

export async function apiPut<T, B = unknown>(path: string, body?: B): Promise<ApiResponse<T>> {
  try {
    let res = await fetch(`${API_URL}${path.startsWith('/') ? path : `/${path}`}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: body ? JSON.stringify(body) : undefined,
      credentials: 'include',
      signal: AbortSignal.timeout(25000),
    });

    if (res.status === 401 && typeof window !== 'undefined') {
      const refreshed = await attemptTokenRefresh();
      if (refreshed) {
        res = await fetch(`${API_URL}${path.startsWith('/') ? path : `/${path}`}`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json',
          },
          body: body ? JSON.stringify(body) : undefined,
          credentials: 'include',
          signal: AbortSignal.timeout(25000),
        });
      }
    }

    if (!res.ok) {
      let errText = `Update failed (${res.status})`;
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

export async function apiDelete<T>(path: string): Promise<ApiResponse<T>> {
  try {
    const res = await fetch(`${API_URL}${path.startsWith('/') ? path : `/${path}`}`, {
      method: 'DELETE',
      headers: { Accept: 'application/json' },
      credentials: 'include',
      signal: AbortSignal.timeout(20000),
    });

    if (!res.ok) {
      let errText = `Delete failed (${res.status})`;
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
      error: err instanceof Error ? err.message : 'Network error',
      status: 0,
    };
  }
}

// ============================================================================
// PARTNER SERVICE DOMAIN HELPERS
// ============================================================================

export async function getMyPartner(): Promise<ApiResponse<PartnerDetail>> {
  return apiGet<PartnerDetail>('/partners/me');
}

export async function registerPartner(input: PartnerRegistrationInput): Promise<ApiResponse<PartnerDetail>> {
  return apiPost<PartnerDetail, PartnerRegistrationInput>('/partners/register', input);
}

export async function updatePartner(input: PartnerUpdateInput): Promise<ApiResponse<PartnerDetail>> {
  return apiPatch<PartnerDetail, PartnerUpdateInput>('/partners/me', input);
}

export async function getMyTax(): Promise<ApiResponse<PartnerTaxResponse>> {
  return apiGet<PartnerTaxResponse>('/partners/me/tax');
}

export async function saveMyTax(input: PartnerTaxInput): Promise<ApiResponse<PartnerTaxResponse>> {
  return apiPut<PartnerTaxResponse, PartnerTaxInput>('/partners/me/tax', input);
}

export async function uploadPartnerDoc(payload: {
  document_kind: string;
  file_name: string;
  mime_type: PartnerDocumentMimeType;
  file_base64: string;
}): Promise<ApiResponse<PartnerDocumentSummary>> {
  return apiPost<PartnerDocumentSummary>('/partners/me/documents', payload);
}

/** Read a picked file and send it as a KYC document (stored in Supabase Storage by the API). */
export async function uploadPartnerFile(
  document_kind: string,
  file: File,
): Promise<ApiResponse<PartnerDocumentSummary>> {
  const mime = PARTNER_DOCUMENT_MIME_TYPES.find((m) => m === file.type);
  if (!mime) return { data: null, error: 'Upload a JPG, PNG, WEBP or PDF file.', status: 400 };
  if (file.size > 10 * 1024 * 1024) return { data: null, error: 'The file is larger than 10 MB.', status: 400 };
  const file_base64 = await new Promise<string>((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(String(r.result));
    r.onerror = () => reject(r.error);
    r.readAsDataURL(file);
  });
  return uploadPartnerDoc({ document_kind, file_name: file.name, mime_type: mime, file_base64 });
}

export async function listPartnerServices(): Promise<ApiResponse<PartnerServiceDetail[]>> {
  return apiGet<PartnerServiceDetail[]>('/partners/me/services');
}

export async function createPartnerService(input: PartnerServiceInput): Promise<ApiResponse<PartnerServiceDetail>> {
  return apiPost<PartnerServiceDetail, PartnerServiceInput>('/partners/me/services', input);
}

export async function updatePartnerService(
  id: string,
  input: Partial<PartnerServiceInput>,
): Promise<ApiResponse<PartnerServiceDetail>> {
  return apiPatch<PartnerServiceDetail, Partial<PartnerServiceInput>>(`/partners/me/services/${id}`, input);
}

export async function deletePartnerService(id: string): Promise<ApiResponse<{ success: boolean }>> {
  return apiDelete<{ success: boolean }>(`/partners/me/services/${id}`);
}

// ============================================================================
// PARTNER CHAT & LIVE MESSAGING HELPERS
// ============================================================================

export async function getPartnerConversations(): Promise<ApiResponse<ConversationListResponse>> {
  return apiGet<ConversationListResponse>('/partners/me/conversations');
}

export async function getBookingMessages(bookingId: string): Promise<ApiResponse<ChatMessageItem[]>> {
  return apiGet<ChatMessageItem[]>(`/bookings/${bookingId}/messages`);
}

export async function sendBookingMessage(
  bookingId: string,
  input: SendChatMessageInput,
): Promise<ApiResponse<ChatMessageItem>> {
  return apiPost<ChatMessageItem, SendChatMessageInput>(`/bookings/${bookingId}/messages`, input);
}

export async function markBookingMessagesRead(
  bookingId: string,
  reader_type: 'citizen' | 'partner' = 'partner',
): Promise<ApiResponse<{ count: number }>> {
  return apiPatch<{ count: number }, { reader_type: 'citizen' | 'partner' }>(
    `/bookings/${bookingId}/messages/read`,
    { reader_type },
  );
}

export interface WalkInInput {
  citizen_name: string;
  contact_phone?: string;
  partner_service_id?: string;
  service_name: string;
  amount_paise: number;
  payment_mode: 'cash' | 'upi';
}

/** Counter: save a walk-in citizen as an in-progress, already-paid booking (shows in Bookings + Earnings). */
export async function createWalkIn(input: WalkInInput): Promise<ApiResponse<BookingDetail>> {
  return apiPost<BookingDetail, WalkInInput>('/bookings/partner/walk-in', input);
}

/** 10-minute link to a locker document the citizen shared for this booking (access is logged). */
export async function sharedDocumentUrl(bookingId: string, shareId: string): Promise<ApiResponse<{ url: string }>> {
  return apiGet<{ url: string }>(`/bookings/${bookingId}/documents/${shareId}`);
}

export async function listPartnerBookings(status?: string): Promise<ApiResponse<BookingListResponse>> {
  const query = status ? `?status=${encodeURIComponent(status)}` : '';
  return apiGet<BookingListResponse>(`/bookings/partner/inbox${query}`);
}

export async function updatePartnerBookingStatus(
  bookingId: string,
  input: UpdateBookingStatusInput,
): Promise<ApiResponse<BookingDetail>> {
  return apiPatch<BookingDetail, UpdateBookingStatusInput>(`/bookings/partner/${bookingId}`, input);
}

// ============================================================================
// INSTITUTIONAL PARTNER DOMAIN HELPERS (Founder Doc §21)
// ============================================================================

export async function getPartnerInstitutionDesk(): Promise<ApiResponse<InstitutionPartnerProfile>> {
  return apiGet<InstitutionPartnerProfile>('/career/colleges/partner/desk');
}

export async function updatePartnerInstitutionDesk(
  input: UpdateInstitutionProfileInput,
): Promise<ApiResponse<InstitutionPartnerProfile>> {
  return apiPatch<InstitutionPartnerProfile, UpdateInstitutionProfileInput>(
    '/career/colleges/partner/desk',
    input,
  );
}

export async function listPartnerEnquiries(
  status?: string,
): Promise<ApiResponse<InstitutionEnquiryListResponse>> {
  const q = status ? `?status=${encodeURIComponent(status)}` : '';
  return apiGet<InstitutionEnquiryListResponse>(`/career/colleges/partner/enquiries${q}`);
}

export async function respondToPartnerEnquiry(
  enquiryId: string,
  input: RespondInstitutionEnquiryInput,
): Promise<ApiResponse<InstitutionEnquiry>> {
  return apiPatch<InstitutionEnquiry, RespondInstitutionEnquiryInput>(
    `/career/colleges/partner/enquiries/${enquiryId}`,
    input,
  );
}

export async function searchCollegesDirectory(
  query: string,
): Promise<ApiResponse<InstitutionListResponse>> {
  return apiGet<InstitutionListResponse>(`/career/colleges?q=${encodeURIComponent(query)}&limit=15`);
}


