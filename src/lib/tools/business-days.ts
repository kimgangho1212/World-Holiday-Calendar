import { addDays, compareISO, eachDay, weekday, type ISODate, type Weekday } from '@/lib/calendar/gregorian';
import type { Holiday } from '@/lib/holidays/types';
import { makeClassifier } from '@/lib/holidays/stats';

export interface BusinessDayOptions {
  start: ISODate;
  end: ISODate;
  excludeWeekends: boolean;
  excludeHolidays: boolean;
  includeStart: boolean;
  includeEnd: boolean;
  weekend: Weekday[];
  /** 개인 근무 요일 (지정 시 국가 주말 대신 사용) */
  workWeekdays?: Weekday[];
}

export interface BusinessDayResult {
  totalDays: number;
  weekendDays: number;
  holidayDays: number;
  businessDays: number;
  excludedHolidays: Holiday[];
  includesProjection: boolean;
}

/** 영업일 계산 — 공식 대체근무일(调休)은 주말이어도 영업일 */
export function countBusinessDays(holidays: Holiday[], o: BusinessDayOptions): BusinessDayResult {
  const c = makeClassifier(holidays, o.weekend, { workWeekdays: o.workWeekdays });
  let s = o.start;
  let e = o.end;
  if (!o.includeStart) s = addDays(s, 1);
  if (!o.includeEnd) e = addDays(e, -1);
  if (compareISO(s, e) > 0) return { totalDays: 0, weekendDays: 0, holidayDays: 0, businessDays: 0, excludedHolidays: [], includesProjection: false };
  let weekendDays = 0;
  let holidayDays = 0;
  let business = 0;
  const excluded: Holiday[] = [];
  const days = eachDay(s, e);
  for (const d of days) {
    const override = c.isWorkdayOverride(d);
    const isWeekend = c.isWeekend(d) && !override;
    const isHoliday = c.isHoliday(d);
    if (isWeekend) weekendDays++;
    if (isHoliday && !isWeekend) holidayDays++;
    if (isHoliday) excluded.push(...c.holidaysOn(d).filter((h) => h.isDayOff));
    const off = (o.excludeWeekends && isWeekend) || (o.excludeHolidays && isHoliday);
    if (!off) business++;
  }
  return {
    totalDays: days.length,
    weekendDays,
    holidayDays,
    businessDays: business,
    excludedHolidays: o.excludeHolidays ? excluded : [],
    includesProjection: excluded.some((h) => h.status !== 'official'),
  };
}

/** 기준일로부터 N영업일 후 (기준일 제외) */
export function addBusinessDays(holidays: Holiday[], from: ISODate, n: number, weekend: Weekday[], workWeekdays?: Weekday[]): ISODate {
  const c = makeClassifier(holidays, weekend, { workWeekdays });
  let d = from;
  let left = n;
  let guard = 0;
  while (left > 0 && guard++ < 5000) {
    d = addDays(d, 1);
    if (!c.isNonWorking(d)) left--;
  }
  return d;
}

/** 두 국가가 모두 영업하는 날짜 */
export function commonBusinessDays(a: { holidays: Holiday[]; weekend: Weekday[] }, b: { holidays: Holiday[]; weekend: Weekday[] }, start: ISODate, end: ISODate): ISODate[] {
  const ca = makeClassifier(a.holidays, a.weekend);
  const cb = makeClassifier(b.holidays, b.weekend);
  return eachDay(start, end).filter((d) => !ca.isNonWorking(d) && !cb.isNonWorking(d));
}

export { weekday };
