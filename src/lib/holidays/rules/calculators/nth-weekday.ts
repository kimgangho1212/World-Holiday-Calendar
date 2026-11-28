import { addDays, nthWeekdayOfMonth, type ISODate, type Weekday } from '@/lib/calendar/gregorian';
/** 2. 특정 월의 n번째 요일 공휴일 (예: 11월 넷째 목요일) */
export function computeNthWeekday(year: number, month: number, weekday: Weekday, n: number, span = 1): ISODate[] {
  const d = nthWeekdayOfMonth(year, month, weekday, n);
  return d ? Array.from({ length: span }, (_, i) => addDays(d, i)) : [];
}
