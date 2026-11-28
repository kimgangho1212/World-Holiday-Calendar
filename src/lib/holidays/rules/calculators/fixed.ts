import { addDays, formatISO, isValidDate, type ISODate } from '@/lib/calendar/gregorian';
/** 1. 양력 고정 날짜 공휴일 */
export function computeFixed(year: number, month: number, day: number, span = 1): ISODate[] {
  if (!isValidDate(year, month, day)) return [];
  const start = formatISO(year, month, day);
  return Array.from({ length: span }, (_, i) => addDays(start, i));
}
