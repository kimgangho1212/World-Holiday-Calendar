import { addDays, compareISO, eachDay, formatISO, isoToDayNumber, type ISODate, type Weekday } from '@/lib/calendar/gregorian';
import type { Holiday } from '@/lib/holidays/types';
import { makeClassifier } from '@/lib/holidays/stats';

export interface GoldenWeekOptions {
  year: number;
  leaveDays: number;
  minLength: number;
  weekend: Weekday[];
  workWeekdays?: Weekday[];
  fromDate?: ISODate;
}

export interface GoldenWeekPlan {
  start: ISODate;
  end: ISODate;
  length: number;
  leaveNeeded: number;
  leaveDates: ISODate[];
  holidays: Holiday[];
  includesProjection: boolean;
  efficiency: number;
}

/**
 * 황금연휴 추천: 휴무일(주말·공휴일)을 기준으로, 연차 k일(0..leaveDays)을 사용해 만들 수 있는
 * 최장 연속 휴가 구간을 슬라이딩 윈도우로 탐색한다. 공휴일이 1일 이상 포함된 구간만 추천.
 */
export function findGoldenWeeks(holidays: Holiday[], o: GoldenWeekOptions): GoldenWeekPlan[] {
  const c = makeClassifier(holidays, o.weekend, { workWeekdays: o.workWeekdays });
  // 연말·연초 연휴를 위해 앞뒤 2주 여유
  const days = eachDay(addDays(formatISO(o.year, 1, 1), -14), addDays(formatISO(o.year, 12, 31), 14));
  const off = days.map((d) => c.isNonWorking(d));
  const plans = new Map<string, GoldenWeekPlan>();
  for (let k = 0; k <= o.leaveDays; k++) {
    let left = 0;
    let used = 0;
    for (let right = 0; right < days.length; right++) {
      if (!off[right]) used++;
      while (used > k) {
        if (!off[left]) used--;
        left++;
      }
      // 오른쪽 끝 다음 날이 근무일일 때만 평가 (최대 구간). left 는 연차 k일 이하를 만족하는 최소 위치
      const nextIsWork = right + 1 >= days.length || !off[right + 1];
      if (!nextIsWork) continue;
      const span = days.slice(left, right + 1);
      const len = span.length;
      if (len < o.minLength) continue;
      const hol = span.filter((d) => c.isHoliday(d));
      if (hol.length === 0) continue;
      const leaveDates = span.filter((d) => !c.isNonWorking(d));
      const start = span[0];
      const end = span[span.length - 1];
      if (!end.startsWith(String(o.year)) && !start.startsWith(String(o.year))) continue;
      if (o.fromDate && compareISO(end, o.fromDate) < 0) continue;
      const key = `${start}|${end}`;
      if (plans.has(key)) continue;
      const hs = hol.flatMap((d) => c.holidaysOn(d).filter((h) => h.isDayOff));
      plans.set(key, {
        start, end, length: len, leaveNeeded: leaveDates.length, leaveDates, holidays: hs,
        includesProjection: hs.some((h) => h.status !== 'official'),
        efficiency: leaveDates.length === 0 ? len : len / leaveDates.length,
      });
    }
  }
  // 같은 연차 수에서 더 긴 구간에 포함되는 후보 제거
  const list = [...plans.values()];
  return list.filter((p) => !list.some((q) => q !== p && q.leaveNeeded <= p.leaveNeeded && q.length > p.length && q.start <= p.start && q.end >= p.end));
}

export type GoldenSort = 'efficiency' | 'length' | 'date';
export function sortPlans(plans: GoldenWeekPlan[], sort: GoldenSort, today?: ISODate): GoldenWeekPlan[] {
  const arr = [...plans];
  if (sort === 'efficiency') arr.sort((a, b) => a.leaveNeeded - b.leaveNeeded || b.length - a.length || (a.start < b.start ? -1 : 1));
  else if (sort === 'length') arr.sort((a, b) => b.length - a.length || a.leaveNeeded - b.leaveNeeded);
  else arr.sort((a, b) => {
    const t = today ? isoToDayNumber(today) : 0;
    return Math.abs(isoToDayNumber(a.start) - t) - Math.abs(isoToDayNumber(b.start) - t);
  });
  return arr;
}

/** 연차 1·2·3일 사용 시 최대 연속 휴가 일수 요약 */
export function maxBreakByLeave(plans: GoldenWeekPlan[], maxLeave: number) {
  return Array.from({ length: maxLeave + 1 }, (_, k) => ({
    leave: k,
    days: Math.max(0, ...plans.filter((p) => p.leaveNeeded <= k).map((p) => p.length)),
  }));
}
