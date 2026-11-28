import { describe, expect, it } from 'vitest';
import { getHolidayYear } from '@/lib/holidays/service';
import { getCountry } from '@/lib/countries';
import { addBusinessDays, commonBusinessDays, countBusinessDays } from '@/lib/tools/business-days';
import { findGoldenWeeks, sortPlans } from '@/lib/tools/golden-week';
import { compareCountries } from '@/lib/tools/compare';
import { toCSV, toICS, exportRows, EXPORT_HEADERS } from '@/lib/export';
import { parseCsv } from '@/lib/csv';
import { searchCountries } from '@/lib/search';
import { buildSearchIndex } from '@/lib/search-index';

const NOW = new Date('2026-11-28T00:00:00Z');
const KR = () => getCountry('KR')!;

describe('영업일 계산', () => {
  it('2027년 2월 한국: 설 연휴·대체공휴일 제외', async () => {
    const r = await getHolidayYear('KR', 2027, null, NOW);
    const res = countBusinessDays(r.holidays, { start: '2027-02-01', end: '2027-02-28', excludeWeekends: true, excludeHolidays: true, includeStart: true, includeEnd: true, weekend: KR().weekend });
    // 2월 평일 20일 - 설날 연휴 평일(2/8, 2/9 대체) 2일
    expect(res.totalDays).toBe(28);
    expect(res.businessDays).toBe(18);
  });
  it('중국 调休 근무일은 주말이어도 영업일', async () => {
    const r = await getHolidayYear('CN', 2027, null, NOW);
    const res = countBusinessDays(r.holidays, { start: '2027-01-31', end: '2027-01-31', excludeWeekends: true, excludeHolidays: true, includeStart: true, includeEnd: true, weekend: getCountry('CN')!.weekend });
    expect(res.businessDays).toBe(1);
  });
  it('N 영업일 후 날짜', async () => {
    const r = await getHolidayYear('KR', 2027, null, NOW);
    expect(addBusinessDays(r.holidays, '2027-02-05', 1, KR().weekend)).toBe('2027-02-10');
  });
  it('두 국가 공통 영업일', async () => {
    const kr = await getHolidayYear('KR', 2027, null, NOW);
    const us = await getHolidayYear('US', 2027, null, NOW);
    const days = commonBusinessDays({ holidays: kr.holidays, weekend: KR().weekend }, { holidays: us.holidays, weekend: getCountry('US')!.weekend }, '2027-07-01', '2027-07-31');
    expect(days).not.toContain('2027-07-05'); // 미국 독립기념일 대체
    expect(days).not.toContain('2027-07-19'); // 한국 제헌절 대체
    expect(days).toContain('2027-07-06');
  });
});

describe('황금연휴', () => {
  it('2027 추석: 연차 0일로도 연휴 탐지, 효율 정렬', async () => {
    const r = await getHolidayYear('KR', 2027, null, NOW);
    const plans = findGoldenWeeks(r.holidays, { year: 2027, leaveDays: 2, minLength: 4, weekend: KR().weekend });
    expect(plans.length).toBeGreaterThan(0);
    const sorted = sortPlans(plans, 'efficiency');
    expect(sorted[0].leaveNeeded).toBeLessThanOrEqual(sorted[sorted.length - 1].leaveNeeded);
    expect(plans.every((p) => p.length >= 4 && p.leaveNeeded <= 2)).toBe(true);
  });
});

describe('국가 비교', () => {
  it('한국·일본·미국 공통 공휴일 1월 1일', async () => {
    const inputs = await Promise.all(['KR', 'JP', 'US'].map(async (code) => ({ code, weekend: getCountry(code)!.weekend, result: await getHolidayYear(code, 2027, null, NOW) })));
    const out = compareCountries(inputs, 2027, '2026-11-28');
    expect(out.commonHolidays).toContain('2027-01-01');
    expect(Object.keys(out.stats)).toEqual(['KR', 'JP', 'US']);
  });
});

describe('내보내기', () => {
  it('CSV: BOM 포함, 수식 주입 방지, 따옴표 이스케이프', () => {
    const csv = toCSV(['a', 'b'], [['=1+1', 'say "hi"']]);
    expect(csv.startsWith('﻿')).toBe(true);
    expect(csv).toContain("'=1+1,");
    expect(csv).toContain('"say ""hi"""');
  });
  it('ICS: 종일 일정 VALUE=DATE, 줄 길이 75바이트 이하', async () => {
    const r = await getHolidayYear('KR', 2027, null, NOW);
    const ics = toICS(r, 'ko', '대한민국 2027', NOW);
    expect(ics).toContain('BEGIN:VCALENDAR');
    expect(ics).toContain('DTSTART;VALUE=DATE:20270101');
    expect(ics).toContain('DTEND;VALUE=DATE:20270102');
    for (const line of ics.split('\r\n')) expect(Buffer.byteLength(line, 'utf8')).toBeLessThanOrEqual(75);
  });
  it('exportRows 열 수 일치', async () => {
    const r = await getHolidayYear('KR', 2027, null, NOW);
    for (const row of exportRows(r, 'ko')) expect(row).toHaveLength(EXPORT_HEADERS.length);
  });
  it('관리자 CSV 파서', () => {
    expect(parseCsv('﻿a,b\r\n"x,1","y ""q"""\n\n')).toEqual([['a', 'b'], ['x,1', 'y "q"']]);
  });
});

describe('국가 검색 (한국어·영어·중국어·일본어·코드·오타)', () => {
  const index = buildSearchIndex();
  const top = (q: string) => searchCountries(index, q)[0]?.entry.code;
  it.each([
    ['대한민국', 'KR'], ['한국', 'KR'], ['South Korea', 'KR'], ['kr', 'KR'], ['KOR', 'KR'],
    ['일본', 'JP'], ['Japan', 'JP'], ['日本', 'JP'], ['中国', 'CN'], ['중국', 'CN'],
    ['미국', 'US'], ['USA', 'US'], ['United States', 'US'], ['アメリカ', 'US'], ['베트남', 'VN'], ['Deutschland', 'DE'],
  ])('%s → %s', (q, code) => expect(top(q)).toBe(code));
  it('오타 보정 (Germny → DE)', () => {
    const hits = searchCountries(index, 'Germny');
    expect(hits[0]?.entry.code).toBe('DE');
    expect(hits[0]?.fuzzy).toBe(true);
  });
});
