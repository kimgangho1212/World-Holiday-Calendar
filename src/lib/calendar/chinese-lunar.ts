/**
 * 중국 음력(농력) 및 24절기 계산 모듈 — date-chinese (천문 계산, 베이징 시간 기준)
 * 검증 범위(support-ranges.ts) 밖이면 null 반환
 */
import { CalendarChinese } from 'date-chinese';
import { addDays, formatISO, type ISODate } from './gregorian';
import { isCalendarSupported } from './support-ranges';

function toISO(cal: CalendarChinese): ISODate {
  const g = cal.toGregorian();
  return formatISO(g.year, g.month, g.day);
}

/** 그레고리력 year 안에 시작하는 중국 음력 해의 month월 day일 */
export function chineseLunarToSolar(year: number, month: number, day: number, leap = false): ISODate | null {
  if (!isCalendarSupported('chinese-lunar', year)) return null;
  const cal = new CalendarChinese();
  cal.fromJDE(cal.newYear(year));
  const [cycle, cyear] = cal.get();
  cal.set(cycle, cyear, month, leap, day);
  return toISO(cal);
}

/** 춘절 전날(除夕) */
export function chineseNewYearsEve(year: number): ISODate | null {
  const ny = chineseLunarToSolar(year, 1, 1);
  return ny ? addDays(ny, -1) : null;
}

/** 청명(淸明) 절기일 */
export function qingming(year: number): ISODate | null {
  if (!isCalendarSupported('solar-term', year)) return null;
  const cal = new CalendarChinese();
  cal.fromJDE(cal.qingming(year));
  return toISO(cal);
}
