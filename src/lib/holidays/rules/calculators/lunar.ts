import { addDays, type ISODate } from '@/lib/calendar/gregorian';
import { koreanLunarToSolar } from '@/lib/calendar/korean-lunar';
import { chineseLunarToSolar } from '@/lib/calendar/chinese-lunar';
/**
 * 4. 음력 기반 공휴일. 지원 범위 밖이면 null (→ 계산 범위 초과)
 * 그레고리력 year에 해당하는 음력 해(= 음력 year년)의 날짜를 계산한다.
 */
export function computeLunar(year: number, calendar: 'korean' | 'chinese', month: number, day: number, leap = false, offsets: number[] = [0]): ISODate[] | null {
  const base = calendar === 'korean' ? koreanLunarToSolar(year, month, day, leap) : chineseLunarToSolar(year, month, day, leap);
  if (!base) return null;
  return offsets.map((o) => addDays(base, o));
}
