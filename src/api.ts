import type { AppNotification, Booking, Calendar, City, CleanerProfile, CleanerProfileInput, ClientProfile, Role, SearchResult, Session, UiLang, User, RatingSummary } from './types';

const BASE = `${import.meta.env.VITE_API_URL ?? ''}/api/v1`;
const TOKEN_KEY = 'zoheret.token';

export class ApiError extends Error {
  constructor(readonly status: number, readonly code: string) {
    super(code);
  }
}

// Session storage ends when the app is closed, so people sign in every time they open it.
// Older versions stayed signed in: remove what they left behind.
for (const key of [TOKEN_KEY, 'zoheret.user']) localStorage.removeItem(key);

export const token = {
  get: () => sessionStorage.getItem(TOKEN_KEY),
  set: (value: string) => sessionStorage.setItem(TOKEN_KEY, value),
  clear: () => sessionStorage.removeItem(TOKEN_KEY),
};

let onSignedOut: () => void = () => {};
export const setSignedOutHandler = (handler: () => void) => { onSignedOut = handler; };

async function call<T>(method: string, path: string, body?: unknown): Promise<T> {
  const headers: Record<string, string> = {};
  const saved = token.get();
  if (saved && !path.startsWith('/auth/')) headers.Authorization = `Bearer ${saved}`;
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  let response: Response;
  try {
    response = await fetch(BASE + path, { method, headers, body: body === undefined ? undefined : JSON.stringify(body) });
  } catch {
    throw new ApiError(0, 'OFFLINE');
  }
  const json = await response.json().catch(() => null);
  if (!response.ok) {
    // The demo site's shared password was changed or its cookie is gone
    if (json?.code === 'GATE') window.location.assign('/enter');
    if (response.status === 401 && headers.Authorization) onSignedOut();
    throw new ApiError(response.status, json?.code ?? 'INTERNAL');
  }
  return json as T;
}

const read = <T>(path: string) => call<T>('GET', path);
const write = async <T>(method: string, path: string, body?: unknown) =>
  (await call<{ data: T }>(method, path, body)).data;

/** testCode is present only when the server runs in SMS test mode. */
export interface SentCode { channel: 'SMS' | 'CALL'; validMinutes: number; resendAfterSeconds: number; testCode: string | null }

export interface BookingInput {
  cleanerId: string; cityCode: string; address: string; latitude: number | null; longitude: number | null;
  startDate: string; startTime: string; durationMinutes: number; frequency: string; note: string;
  /** Sends a request that is still waiting once more, with the new details. */
  resend?: boolean;
}

export const api = {
  register: (b: { role: Role; phone: string; password: string; uiLanguage: string; code: string }) =>
    write<Session>('POST', '/auth/register', b),
  authSettings: () => read<{ smsTestMode: boolean }>('/auth/settings'),
  checkPhone: (phone: string) => write<{ registered: boolean }>('POST', '/auth/phone', { phone }),
  sendCode: (b: { phone: string; purpose: 'REGISTER' | 'RESET_PASSWORD'; uiLanguage: string }) => write<SentCode>('POST', '/auth/codes', b),
  resetPassword: (b: { phone: string; code: string; password: string }) => write<Session>('POST', '/auth/password-reset', b),
  login: (phone: string, password: string) => write<Session>('POST', '/auth/login', { phone, password }),
  me: () => read<User>('/me'),
  updateMe: (b: { name: string; whatsapp: string; uiLanguage: string }) => write<User>('PUT', '/me', b),
  cleanerProfile: () => read<CleanerProfile>('/me/cleaner-profile'),
  saveCleanerProfile: (b: CleanerProfileInput) => write<CleanerProfile>('PUT', '/me/cleaner-profile', b),
  clientProfile: () => read<ClientProfile>('/me/client-profile'),
  saveClientProfile: (b: ClientProfile) => write<ClientProfile>('PUT', '/me/client-profile', b),
  calendar: (from: string, to: string) => read<Calendar>(`/me/calendar?from=${from}&to=${to}`),
  setDayOff: (day: string, off: boolean) =>
    off ? write<null>('POST', '/me/days-off', { day }) : write<null>('DELETE', `/me/days-off/${day}`),
  cities: () => read<City[]>('/cities'),
  addCity: (name: string) => write<City>('POST', '/cities', { name }),
  search: (params: URLSearchParams) => read<SearchResult[]>(`/cleaners?${params}`),
  bookings: () => read<Booking[]>('/bookings'),
  book: (b: BookingInput) => write<Booking>('POST', '/bookings', b),
  setAddress: (id: string, p: { address: string; latitude: number | null; longitude: number | null }) =>
    write<Booking>('PUT', `/bookings/${id}/address`, { address: p.address, latitude: p.latitude, longitude: p.longitude }),
  rate: (id: string, stars: number) => write<Booking>('PUT', `/bookings/${id}/rating`, { stars }),
  myRating: () => read<RatingSummary>('/me/rating'),
  answer: (id: string, action: 'accept' | 'decline' | 'cancel') => write<Booking>('POST', `/bookings/${id}/${action}`),
  notifications: () => read<AppNotification[]>('/notifications'),
  unread: () => read<{ unread: number }>('/notifications/unread-count'),
  readAll: () => write<null>('POST', '/notifications/read-all'),
  pushConfig: () => read<{ enabled: boolean; publicKey: string | null }>('/push/config'),
  pushSubscribe: (b: { endpoint: string; p256dh: string; auth: string }) => write<null>('POST', '/push/subscriptions', b),
  pushUnsubscribe: (endpoint: string) => write<null>('POST', '/push/unsubscribe', { endpoint }),
};

export const toUpperLang = (lang: UiLang) => lang.toUpperCase() as Uppercase<UiLang>;
