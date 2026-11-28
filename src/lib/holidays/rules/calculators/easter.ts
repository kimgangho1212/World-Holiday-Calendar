import { addDays, type ISODate } from '@/lib/calendar/gregorian';
import { orthodoxEaster, westernEaster } from '@/lib/calendar/easter';
/** 5. 부활절 기반 공휴일 (예: 성금요일 = 부활절 -2일) */
export function computeEasterBased(year: number, offset: number, orthodox = false): ISODate[] | null {
  const e = orthodox ? orthodoxEaster(year) : westernEaster(year);
  return e ? [addDays(e, offset)] : null;
}
