/**
 * 히브리력 계산 모듈 — ICU(Intl) hebrew 달력 (고정 산술 규칙)
 * 히브리력의 하루는 전날 일몰에 시작하지만, 여기서는 공휴일 표기 관례대로 낮 기준 날짜를 사용한다.
 */
import { yearDays, isoToUTCDate, type ISODate } from './gregorian';
import { isCalendarSupported } from './support-ranges';

const cache = new Map<number, Map<string, ISODate>>();

export type HebrewMonth = 'Tishri' | 'Heshvan' | 'Kislev' | 'Tevet' | 'Shevat' | 'Adar' | 'Adar I' | 'Adar II' | 'Nisan' | 'Iyar' | 'Sivan' | 'Tamuz' | 'Av' | 'Elul';

function hebrewIndex(year: number) {
  const hit = cache.get(year);
  if (hit) return hit;
  const fmt = new Intl.DateTimeFormat('en-u-ca-hebrew', { timeZone: 'UTC', month: 'long', day: 'numeric' });
  const idx = new Map<string, ISODate>();
  for (const d of yearDays(year)) {
    const parts = fmt.formatToParts(isoToUTCDate(d));
    const m = parts.find((p) => p.type === 'month')?.value;
    const day = parts.find((p) => p.type === 'day')?.value;
    idx.set(`${m}-${Number(day)}`, d);
  }
  cache.set(year, idx);
  return idx;
}

/** 그레고리력 year 안의 히브리력 날짜 (윤년의 Adar는 Adar II 로 대체 조회) */
export function hebrewDateInYear(year: number, month: HebrewMonth, day: number): ISODate | null | undefined {
  if (!isCalendarSupported('hebrew', year)) return null;
  const idx = hebrewIndex(year);
  return idx.get(`${month}-${day}`) ?? (month === 'Adar' ? idx.get(`Adar II-${day}`) : undefined);
}
