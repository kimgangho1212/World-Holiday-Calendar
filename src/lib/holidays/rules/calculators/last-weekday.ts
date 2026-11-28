import { lastWeekdayOfMonth, type ISODate, type Weekday } from '@/lib/calendar/gregorian';
/** 3. 월의 마지막 특정 요일 공휴일 (예: 5월 마지막 월요일) */
export function computeLastWeekday(year: number, month: number, weekday: Weekday): ISODate[] {
  return [lastWeekdayOfMonth(year, month, weekday)];
}
