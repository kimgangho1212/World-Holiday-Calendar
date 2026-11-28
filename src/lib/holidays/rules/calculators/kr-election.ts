import { addDays, formatISO, nextWeekdayOnOrAfter, type ISODate } from '@/lib/calendar/gregorian';
/**
 * 대한민국 임기만료 선거일 (공직선거법 제34조) — 「관공서의 공휴일에 관한 규정」 제2조제9호에 따라 공휴일
 * - 지방선거: 임기만료일(6월 30일) 전 30일 이후 첫 번째 수요일, 2026년부터 4년 주기
 * - 국회의원선거: 임기만료일(5월 29일) 전 50일 이후 첫 번째 수요일, 2028년부터 4년 주기
 * 법률 개정·재보궐 등으로 바뀔 수 있으므로 호출 측에서 가까운 미래만 계산한다.
 */
export function computeKrElection(year: number, kind: 'local' | 'national-assembly'): ISODate[] {
  const baseYear = kind === 'local' ? 2026 : 2028;
  if (year < baseYear || (year - baseYear) % 4 !== 0) return [];
  const termEnd = kind === 'local' ? formatISO(year, 6, 30) : formatISO(year, 5, 29);
  const from = addDays(termEnd, kind === 'local' ? -30 : -50);
  return [nextWeekdayOnOrAfter(from, 3)];
}
