import { daysInMonth, eachDay, formatISO, type ISODate, type Weekday } from '@/lib/calendar/gregorian';
import type { HolidayYearResult } from '@/lib/holidays/types';
import { computeStats, makeClassifier, type YearStats } from '@/lib/holidays/stats';

export interface CompareInput {
  code: string;
  weekend: Weekday[];
  result: HolidayYearResult;
}

export interface CompareOutput {
  stats: Record<string, YearStats>;
  longest: Record<string, number>;
  commonHolidays: ISODate[];
  allWorking: ISODate[];
  onlyOne: { date: ISODate; code: string }[];
}

/** 국가별 공휴일 비교 (month 지정 시 해당 월만) */
export function compareCountries(inputs: CompareInput[], year: number, today: ISODate, month?: number): CompareOutput {
  const start = month ? formatISO(year, month, 1) : formatISO(year, 1, 1);
  const end = month ? formatISO(year, month, daysInMonth(year, month)) : formatISO(year, 12, 31);
  const days = eachDay(start, end);
  const cls = inputs.map((i) => ({ code: i.code, c: makeClassifier(i.result.holidays, i.weekend) }));
  const stats: Record<string, YearStats> = {};
  const longest: Record<string, number> = {};
  for (const i of inputs) {
    stats[i.code] = computeStats(i.result, i.weekend, today);
    longest[i.code] = Math.max(0, ...stats[i.code].longBreaks.map((b) => b.days));
  }
  const commonHolidays = days.filter((d) => cls.every(({ c }) => c.isHoliday(d)));
  const allWorking = days.filter((d) => cls.every(({ c }) => !c.isNonWorking(d)));
  const onlyOne: { date: ISODate; code: string }[] = [];
  for (const d of days) {
    const offs = cls.filter(({ c }) => c.isHoliday(d));
    if (offs.length === 1 && cls.filter(({ c }) => c.isNonWorking(d)).length === 1) onlyOne.push({ date: d, code: offs[0].code });
  }
  return { stats, longest, commonHolidays, allWorking, onlyOne };
}
