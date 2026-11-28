import { getCountry } from '@/lib/countries';
import { computeRuleSet } from '../rules/engine';
import { getRuleSet } from '../rules/registry';
import type { HolidayProvider, ProviderContext, ProviderResult } from '../types';

/** 우선순위 5: 자체 공휴일 규칙 계산 (src/data/rules) */
export const rulesProvider: HolidayProvider = {
  id: 'rules',
  name: 'WHC 자체 공휴일 규칙',
  priority: 5,
  sourceType: 'rules',
  isEnabled: () => true,
  supports: (cc) => !!getRuleSet(cc),
  async getHolidays(ctx: ProviderContext): Promise<ProviderResult | null> {
    const set = getRuleSet(ctx.countryCode);
    if (!set) return null;
    const out = computeRuleSet(set, ctx.year, { weekend: getCountry(ctx.countryCode)?.weekend, now: ctx.now });
    return {
      holidays: out.holidays,
      unresolved: out.unresolved,
      warnings: out.warnings,
      source: { id: `rules:${set.countryCode}`, providerName: `WHC 자체 규칙 v${set.version}`, sourceType: 'rules', url: Object.values(set.sources)[0]?.url },
    };
  },
};
