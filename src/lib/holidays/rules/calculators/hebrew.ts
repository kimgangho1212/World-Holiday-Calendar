import { addDays, type ISODate } from '@/lib/calendar/gregorian';
import { hebrewDateInYear, type HebrewMonth } from '@/lib/calendar/hebrew';
/** 7. 히브리력 기반 공휴일 */
export function computeHebrew(year: number, month: HebrewMonth, day: number, span = 1): ISODate[] | null {
  const d = hebrewDateInYear(year, month, day);
  if (d === null) return null;
  if (!d) return [];
  return Array.from({ length: span }, (_, i) => addDays(d, i));
}
