/**
 * 이슬람력(히즈라력) 계산 모듈 — ICU(Intl) islamic-umalqura 달력 사용
 * 실제 이슬람 공휴일은 국가별 초승달 관측 결과에 따라 1~2일 달라질 수 있으므로
 * 결과는 항상 '날짜 변동 가능' 상태로 표시해야 한다.
 */
import { yearDays, isoToUTCDate, type ISODate } from './gregorian';
import { isCalendarSupported } from './support-ranges';

const cache = new Map<number, Map<string, ISODate[]>>();

function hijriIndex(year: number): Map<string, ISODate[]> {
  const hit = cache.get(year);
  if (hit) return hit;
  const fmt = new Intl.DateTimeFormat('en-u-ca-islamic-umalqura', { timeZone: 'UTC', year: 'numeric', month: 'numeric', day: 'numeric' });
  const idx = new Map<string, ISODate[]>();
  for (const d of yearDays(year)) {
    const parts = fmt.formatToParts(isoToUTCDate(d));
    const m = parts.find((p) => p.type === 'month')?.value;
    const day = parts.find((p) => p.type === 'day')?.value;
    const key = `${Number(m)}-${Number(day)}`;
    const list = idx.get(key) ?? [];
    list.push(d);
    idx.set(key, list);
  }
  cache.set(year, idx);
  return idx;
}

/** 그레고리력 year 안에서 히즈라력 month월 day일에 해당하는 날짜들(한 해에 0~2회) */
export function islamicDatesInYear(year: number, month: number, day: number): ISODate[] | null {
  if (!isCalendarSupported('islamic', year)) return null;
  return hijriIndex(year).get(`${month}-${day}`) ?? [];
}
