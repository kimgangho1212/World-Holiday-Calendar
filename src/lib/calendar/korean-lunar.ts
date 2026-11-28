/**
 * 한국 음력 변환 모듈 (korean-lunar-calendar: 한국천문연구원 기준 데이터)
 * 지원 범위 밖이면 null 반환 → 호출 측에서 '계산 범위 초과'로 처리
 */
import KoreanLunarCalendar from 'korean-lunar-calendar';
import { formatISO, type ISODate } from './gregorian';
import { isCalendarSupported } from './support-ranges';

/** 음력 연도 lunarYear의 month월 day일을 양력으로 변환 */
export function koreanLunarToSolar(lunarYear: number, month: number, day: number, leap = false): ISODate | null {
  const cal = new KoreanLunarCalendar();
  if (!cal.setLunarDate(lunarYear, month, day, leap)) return null;
  const s = cal.getSolarCalendar();
  if (!isCalendarSupported('korean-lunar', s.year)) return null;
  return formatISO(s.year, s.month, s.day);
}

/** 양력 날짜 → 한국 음력 */
export function solarToKoreanLunar(year: number, month: number, day: number) {
  const cal = new KoreanLunarCalendar();
  if (!cal.setSolarDate(year, month, day)) return null;
  return cal.getLunarCalendar();
}

/** 음력 12월의 마지막 날(설 전날) — 해당 음력 연도의 12월 29일 또는 30일 */
export function koreanLunarYearEnd(lunarYear: number): ISODate | null {
  return koreanLunarToSolar(lunarYear, 12, 30) ?? koreanLunarToSolar(lunarYear, 12, 29);
}
