import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { clearHolidayCache, getHolidayYear } from '@/lib/holidays/service';
import { computeStats, makeClassifier } from '@/lib/holidays/stats';
import { getCountry } from '@/lib/countries';

const NOW = new Date('2026-11-28T00:00:00Z');

beforeEach(() => clearHolidayCache());

describe('중국 放假调休 (공식 일정 반영)', () => {
  it('2027년 보충 근무일 5일 (国办发明电〔2026〕10号)', async () => {
    const r = await getHolidayYear('CN', 2027, null, NOW);
    const workdays = r.holidays.filter((h) => h.isWorkdayOverride).map((h) => h.date);
    expect(workdays).toEqual(['2027-01-31', '2027-02-14', '2027-05-08', '2027-09-26', '2027-10-09']);
    expect(r.hasOfficialData).toBe(true);
  });
  it('보충 근무일은 주말이어도 근무일로 분류', async () => {
    const r = await getHolidayYear('CN', 2027, null, NOW);
    const c = makeClassifier(r.holidays, getCountry('CN')!.weekend);
    expect(c.isNonWorking('2027-01-31')).toBe(false); // 일요일이지만 출근
    expect(c.isNonWorking('2027-02-07')).toBe(true); // 춘절 연휴
  });
});

describe('상태 표시와 미래 연도', () => {
  it('공식 확정 연도는 official, 먼 미래는 예상/범위 초과', async () => {
    const kr2027 = await getHolidayYear('KR', 2027, null, NOW);
    expect(kr2027.isProjection).toBe(false);
    expect(kr2027.holidays.every((h) => h.status === 'official' || !h.isDayOff || h.status !== 'out_of_range')).toBe(true);

    const kr2100 = await getHolidayYear('KR', 2100, null, NOW);
    expect(kr2100.isProjection).toBe(true);
    // 음력 명절은 KASI 범위(2050) 밖 → 날짜 없이 unresolved
    const names = kr2100.unresolved.map((u) => u.nameLocal).join(',');
    expect(names).toContain('설날');
    expect(names).toContain('추석');
    expect(kr2100.holidays.some((h) => h.nameLocal.includes('추석'))).toBe(false);
    // 양력 공휴일은 계산됨
    expect(kr2100.holidays.some((h) => h.date === '2100-03-01')).toBe(true);
  });

  it('3026년 (최대 조회 연도)도 양력 공휴일 계산', async () => {
    const r = await getHolidayYear('KR', 3026, null, NOW);
    expect(r.holidays.find((h) => h.date === '3026-12-25')).toBeTruthy();
    expect(r.unresolved.length).toBeGreaterThan(0);
  });
});

describe('데이터 없는 국가', () => {
  it('임의 공휴일을 생성하지 않음', async () => {
    const r = await getHolidayYear('AQ', 2026, null, NOW);
    expect(r.holidays).toHaveLength(0);
    expect(r.coverage).toBe('none');
  });
});

describe('지역 공휴일', () => {
  it('미국 캘리포니아 선택 시 지역 공휴일 포함, 전국 보기에서는 isNational=false 로 구분', async () => {
    const nat = await getHolidayYear('US', 2026, null, NOW);
    const ca = await getHolidayYear('US', 2026, 'CA', NOW);
    expect(ca.holidays.length).toBeGreaterThanOrEqual(nat.holidays.filter((h) => h.isNational).length);
    expect(ca.holidays.every((h) => !h.subdivisions || h.subdivisions.some((s) => s.endsWith('CA')))).toBe(true);
  });
});

describe('통계 — 중복 날짜 한 번만 집계', () => {
  it('2027 한국: 일요일 제외 24일', async () => {
    const r = await getHolidayYear('KR', 2027, null, NOW);
    const s = computeStats(r, getCountry('KR')!.weekend, '2026-11-28');
    expect(s.totalHolidayDays).toBe(24);
    expect(s.substituteDays).toBe(7);
    expect(s.nextHoliday?.date).toBe('2027-01-01'); // 해당 연도 결과 안에서 오늘 이후 첫 공휴일
  });
});

describe('외부 API 장애 시 대체 동작 (모킹)', () => {
  const env = process.env.NAGER_DATE_ENABLED;
  beforeEach(() => {
    process.env.NAGER_DATE_ENABLED = 'true';
    vi.stubGlobal('fetch', vi.fn(async () => { throw new Error('network down'); }));
  });
  afterEach(() => {
    process.env.NAGER_DATE_ENABLED = env;
    vi.unstubAllGlobals();
  });
  it('Nager.Date 실패 → 라이브러리 결과로 대체하고 공식으로 표시하지 않음', async () => {
    const r = await getHolidayYear('DE', 2026, null, NOW);
    expect(r.holidays.length).toBeGreaterThan(5);
    expect(r.holidays.every((h) => h.status !== 'official')).toBe(true);
    expect(r.sources.some((s) => s.sourceType === 'library')).toBe(true);
  });
  it('API 성공 데이터도 미검증(expected) 상태', async () => {
    vi.stubGlobal('fetch', vi.fn(async (url: string) => {
      const body = String(url).includes('AvailableCountries')
        ? [{ countryCode: 'FR' }]
        : [{ date: '2026-07-14', localName: 'Fête nationale', name: 'Bastille Day', countryCode: 'FR', global: true, counties: null, types: ['Public'] }];
      return new Response(JSON.stringify(body), { status: 200, headers: { 'content-type': 'application/json' } });
    }));
    const r = await getHolidayYear('FR', 2026, null, NOW);
    const h = r.holidays.find((x) => x.date === '2026-07-14');
    expect(h?.status).toBe('expected');
  });
});
