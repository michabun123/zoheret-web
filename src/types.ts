export type Role = 'CLEANER' | 'CLIENT';
export type UiLang = 'he' | 'ru' | 'en';
export const LANGUAGES = ['HEBREW', 'RUSSIAN', 'ENGLISH', 'UKRAINIAN', 'ROMANIAN', 'GERMAN', 'FRENCH', 'YIDDISH'] as const;
export type Language = (typeof LANGUAGES)[number];
export const FREQUENCIES = ['ONE_TIME', 'WEEKLY', 'BIWEEKLY', 'MONTHLY'] as const;
export type Frequency = (typeof FREQUENCIES)[number];
export const CONTACT_METHODS = ['WHATSAPP', 'PHONE', 'SMS'] as const;
export type ContactMethod = (typeof CONTACT_METHODS)[number];
export const DAYS = ['SUNDAY', 'MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY'] as const;
export type Day = (typeof DAYS)[number];
export type BookingStatus = 'PENDING' | 'ACCEPTED' | 'DECLINED' | 'CANCELLED' | 'EXPIRED';
export type NotificationType = 'NEW_REQUEST' | 'REQUEST_ACCEPTED' | 'REQUEST_DECLINED' | 'BOOKING_CANCELLED' | 'ADDRESS_ADDED';

export interface User { id: string; role: Role; name: string; phone: string; whatsapp: string; uiLanguage: Uppercase<UiLang> }
export interface Session { token: string; user: User }
export interface City { code: string; nameHe: string; nameRu: string; nameEn: string }
export interface CityPrice { cityCode: string; pricePerHour: number; transportPrice: number }
export interface WorkDay { dayOfWeek: Day; startTime: string; endTime: string }

export interface CleanerProfileInput {
  about: string;
  languages: Language[];
  cities: CityPrice[];
  workDays: WorkDay[];
  contactMethod: ContactMethod;
  contactFrom: string;
  contactTo: string;
  visible: boolean;
}
export interface CleanerProfile extends CleanerProfileInput { complete: boolean }

export interface ClientProfile {
  cityCode: string | null;
  address: string;
  latitude: number | null;
  longitude: number | null;
  preferredDay: Day | null;
  preferredTime: string | null;
  durationMinutes: number | null;
  frequency: Frequency | null;
}

/** average is 0 while count is 0. */
export interface RatingSummary { average: number; count: number }
export interface PublicCleaner {
  rating: RatingSummary;
  id: string;
  name: string;
  about: string;
  languages: Language[];
  cities: CityPrice[];
  workDays: WorkDay[];
}
export interface SearchResult { cleaner: PublicCleaner; pricePerHour: number; transportPrice: number; visitTotal: number }

export interface Contact {
  name: string;
  phone: string;
  whatsapp: string;
  preferredMethod: ContactMethod | null;
  contactFrom: string | null;
  contactTo: string | null;
}
export interface Location { address: string; latitude: number | null; longitude: number | null; googleMapsUrl: string }
export interface Booking {
  id: string;
  status: BookingStatus;
  cleanerName: string;
  cleanerId: string;
  cityCode: string;
  startDate: string;
  startTime: string;
  durationMinutes: number;
  frequency: Frequency;
  note: string;
  pricePerHour: number;
  transportPrice: number;
  visitTotal: number;
  contact: Contact | null;
  location: Location | null;
  addressNeeded: boolean;
  canRate: boolean;
  myRating: number | null;
  otherRating: RatingSummary;
  createdAt: string;
}
export interface AppNotification { id: string; type: NotificationType; bookingId: string; read: boolean; createdAt: string }
export interface CalendarVisit { date: string; startTime: string; durationMinutes: number; bookingId: string; cityCode: string; confirmed: boolean }
export interface Calendar { visits: CalendarVisit[]; daysOff: string[]; workDays: WorkDay[] }
