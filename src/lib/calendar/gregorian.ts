/**
 * 그레고리력 날짜·요일 계산 엔진
 *
 * - JavaScript Date 객체의 시간대 변환에 의존하지 않고 정수 연산(일련 일수)으로 계산한다.
 * - 날짜는 항상 'YYYY-MM-DD' 문자열(ISO 8601 달력 날짜)로 다룬다. 시간대 변환으로 날짜가 바뀌지 않는다.
 * - 윤년 규칙: 4로 나누어 떨어지면 윤년, 단 100으로 나누어 떨어지면 평년, 단 400으로 나누어 떨어지면 윤년.
 * - 지원 범위: 1년 ~ 9999년 (현재 연도 + 1,000년을 충분히 포함)
 */

export type ISODate = string; // 'YYYY-MM-DD'

export const MIN_SUPPORTED_YEAR = 1;
export const MAX_SUPPORTED_YEAR = 9999;

/** 0=일요일 ... 6=토요일 */
export type Weekday = 0 | 1 | 2 | 3 | 4 | 5 | 6;

export function isLeapYear(year: number): boolean {
  return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
}

const DAYS_IN_MONTH = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];

export function daysInMonth(year: number, month: number): number {
  if (month === 2 && isLeapYear(year)) return 29;
  return DAYS_IN_MONTH[month - 1];
}

export function daysInYear(year: number): number {
  return isLeapYear(year) ? 366 : 365;
}

export function isValidDate(year: number, month: number, day: number): boolean {
  return (
    Number.isInteger(year) && Number.isInteger(month) && Number.isInteger(day) &&
    year >= MIN_SUPPORTED_YEAR && year <= MAX_SUPPORTED_YEAR &&
    month >= 1 && month <= 12 && day >= 1 && day <= daysInMonth(year, month)
  );
}

/**
 * 일련 일수(Rata Die 변형): 0001-01-01 = 1
 * 알고리즘: 연·월 시프트를 이용한 정수 산술 (Howard Hinnant의 days_from_civil 방식)
 */
export function toDayNumber(year: number, month: number, day: number): number {
  const y = month <= 2 ? year - 1 : year;
  const era = Math.floor(y / 400);
  const yoe = y - era * 400;
  const mp = (month + 9) % 12; // 3월=0 ... 2월=11
  const doy = Math.floor((153 * mp + 2) / 5) + day - 1;
  const doe = yoe * 365 + Math.floor(yoe / 4) - Math.floor(yoe / 100) + doy;
  // 0000-03-01 기준 일수 → 0001-01-01 = 1 이 되도록 보정
  return era * 146097 + doe - 305;
}

export function fromDayNumber(n: number): { year: number; month: number; day: number } {
  const z = n + 305;
  const era = Math.floor(z / 146097);
  const doe = z - era * 146097;
  const yoe = Math.floor((doe - Math.floor(doe / 1460) + Math.floor(doe / 36524) - Math.floor(doe / 146096)) / 365);
  const y = yoe + era * 400;
  const doy = doe - (365 * yoe + Math.floor(yoe / 4) - Math.floor(yoe / 100));
  const mp = Math.floor((5 * doy + 2) / 153);
  const day = doy - Math.floor((153 * mp + 2) / 5) + 1;
  const month = mp < 10 ? mp + 3 : mp - 9;
  return { year: month <= 2 ? y + 1 : y, month, day };
}

export function pad(n: number, width = 2): string {
  return String(n).padStart(width, '0');
}

export function formatISO(year: number, month: number, day: number): ISODate {
  return `${pad(year, 4)}-${pad(month)}-${pad(day)}`;
}

export function parseISO(date: ISODate): { year: number; month: number; day: number } {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date);
  if (!m) throw new Error(`Invalid ISO date: ${date}`);
  return { year: Number(m[1]), month: Number(m[2]), day: Number(m[3]) };
}

export function isISODate(value: unknown): value is ISODate {
  if (typeof value !== 'string') return false;
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  return !!m && isValidDate(Number(m[1]), Number(m[2]), Number(m[3]));
}

export function isoToDayNumber(date: ISODate): number {
  const { year, month, day } = parseISO(date);
  return toDayNumber(year, month, day);
}

