import dayjs, { type Dayjs } from 'dayjs';
import 'dayjs/locale/he';
import 'dayjs/locale/ru';
import updateLocale from 'dayjs/plugin/updateLocale';
import type { City, UiLang } from './types';

dayjs.extend(updateLocale);
// In Israel the week starts on Sunday in every language
dayjs.updateLocale('ru', { weekStart: 0 });

export const ISO = 'YYYY-MM-DD';
const tag = { he: 'he-IL', ru: 'ru-RU', en: 'en-GB' } as const;

export const money = (amount: number, lang: UiLang) =>
  new Intl.NumberFormat(tag[lang], { style: 'currency', currency: 'ILS', currencyDisplay: 'narrowSymbol', maximumFractionDigits: 0 }).format(amount);

export const longDate = (iso: string, lang: UiLang) =>
  new Intl.DateTimeFormat(tag[lang], { weekday: 'long', day: 'numeric', month: 'long' }).format(dayjs(iso).toDate());

export const ago = (iso: string, lang: UiLang) => {
  const minutes = Math.round((Date.parse(iso) - Date.now()) / 60_000);
  const f = new Intl.RelativeTimeFormat(tag[lang], { numeric: 'auto' });
  if (minutes > -60) return f.format(Math.min(0, minutes), 'minute');
  if (minutes > -24 * 60) return f.format(Math.round(minutes / 60), 'hour');
  return f.format(Math.round(minutes / 1440), 'day');
};

export const cityName = (city: City | undefined, lang: UiLang) =>
  city ? { he: city.nameHe, ru: city.nameRu, en: city.nameEn }[lang] : '';

export const endTime = (start: string, minutes: number) => {
  const [h, m] = start.split(':').map(Number);
  const end = h * 60 + m + minutes;
  return `${String(Math.floor(end / 60) % 24).padStart(2, '0')}:${String(end % 60).padStart(2, '0')}`;
};

/** Half-hour steps between two hours, for the time lists. */
export const timeOptions = (fromHour: number, toHour: number) =>
  Array.from({ length: (toHour - fromHour) * 2 + 1 }, (_, i) =>
    `${String(fromHour + Math.floor(i / 2)).padStart(2, '0')}:${i % 2 ? '30' : '00'}`);

/** Full weeks, Sunday to Saturday, that cover a month. */
export const monthGrid = (month: Dayjs) => {
  const first = month.startOf('month');
  const start = first.subtract(first.day(), 'day');
  const weeks = Math.ceil((first.day() + month.daysInMonth()) / 7);
  return Array.from({ length: weeks * 7 }, (_, i) => start.add(i, 'day'));
};

/** The next date that falls on this weekday, tomorrow at the earliest. */
export const nextWeekday = (day: number, today = dayjs()) => today.add(((day - today.day() + 6) % 7) + 1, 'day');

/** One spelling for an Israeli number: 050-1234567, +972 50 1234567 and 0501234567 are the same. */
export const phoneDigits = (phone: string) => phone.replace(/\D/g, '').replace(/^972/, '0');

export const isWholePhone = (digits: string) => /^0(?:[57]\d{8}|[23489]\d{7})$/.test(digits);

/** Only paths inside the app are followed after signing in, never another site. */
export const safeNext = (next: string | null) => (next && /^\/(?![/\\])/.test(next) ? next : null);
