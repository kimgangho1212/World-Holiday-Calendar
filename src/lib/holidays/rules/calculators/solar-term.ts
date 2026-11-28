import { addDays, type ISODate } from '@/lib/calendar/gregorian';
import { qingming } from '@/lib/calendar/chinese-lunar';
/** 8. 기타 역법(절기 등) 기반 공휴일 */
export function computeSolarTerm(year: number, term: 'qingming', offsets: number[] = [0]): ISODate[] | null {
  const d = term === 'qingming' ? qingming(year) : null;
  return d ? offsets.map((o) => addDays(d, o)) : null;
}