export function dayNumberToISO(n: number): ISODate {
  const { year, month, day } = fromDayNumber(n);
  return formatISO(year, month, day);
}

/** 0001-01-01은 월요일(일련 일수 1) → (n % 7) 1 = 월요일 */
export function weekdayOfDayNumber(n: number): Weekday {
  return (((n % 7) + 7) % 7) as Weekday;
}

export function weekday(date: ISODate): Weekday {
  return weekdayOfDayNumber(isoToDayNumber(date));
}

export function weekdayOf(year: number, month: number, day: number): Weekday {
  return weekdayOfDayNumber(toDayNumber(year, month, day));
}

export function addDays(date: ISODate, days: number): ISODate {
  return dayNumberToISO(isoToDayNumber(date) + days);
}

export function diffDays(a: ISODate, b: ISODate): number {
  return isoToDayNumber(b) - isoToDayNumber(a);
}

export function compareISO(a: ISODate, b: ISODate): number {
  return a < b ? -1 : a > b ? 1 : 0;
}

/** 해당 월의 n번째 특정 요일 (n=1..5) */
export function nthWeekdayOfMonth(year: number, month: number, wd: Weekday, n: number): ISODate | null {
  const first = weekdayOf(year, month, 1);
  const day = 1 + ((wd - first + 7) % 7) + (n - 1) * 7;
  if (day > daysInMonth(year, month)) return null;
  return formatISO(year, month, day);
}

/** 해당 월의 마지막 특정 요일 */
export function lastWeekdayOfMonth(year: number, month: number, wd: Weekday): ISODate {
  const last = daysInMonth(year, month);
  const lastWd = weekdayOf(year, month, last);
  return formatISO(year, month, last - ((lastWd - wd + 7) % 7));
}

/** 기준일 이후(포함 여부 선택) 첫 번째 특정 요일 */
export function nextWeekdayOnOrAfter(date: ISODate, wd: Weekday): ISODate {
  const n = isoToDayNumber(date);
  return dayNumberToISO(n + ((wd - weekdayOfDayNumber(n) + 7) % 7));
}

export function eachDay(start: ISODate, end: ISODate): ISODate[] {
  const out: ISODate[] = [];
  const s = isoToDayNumber(start);
  const e = isoToDayNumber(end);
  for (let n = s; n <= e; n++) out.push(dayNumberToISO(n));
  return out;
}

export function yearDays(year: number): ISODate[] {
  return eachDay(formatISO(year, 1, 1), formatISO(year, 12, 31));
}

/** 월간 달력 격자 (주 시작 요일 지정, 앞뒤 빈칸은 null) */
export function monthGrid(year: number, month: number, weekStartsOn: Weekday = 0): (ISODate | null)[][] {
  const first = weekdayOf(year, month, 1);
  const offset = (first - weekStartsOn + 7) % 7;
  const total = daysInMonth(year, month);
  const cells: (ISODate | null)[] = Array(offset).fill(null);
  for (let d = 1; d <= total; d++) cells.push(formatISO(year, month, d));
  while (cells.length % 7 !== 0) cells.push(null);
  const weeks: (ISODate | null)[][] = [];
  for (let i = 0; i < cells.length; i += 7) weeks.push(cells.slice(i, i + 7));
  return weeks;
}

/** 특정 IANA 시간대의 현재 현지 날짜 */
export function todayInTimeZone(timeZone: string, now: Date = new Date()): ISODate {
  try {
    const parts = new Intl.DateTimeFormat('en-CA', { timeZone, year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(now);
    const get = (t: string) => parts.find((p) => p.type === t)?.value ?? '';
    return `${get('year')}-${get('month')}-${get('day')}`;
  } catch {
    return now.toISOString().slice(0, 10);
  }
}

/** 날짜 문자열을 UTC 정오 Date로 변환 (Intl 표시용, 시간대 영향으로 날짜가 바뀌지 않도록 timeZone:'UTC'와 함께 사용) */
export function isoToUTCDate(date: ISODate): Date {
  const { year, month, day } = parseISO(date);
  const d = new Date(Date.UTC(2000, month - 1, day, 12));
  d.setUTCFullYear(year);
  return d;
}
