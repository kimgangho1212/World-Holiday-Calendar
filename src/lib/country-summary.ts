import 'server-only';
import { todayInTimeZone } from '@/lib/calendar/gregorian';
import { primaryTimeZone, type Country } from '@/lib/countries';
import { getHolidayYear } from '@/lib/holidays/service';
import { holidayName } from '@/lib/format';

/** 국가 카드용 요약 (연간 휴무일 수, 오늘 공휴일) */
export async function summarize(country: Country, year: number, locale: string) {
  if (country.holidayData === 'none') return { count: null, today: null };
  const r = await getHolidayYear(country.code, year);
  const count = new Set(r.holidays.filter((h) => h.isDayOff && h.isNational).map((h) => h.date)).size;
  const local = todayInTimeZone(primaryTimeZone(country));
  const todays = (local.startsWith(String(year)) ? r.holidays : (await getHolidayYear(country.code, Number(local.slice(0, 4)))).holidays).filter((h) => h.date === local && h.isDayOff);
  return { count, today: todays.length ? todays.map((h) => holidayName(h, locale)).join(', ') : null };
}
