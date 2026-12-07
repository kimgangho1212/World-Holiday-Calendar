import type { Weekday } from '@/lib/calendar/gregorian';
import type { HebrewMonth } from '@/lib/calendar/hebrew';
import type { HolidayDetail, HolidayType } from '../types';

/** 공휴일 계산 방식 (각 방식은 calculators/ 아래 별도 모듈) */
export type CalcSpec =
  | { type: 'fixed'; month: number; day: number; span?: number }
  | { type: 'nth-weekday'; month: number; weekday: Weekday; n: number; span?: number }
  | { type: 'last-weekday'; month: number; weekday: Weekday }
  | { type: 'lunar'; calendar: 'korean' | 'chinese'; month: number; day: number; leap?: boolean; offsets?: number[] }
  | { type: 'easter'; offset: number; orthodox?: boolean }
  | { type: 'islamic'; month: number; day: number; span?: number }
  | { type: 'hebrew'; month: HebrewMonth; day: number; span?: number }
  | { type: 'solar-term'; term: 'qingming'; offsets?: number[] }
  | { type: 'kr-election'; kind: 'local' | 'national-assembly' };

export type SubstitutePolicy =
  /** 토·일요일 또는 다른 공휴일과 겹치면 다음 첫 비공휴일 (어린이날, 국경일 등) */
  | 'weekend-or-holiday'
  /** 일요일 또는 다른 공휴일과 겹치면 연휴 다음 첫 비공휴일 (설날·추석 연휴) */
  | 'sunday-or-holiday';

export interface RuleNames {
  local: string;
  en: string;
  [locale: string]: string;
}

export interface HolidayRuleDef {
  id: string;
  countryCode: string;
  subdivisions?: string[] | null;
  names: RuleNames;
  type: HolidayType;
  dayOff: boolean;
  calc: CalcSpec;
  /** 적용 시작/종료 연도 (포함) */
  effectiveFrom?: number;
  effectiveUntil?: number;
  substitute?: { policy: SubstitutePolicy; since: number };
  /** 미래 연도 계산 상한 (예: 선거일은 주기 변경 가능성이 있어 가까운 미래만 계산) */
  maxYearsAhead?: number;
  ruleVersion: string;
  sourceId: string;
  detail?: HolidayDetail;
  note?: string;
  /** 연휴에서 당일 기준 며칠 떨어진 날의 특별 명칭 (예: 춘절 -1 → 除夕) */
  offsetNames?: Record<number, RuleNames>;
}

export interface CountryRuleSet {
  countryCode: string;
  version: string;
  sources: Record<string, { name: string; url: string; type: 'government' | 'public-data' | 'rules'; license?: string }>;
  rules: HolidayRuleDef[];
  /** 대체공휴일 명칭 */
  substituteName?: (base: RuleNames) => RuleNames;
  /** 여러 날 연휴에서 당일이 아닌 날의 명칭 (예: 설날 → 설날 연휴) */
  periodName?: (base: RuleNames) => RuleNames;
  /** 미래 연도에 공식 발표가 필요한 항목 안내 */
  unconfirmedNotes?: { names: RuleNames; note: string }[];
}
