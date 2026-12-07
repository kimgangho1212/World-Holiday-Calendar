import type { ISODate } from '@/lib/calendar/gregorian';
import { computeSpec } from './rules/calculators';
import { getRuleSet } from './rules/registry';
import type { CalcSpec, HolidayRuleDef, RuleNames } from './rules/types';
import type { Holiday } from './types';

/** 여러 날에 걸친 공휴일에서 '당일'(명절·기념일 그 날)의 날짜 */
export function mainDateOf(rule: HolidayRuleDef, year: number): ISODate | null {
  const c = rule.calc;
  let spec: CalcSpec = c;
  if ('offsets' in c && c.offsets) spec = { ...c, offsets: [0] } as CalcSpec;
  else if ('span' in c && c.span) spec = { ...c, span: 1 } as CalcSpec;
  return computeSpec(spec, year).dates?.[0] ?? null;
}

function applyNames(h: Holiday, n: RuleNames): Holiday {
  const { local, en, ...rest } = n;
  return { ...h, nameLocal: local, nameEn: en, names: { ...h.names, ...rest } };
}

/**
 * 연휴로 묶인 공휴일(설날·추석·춘절·국경절 등)에서 실제 당일과 연휴의 다른 날을 구분한다.
 * - 당일: isMainDay = true, 이름은 그대로 (예: 설날)
 * - 같은 법정 연휴의 다른 날(type public): 국가별 연휴 명칭 (예: 설날 연휴, 春节假期), 규칙의 offsetNames 가 있으면 우선 (예: 除夕)
 * - 조정 휴무(bridge)·대체공휴일·근무일은 기존 이름 유지
 */
export function markMainDays(holidays: Holiday[], countryCode: string, year: number): Holiday[] {
  const set = getRuleSet(countryCode);
  if (!set) return holidays;
  const groups = new Map<string, Holiday[]>();
  for (const h of holidays) {
    if (!h.ruleId || !h.date || !h.isDayOff || h.isSubstitute || h.isWorkdayOverride) continue;
    if (h.type !== 'public' && h.type !== 'bridge') continue;
    groups.set(h.ruleId, [...(groups.get(h.ruleId) ?? []), h]);
  }
  const replaced = new Map<Holiday, Holiday>();
  for (const [ruleId, list] of groups) {
    if (new Set(list.map((h) => h.date)).size < 2) continue;
    const rule = set.rules.find((r) => r.id === ruleId);
    if (!rule) continue;
    const main = mainDateOf(rule, year);
    if (!main || !list.some((h) => h.date === main)) continue;
    for (const h of list) {
      if (h.date === main) {
        replaced.set(h, { ...h, isMainDay: true });
      } else if (h.type === 'public') {
        const off = Math.round((Date.parse(h.date!) - Date.parse(main)) / 86_400_000);
        const n = rule.offsetNames?.[off] ?? (set.periodName ? set.periodName(rule.names) : null);
        if (n) replaced.set(h, applyNames(h, n));
      }
    }
  }
  return replaced.size ? holidays.map((h) => replaced.get(h) ?? h) : holidays;
}
