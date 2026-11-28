import type { ISODate, Weekday } from '@/lib/calendar/gregorian';
import { currentYear } from '@/lib/calendar/year-range';
import type { Holiday, HolidaySource, HolidayStatus, HolidayType } from '../types';
import { computeSpec, defaultStatusFor } from './calculators';
import { computeSubstitutes } from './calculators/substitute';
import type { CountryRuleSet, HolidayRuleDef, RuleNames } from './types';

export interface EngineOutput {
  holidays: Holiday[];
  unresolved: Holiday[];
  /** rule id → 계산된 날짜 */
  ruleDates: Map<string, ISODate[]>;
  warnings: string[];
}

export function ruleSource(set: CountryRuleSet, sourceId: string): HolidaySource {
  const s = set.sources[sourceId];
  return {
    id: `rules:${set.countryCode}:${set.version}`,
    providerName: `WHC 자체 규칙 (${s?.name ?? sourceId})`,
    sourceType: 'rules',
    url: s?.url,
  };
}

function namesToRecord(names: RuleNames) {
  const { local, en, ...rest } = names;
  return { local, en, rest };
}

export function buildHoliday(args: {
  set: CountryRuleSet; rule: HolidayRuleDef; year: number; date: ISODate | null; status: HolidayStatus;
  type?: HolidayType; names?: RuleNames; isSubstitute?: boolean; isWorkday?: boolean; dayOff?: boolean; note?: string; source?: HolidaySource; calendar?: Holiday['calendar'];
}): Holiday {
  const { set, rule, year, date } = args;
  const n = namesToRecord(args.names ?? rule.names);
  const type = args.type ?? rule.type;
  const calendar = args.calendar ?? computeSpecCalendar(rule);
  return {
    id: `${set.countryCode}-${year}-${rule.id}-${type}-${date ?? 'na'}`,
    countryCode: set.countryCode,
    subdivisions: rule.subdivisions ?? null,
    date,
    year,
    nameLocal: n.local,
    nameEn: n.en,
    names: n.rest,
    type,
    isNational: !rule.subdivisions,
    isSubstitute: args.isSubstitute ?? type === 'substitute',
    isWorkdayOverride: args.isWorkday ?? type === 'workday',
    isDayOff: args.dayOff ?? rule.dayOff,
    status: args.status,
    calendar,
    ruleId: rule.id,
    source: args.source ?? ruleSource(set, rule.sourceId),
    note: args.note ?? rule.note,
    detail: rule.detail,
  };
}

function computeSpecCalendar(rule: HolidayRuleDef) {
  return computeSpec(rule.calc, 2000).calendar;
}

function isEffective(rule: HolidayRuleDef, year: number) {
  return (rule.effectiveFrom === undefined || year >= rule.effectiveFrom) && (rule.effectiveUntil === undefined || year <= rule.effectiveUntil);
}

/** 국가 규칙 세트로 특정 연도 공휴일 계산 */
export function computeRuleSet(set: CountryRuleSet, year: number, opts: { weekend?: Weekday[]; now?: Date } = {}): EngineOutput {
  const weekend = opts.weekend ?? [0, 6];
  const nowYear = currentYear(opts.now);
  const holidays: Holiday[] = [];
  const unresolved: Holiday[] = [];
  const ruleDates = new Map<string, ISODate[]>();
  const warnings: string[] = [];
  let lunarMissing = false;

  for (const rule of set.rules) {
    if (!isEffective(rule, year)) continue;
    const { dates, calendar } = computeSpec(rule.calc, year);
    if (dates === null) {
      unresolved.push(buildHoliday({ set, rule, year, date: null, status: 'out_of_range', calendar, note: 'calendar_out_of_range' }));
      if (rule.dayOff) lunarMissing = true;
      continue;
    }
    if (dates.length === 0) continue;
    if (rule.maxYearsAhead !== undefined && year > nowYear + rule.maxYearsAhead) {
      unresolved.push(buildHoliday({ set, rule, year, date: null, status: 'unconfirmed', calendar }));
      continue;
    }
    ruleDates.set(rule.id, dates);
    const status = defaultStatusFor(calendar);
    for (const d of dates) holidays.push(buildHoliday({ set, rule, year, date: d, status, calendar }));
  }

  // 9. 대체공휴일
  const groups = set.rules
    .filter((r) => r.dayOff && ruleDates.has(r.id))
    .map((r) => ({
      groupId: r.id,
      dates: ruleDates.get(r.id)!,
      policy: r.substitute && year >= r.substitute.since ? r.substitute.policy : null,
    }));
  if (groups.some((g) => g.policy)) {
    const subs = computeSubstitutes(groups, weekend);
    for (const s of subs) {
      const rule = set.rules.find((r) => r.id === s.groupId)!;
      const baseCal = computeSpecCalendar(rule);
      const names = set.substituteName ? set.substituteName(rule.names) : { local: `${rule.names.local} (substitute)`, en: `${rule.names.en} (substitute)` };
      holidays.push(buildHoliday({
        set, rule, year, date: s.date, type: 'substitute', names, isSubstitute: true, dayOff: true,
        status: lunarMissing ? 'variable' : defaultStatusFor(baseCal),
        calendar: baseCal,
        note: lunarMissing ? 'substitute_partial' : undefined,
      }));
    }
    if (lunarMissing) warnings.push('substitute_partial');
  }

  // 10. 정부가 별도로 발표하는 임시공휴일 등 — 미래 연도는 미확정 안내
  for (const n of set.unconfirmedNotes ?? []) {
    unresolved.push({
      id: `${set.countryCode}-${year}-unconfirmed-${n.names.en}`,
      countryCode: set.countryCode, subdivisions: null, date: null, year,
      nameLocal: n.names.local, nameEn: n.names.en, names: { ko: n.names.ko },
      type: 'temporary', isNational: true, isSubstitute: false, isWorkdayOverride: false, isDayOff: true,
      status: 'unconfirmed', calendar: 'gregorian', source: { id: `rules:${set.countryCode}`, providerName: 'WHC 자체 규칙', sourceType: 'rules' },
      note: n.note,
    });
  }

  holidays.sort((a, b) => (a.date! < b.date! ? -1 : a.date! > b.date! ? 1 : 0));
  return { holidays, unresolved, ruleDates, warnings };
}
