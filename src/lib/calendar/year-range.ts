/**
 * 조회 가능 연도 범위: 현재 연도 ~ 현재 연도 + 1,000년
 * 현재 연도는 요청 시점에 계산되므로 해가 바뀌면 최대 연도도 자동으로 바뀐다.
 */
export const YEARS_AHEAD = 1000;
/** 과거 연도 조회 허용 범위(비교·영업일 계산 편의). 0이면 현재 연도부터만 허용 */
export const YEARS_BEHIND = 0;

export function currentYear(now: Date = new Date(), timeZone = 'Asia/Seoul'): number {
  try {
    return Number(new Intl.DateTimeFormat('en', { timeZone, year: 'numeric' }).format(now));
  } catch {
    return now.getUTCFullYear();
  }
}

export function yearRange(now: Date = new Date()): { min: number; max: number; current: number } {
  const current = currentYear(now);
  return { min: current - YEARS_BEHIND, max: current + YEARS_AHEAD, current };
}

export function isYearInRange(year: number, now: Date = new Date()): boolean {
  const { min, max } = yearRange(now);
  return Number.isInteger(year) && year >= min && year <= max;
}

export function clampYear(year: number, now: Date = new Date()): number {
  const { min, max } = yearRange(now);
  return Math.min(max, Math.max(min, Math.trunc(year)));
}
