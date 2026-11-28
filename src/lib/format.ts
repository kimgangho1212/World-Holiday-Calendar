import { isoToUTCDate, type ISODate } from '@/lib/calendar/gregorian';
import { INTL_LOCALE, type AppLocale } from '@/i18n/locales';
import type { Holiday } from '@/lib/holidays/types';

export function intlLocale(locale: string): string {
  return INTL_LOCALE[locale as AppLocale] ?? locale;
}

const fmtCache = new Map<string, Intl.DateTimeFormat>();
function fmt(locale: string, opts: Intl.DateTimeFormatOptions) {
  const key = locale + JSON.stringify(opts);
  let f = fmtCache.get(key);
  if (!f) {
    f = new Intl.DateTimeFormat(intlLocale(locale), { timeZone: 'UTC', ...opts });
    fmtCache.set(key, f);
  }
  return f;
}

/** 날짜 문자열을 시간대 변환 없이 표시 */
export function formatDate(locale: string, date: ISODate, opts: Intl.DateTimeFormatOptions = { year: 'numeric', month: 'long', day: 'numeric' }) {
  return fmt(locale, opts).format(isoToUTCDate(date));
}
export function formatMonthDay(locale: string, date: ISODate) {
  return formatDate(locale, date, { month: 'short', day: 'numeric' });
}
export function formatWeekday(locale: string, date: ISODate, style: 'short' | 'long' | 'narrow' = 'short') {
  return formatDate(locale, date, { weekday: style });
}
export function monthName(locale: string, month: number, style: 'long' | 'short' = 'long') {
  return formatDate(locale, `2001-${String(month).padStart(2, '0')}-01`, { month: style });
}
/** 0=일 ... 6=토 */
export function weekdayNames(locale: string, style: 'short' | 'narrow' | 'long' = 'short') {
  // 2001-01-07 은 일요일
  return Array.from({ length: 7 }, (_, i) => formatDate(locale, `2001-01-${String(7 + i).padStart(2, '0')}`, { weekday: style }));
}
export function formatNumber(locale: string, n: number) {
  return new Intl.NumberFormat(intlLocale(locale)).format(n);
}

const LOCAL_LANG_BY_COUNTRY: Record<string, string> = { KR: 'ko', CN: 'zh-CN', TW: 'zh-TW', HK: 'zh-TW', MO: 'zh-TW', JP: 'ja', FR: 'fr', DE: 'de', AT: 'de', ES: 'es', MX: 'es', AR: 'es', VN: 'vi', TH: 'th', SA: 'ar', AE: 'ar', EG: 'ar', US: 'en', GB: 'en', AU: 'en', CA: 'en', NZ: 'en', IE: 'en' };

/**
 * 공휴일 표시명: 검증된 번역 → (현지 언어와 같으면) 현지명 → 영문명 → 현지명
 * 번역이 없으면 임의로 번역하지 않는다.
 */
export function holidayName(h: Pick<Holiday, 'names' | 'nameLocal' | 'nameEn' | 'countryCode'>, locale: string): string {
  const t = h.names?.[locale];
  if (t) return t;
  if (LOCAL_LANG_BY_COUNTRY[h.countryCode] === locale) return h.nameLocal;
  if (locale === 'en') return h.nameEn || h.nameLocal;
  return h.nameEn || h.nameLocal;
}
