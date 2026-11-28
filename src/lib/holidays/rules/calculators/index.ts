import type { ISODate } from '@/lib/calendar/gregorian';
import type { CalendarSystem } from '@/lib/calendar/support-ranges';
import type { CalcSpec } from '../types';
import { computeFixed } from './fixed';
import { computeNthWeekday } from './nth-weekday';
import { computeLastWeekday } from './last-weekday';
import { computeLunar } from './lunar';
import { computeEasterBased } from './easter';
import { computeIslamic } from './islamic';
import { computeHebrew } from './hebrew';
import { computeSolarTerm } from './solar-term';
import { computeKrElection } from './kr-election';

export interface CalcResult {
  /** null = 해당 달력 알고리즘의 지원 범위를 벗어남 */
  dates: ISODate[] | null;
  calendar: CalendarSystem;
}

export function calendarOf(spec: CalcSpec): CalendarSystem {
  switch (spec.type) {
    case 'lunar': return spec.calendar === 'korean' ? 'korean-lunar' : 'chinese-lunar';
    case 'easter': return spec.orthodox ? 'orthodox-easter' : 'easter';
    case 'islamic': return 'islamic';
    case 'hebrew': return 'hebrew';
    case 'solar-term': return 'solar-term';
    default: return 'gregorian';
  }
}

export function computeSpec(spec: CalcSpec, year: number): CalcResult {
  const calendar = calendarOf(spec);
  switch (spec.type) {
    case 'fixed': return { dates: computeFixed(year, spec.month, spec.day, spec.span), calendar };
    case 'nth-weekday': return { dates: computeNthWeekday(year, spec.month, spec.weekday, spec.n, spec.span), calendar };
    case 'last-weekday': return { dates: computeLastWeekday(year, spec.month, spec.weekday), calendar };
    case 'lunar': return { dates: computeLunar(year, spec.calendar, spec.month, spec.day, spec.leap, spec.offsets), calendar };
    case 'easter': return { dates: computeEasterBased(year, spec.offset, spec.orthodox), calendar };
    case 'islamic': return { dates: computeIslamic(year, spec.month, spec.day, spec.span), calendar };
    case 'hebrew': return { dates: computeHebrew(year, spec.month, spec.day, spec.span), calendar };
    case 'solar-term': return { dates: computeSolarTerm(year, spec.term, spec.offsets), calendar };
    case 'kr-election': return { dates: computeKrElection(year, spec.kind), calendar };
  }
}

/** 미래 연도 계산 결과의 기본 상태 */
export function defaultStatusFor(calendar: CalendarSystem): 'expected' | 'variable' {
  return calendar === 'gregorian' || calendar === 'easter' || calendar === 'orthodox-easter' || calendar === 'hebrew' ? 'expected' : 'variable';
}
