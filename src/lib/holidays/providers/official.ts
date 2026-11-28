import { eachDay } from '@/lib/calendar/gregorian';
import { getOfficialYear } from '@/data/official';
import type { OfficialYear } from '@/data/official/types';
import { computeRuleSet, buildHoliday } from '../rules/engine';
import { getRuleSet } from '../rules/registry';
import type { Holiday, HolidayProvider, ProviderContext, ProviderResult } from '../types';
import { getManualHolidays } from './manual';

/**
 * 우선순위 1: 정부 공식 발표 (정적 공식 자료 + 관리자 수동 등록 공식 자료)
 */
export function officialYearToHolidays(off: OfficialYear): Holiday[] {
  const set = getRuleSet(off.countryCode);
  if (!set) return [];
  const source = { id: off.source.id, providerName: off.source.name, sourceType: 'government' as const, url: off.source.url, retrievedAt: off.source.publishedAt };
  const ruleOf = (id: string) => set.rules.find((r) => r.id === id);
  const out: Holiday[] = [];
  const engine = computeRuleSet(set, off.year);

  for (const e of off.entries ?? []) {
    const rule = ruleOf(e.ruleId);
    if (!rule) continue;
    const isSub = e.type === 'substitute';
    out.push(buildHoliday({
      set, rule, year: off.year, date: e.date, status: 'official', type: e.type, source,
      names: isSub && set.substituteName ? set.substituteName(rule.names) : rule.names,
      isSubstitute: isSub, dayOff: true, note: e.note ?? (rule.type === 'temporary' ? undefined : rule.note),
    }));
  }
  for (const r of off.ranges ?? []) {
    const rule = ruleOf(r.ruleId);
    if (!rule) continue;
    const statutory = new Set(engine.ruleDates.get(rule.id) ?? []);
    for (const d of eachDay(r.from, r.to)) {
      const isStatutory = statutory.has(d);
      out.push(buildHoliday({
        set, rule, year: off.year, date: d, status: 'official', source, dayOff: true,
        type: isStatutory ? 'public' : 'bridge',
        names: isStatutory ? rule.names : { ...rule.names, local: `${rule.names.local}（调休）`, en: `${rule.names.en} (adjusted day off)`, ...(rule.names.ko ? { ko: `${rule.names.ko} 연휴(조정 휴무)` } : {}) },
        note: isStatutory ? undefined : 'bridge_day',
      }));
    }
  }
  for (const w of off.workdays ?? []) {
    const rule = ruleOf(w.ruleId);
    if (!rule) continue;
    out.push(buildHoliday({
      set, rule, year: off.year, date: w.date, status: 'official', source, type: 'workday', isWorkday: true, dayOff: false,
      names: { local: `${rule.names.local} 调休上班`, en: `Adjusted working day (${rule.names.en})`, ...(rule.names.ko ? { ko: `대체근무일(${rule.names.ko})` } : {}) },
      note: 'workday_override',
    }));
  }
  return out.sort((a, b) => (a.date! < b.date! ? -1 : 1));
}

export const officialProvider: HolidayProvider = {
  id: 'official',
  name: '정부 공식 발표 / 관리자 검수 자료',
  priority: 1,
  sourceType: 'government',
  isEnabled: () => true,
  supports: () => true,
  async getHolidays(ctx: ProviderContext): Promise<ProviderResult | null> {
    const off = getOfficialYear(ctx.countryCode, ctx.year);
    const manual = await getManualHolidays(ctx.countryCode, ctx.year);
    if (!off && manual.length === 0) return null;
    const holidays = [...(off ? officialYearToHolidays(off) : []), ...manual];
    return {
      holidays,
      complete: off?.complete ?? false,
      source: off
        ? { id: off.source.id, providerName: off.source.name, sourceType: 'government', url: off.source.url, retrievedAt: off.source.publishedAt }
        : { id: 'manual', providerName: '관리자 수동 등록', sourceType: 'manual' },
    };
  },
};
