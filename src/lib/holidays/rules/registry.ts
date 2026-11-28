import { CN_RULES } from '@/data/rules/cn';
import { KR_RULES } from '@/data/rules/kr';
import type { CountryRuleSet } from './types';

/** 자체 검증 규칙 세트가 있는 국가 (기본 데이터로 우선 사용) */
export const RULE_SETS: Record<string, CountryRuleSet> = {
  KR: KR_RULES,
  CN: CN_RULES,
};

export function getRuleSet(countryCode: string): CountryRuleSet | undefined {
  return RULE_SETS[countryCode.toUpperCase()];
}
