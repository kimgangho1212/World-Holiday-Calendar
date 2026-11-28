/**
 * 부활절 계산 모듈
 * - 서방(그레고리력) 부활절: Meeus/Jones/Butcher 알고리즘
 * - 동방정교회 부활절: Meeus 율리우스력 알고리즘 + 율리우스→그레고리 날짜 보정
 */
import { addDays, formatISO, type ISODate } from './gregorian';
import { isCalendarSupported } from './support-ranges';

export function westernEaster(year: number): ISODate | null {
  if (!isCalendarSupported('easter', year)) return null;
  const a = year % 19;
  const b = Math.floor(year / 100);
  const c = year % 100;
  const d = Math.floor(b / 4);
  const e = b % 4;
  const f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4);
  const k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const month = Math.floor((h + l - 7 * m + 114) / 31);
  const day = ((h + l - 7 * m + 114) % 31) + 1;
  return formatISO(year, month, day);
}

export function orthodoxEaster(year: number): ISODate | null {
  if (!isCalendarSupported('orthodox-easter', year)) return null;
  const a = year % 4;
  const b = year % 7;
  const c = year % 19;
  const d = (19 * c + 15) % 30;
  const e = (2 * a + 4 * b - d + 34) % 7;
  const month = Math.floor((d + e + 114) / 31);
  const day = ((d + e + 114) % 31) + 1;
  // 율리우스력 날짜 → 그레고리력: 세기 차이 보정
  const century = Math.floor(year / 100);
  const offset = century - Math.floor(century / 4) - 2;
  return addDays(formatISO(year, month, day), offset);
}
