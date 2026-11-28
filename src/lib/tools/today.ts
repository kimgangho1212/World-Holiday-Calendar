import 'server-only';
import { addDays, compareISO, daysInMonth, formatISO, todayInTimeZone, weekday, type ISODate, type Weekday } from '@/lib/calendar/gregorian';
import { COUNTRIES, primaryTimeZone, type Country } from '@/lib/countries';
import { getHolidayYear } from '@/lib/holidays/service';
import { makeClassifier, nextWorkday } from '@/lib/holidays/stats';
import type { Holiday } from '@/lib/holidays/types';

export type TodayRange = 'today' | 'tomorrow' | 'week' | 'month';

export interface TodayRow {
  code: string;
  localDate: ISODate;
  timeZone: string;
  timeZones: string[];
  holidays: Holiday[];
  nextWorkday: ISODate;
}

function windowFor(range: TodayRange, local: ISODate, weekStart: Weekday): [ISODate, ISODate] {
  if (range === 'today') return [local, local];
  if (range === 'tomorrow') { const t = addDays(local, 1); return [t, t]; }
  if (range === 'week') {
    const back = (weekday(local) - weekStart + 7) % 7;
    const s = addDays(local, -back);
    return [s, addDays(s, 6)];
  }
  const y = Number(local.slice(0, 4));
  const m = Number(local.slice(5, 7));
  return [formatISO(y, m, 1), formatISO(y, m, daysInMonth(y, m))];
}

/** 각국의 현재 현지 날짜 기준 공휴일 (데이터 미지원 국가는 제외하고 개수만 반환) */
export async function holidaysAroundTheWorld(range: TodayRange, now = new Date()) {
  const rows: TodayRow[] = [];
  const supported = COUNTRIES.filter((c) => c.holidayData !== 'none');
  for (const c of supported) {
    const tz = primaryTimeZone(c);
    const local = todayInTimeZone(tz, now);
    const [s, e] = windowFor(range, local, c.weekStart);
    const years = [...new Set([Number(s.slice(0, 4)), Number(e.slice(0, 4))])];
    const results = await Promise.all(years.map((y) => getHolidayYear(c.code, y)));
    const all = results.flatMap((r) => r.holidays);
    const hits = all.filter((h) => h.date && h.isDayOff && compareISO(h.date, s) >= 0 && compareISO(h.date, e) <= 0);
    if (hits.length === 0) continue;
    const nextYear = await getHolidayYear(c.code, Number(local.slice(0, 4)) + 1);
    const cls = makeClassifier([...all, ...nextYear.holidays], c.weekend);
    rows.push({ code: c.code, localDate: local, timeZone: tz, timeZones: c.timezones, holidays: hits, nextWorkday: nextWorkday(hits[hits.length - 1].date!, cls) });
  }
  rows.sort((a, b) => (a.holidays[0].date! < b.holidays[0].date! ? -1 : a.holidays[0].date! > b.holidays[0].date! ? 1 : a.code.localeCompare(b.code)));
  return { rows, noDataCount: COUNTRIES.length - supported.length };
}

export function localTime(tz: string, locale: string, now = new Date()) {
  try {
    return new Intl.DateTimeFormat(locale, { timeZone: tz, hour: '2-digit', minute: '2-digit' }).format(now);
  } catch {
    return '';
  }
}

export type { Country };
