import { describe, expect, it } from 'vitest';
import { computeRuleSet } from '@/lib/holidays/rules/engine';
import { KR_RULES } from '@/data/rules/kr';
import { KR_OFFICIAL } from '@/data/official/kr';

const NOW = new Date('2026-11-28T00:00:00Z');
const dayOffDates = (year: number) =>
  [...new Set(computeRuleSet(KR_RULES, year, { now: NOW }).holidays.filter((h) => h.isDayOff).map((h) => h.date))].sort();

describe('대한민국 규칙 엔진 — 공식 자료 대조', () => {
  for (const off of KR_OFFICIAL) {
    it(`${off.year}년 계산 결과가 공식 휴무일 목록과 일치`, () => {
      const official = [...new Set(off.entries!.map((e) => e.date))].sort();
      expect(dayOffDates(off.year)).toEqual(official);
    });
  }

  it('2027년 대체공휴일 7일 (월력요항)', () => {
    const subs = computeRuleSet(KR_RULES, 2027, { now: NOW }).holidays.filter((h) => h.isSubstitute).map((h) => h.date);
    expect(subs).toEqual(['2027-02-09', '2027-05-03', '2027-07-19', '2027-08-16', '2027-10-04', '2027-10-11', '2027-12-27']);
  });

  it('2027년 일요일 외 공휴일 24일, 일요일 포함 공휴일 72일', () => {
    const dates = dayOffDates(2027);
    expect(dates.length).toBe(24);
    const sundays = 52; // 2027년 일요일 수
    const sundayHolidays = dates.filter((d) => new Date(d + 'T00:00:00Z').getUTCDay() === 0).length;
    expect(sundays + dates.length - sundayHolidays).toBe(72);
  });

  it('2025년 추석 연휴 일요일 겹침 → 10/8 대체공휴일, 어린이날·부처님오신날 겹침 → 5/6', () => {
    const subs = computeRuleSet(KR_RULES, 2025, { now: NOW }).holidays.filter((h) => h.isSubstitute).map((h) => h.date);
    expect(subs).toContain('2025-10-08');
    expect(subs).toContain('2025-05-06');
  });

  it('2025년에는 노동절·제헌절이 공휴일이 아님 (2026년부터)', () => {
    const ids = computeRuleSet(KR_RULES, 2025, { now: NOW }).holidays.map((h) => h.ruleId);
    expect(ids).not.toContain('kr-labor-day');
    expect(ids).not.toContain('kr-constitution-day');
  });

  it('2028년 추석·개천절 겹침 → 10/5 대체공휴일, 국회의원선거일 4/12', () => {
    const r = computeRuleSet(KR_RULES, 2028, { now: NOW });
    expect(r.holidays.filter((h) => h.isSubstitute).map((h) => h.date)).toContain('2028-10-05');
    expect(r.holidays.find((h) => h.ruleId === 'kr-national-assembly-election')?.date).toBe('2028-04-12');
  });

  it('음력 지원 범위(2050) 초과 시 설날·추석·부처님오신날은 날짜를 만들지 않고 계산 범위 초과로 표시', () => {
    const r = computeRuleSet(KR_RULES, 2100, { now: NOW });
    const ids = r.holidays.map((h) => h.ruleId);
    expect(ids).not.toContain('kr-seollal');
    expect(ids).not.toContain('kr-chuseok');
    const out = r.unresolved.filter((u) => u.status === 'out_of_range').map((u) => u.ruleId);
    expect(out).toEqual(expect.arrayContaining(['kr-seollal', 'kr-chuseok', 'kr-buddhas-birthday']));
    expect(r.unresolved.every((u) => u.date === null)).toBe(true);
    // 양력 고정 공휴일은 계산됨
    expect(r.holidays.find((h) => h.ruleId === 'kr-liberation-day')?.date).toBe('2100-08-15');
  });

  it('먼 미래 선거일은 미확정 처리', () => {
    const r = computeRuleSet(KR_RULES, 2950, { now: NOW });
    expect(r.holidays.some((h) => h.ruleId?.includes('election'))).toBe(false);
  });
});
