import { addDays, type ISODate } from '@/lib/calendar/gregorian';
import { islamicDatesInYear } from '@/lib/calendar/islamic';
/** 6. 이슬람력 기반 공휴일 (한 그레고리력 해에 0~2회 발생 가능) */
export function computeIslamic(year: number, month: number, day: number, span = 1): ISODate[] | null {
  const starts = islamicDatesInYear(year, month, day);
  if (!starts) return null;
  return starts.flatMap((s) => Array.from({ length: span }, (_, i) => addDays(s, i))).filter((d) => d.startsWith(String(year).padStart(4, '0')));
}
