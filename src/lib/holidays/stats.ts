import { addDays, isoToDayNumber, weekday, yearDays, type ISODate, type Weekday } from '@/lib/calendar/gregorian';
import type { Holiday, HolidayYearResult } from './types';

export interface DayClassifier {
  isWeekend(d: ISODate): boolean;
  isHoliday(d: ISODate): boolean;
  isWorkdayOverride(d: ISODate): boolean;
  isNonWorking(d: ISODate): boolean;
  holidaysOn(d: ISODate): Holiday[];
}

export function makeClassifier(holidays: Holiday[], weekend: Weekday[], opts: { includeRegional?: boolean; workWeekdays?: Weekday[] } = {}): DayClassifier {
  const byDate = new Map<ISODate, Holiday[]>();
  for (const h of holidays) if (h.date) byDate.set(h.date, [...(byDate.get(h.date) ?? []), h]);
  const counts = (h: Holiday) => opts.includeRegional || h.isNational || !h.subdivisions;
  const off = new Set(holidays.filter((h) => h.isDayOff && h.date && counts(h)).map((h) => h.date!));
  const work = new Set(holidays.filter((h) => h.isWorkdayOverride && h.date).map((h) => h.date!));
  const weekendSet = opts.workWeekdays ? ([0, 1, 2, 3, 4, 5, 6] as Weekday[]).filter((d) => !opts.workWeekdays!.includes(d)) : weekend;
  const isWeekend = (d: ISODate) => weekendSet.includes(weekday(d));
  return {
    isWeekend,
    isHoliday: (d) => off.has(d),
    isWorkdayOverride: (d) => work.has(d),
    isNonWorking: (d) => !work.has(d) && (off.has(d) || isWeekend(d)),
    holidaysOn: (d) => byDate.get(d) ?? [],
  };
}

export interface LongBreak {
  start: ISODate;
  end: ISODate;
  days: number;
  holidays: ISODate[];
}

/** 연속 휴무 기간 (기본 3일 이상, 공휴일 1일 이상 포함) */
export function findLongBreaks(year: number, c: DayClassifier, minDays = 3): LongBreak[] {
  const out: LongBreak[] = [];
  let run: ISODate[] = [];
  const flush = () => {
    const hol = run.filter((d) => c.isHoliday(d));
    if (run.length >= minDays && hol.length > 0) out.push({ start: run[0], end: run[run.length - 1], days: run.length, holidays: hol });
    run = [];
  };
  for (const d of yearDays(year)) {
    if (c.isNonWorking(d)) run.push(d);
    else flush();
  }
  flush();
  return out;
}

export interface YearStats {
  totalHolidayDays: number;
  weekdayHolidays: number;
  weekendHolidays: number;
  substituteDays: number;
  workdayOverrides: number;
  longBreaks: LongBreak[];
  nextHoliday: { date: ISODate; daysUntil: number; holidays: Holiday[] } | null;
  monthly: number[];
}

/** 통계 — 동일 날짜의 여러 공휴일은 날짜 기준으로 한 번만 집계 */
export function computeStats(result: HolidayYearResult, weekend: Weekday[], today: ISODate): YearStats {
  const nationalDayOff = result.holidays.filter((h) => h.isDayOff && h.date && (h.isNational || !h.subdivisions || !!result.subdivision));
  const c = makeClassifier(result.holidays, weekend, { includeRegional: !!result.subdivision });
  const dates = [...new Set(nationalDayOff.map((h) => h.date!))].sort();
  const weekendHolidays = dates.filter((d) => c.isWeekend(d)).length;
  const subs = new Set(nationalDayOff.filter((h) => h.isSubstitute).map((h) => h.date!));
  const monthly = Array(12).fill(0);
  for (const d of dates) monthly[Number(d.slice(5, 7)) - 1]++;
  const upcoming = dates.find((d) => d >= today);
  return {
    totalHolidayDays: dates.length,
    weekdayHolidays: dates.length - weekendHolidays,
    weekendHolidays,
    substituteDays: subs.size,
    workdayOverrides: new Set(result.holidays.filter((h) => h.isWorkdayOverride).map((h) => h.date)).size,
    longBreaks: findLongBreaks(result.year, c),
    nextHoliday: upcoming ? { date: upcoming, daysUntil: isoToDayNumber(upcoming) - isoToDayNumber(today), holidays: c.holidaysOn(upcoming).filter((h) => h.isDayOff) } : null,
    monthly,
  };
}

export function nextWorkday(from: ISODate, c: DayClassifier): ISODate {
  let d = addDays(from, 1);
  for (let i = 0; i < 400 && c.isNonWorking(d); i++) d = addDays(d, 1);
  return d;
}
