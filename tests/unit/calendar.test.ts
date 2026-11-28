import { describe, expect, it } from 'vitest';
import { addDays, daysInMonth, diffDays, formatISO, fromDayNumber, isLeapYear, isValidDate, monthGrid, nthWeekdayOfMonth, lastWeekdayOfMonth, toDayNumber, weekday, yearDays, MAX_SUPPORTED_YEAR } from '@/lib/calendar/gregorian';
import { clampYear, isYearInRange, yearRange, YEARS_AHEAD } from '@/lib/calendar/year-range';
import { westernEaster, orthodoxEaster } from '@/lib/calendar/easter';
import { koreanLunarToSolar } from '@/lib/calendar/korean-lunar';
import { chineseLunarToSolar, qingming } from '@/lib/calendar/chinese-lunar';
import { islamicDatesInYear } from '@/lib/calendar/islamic';
import { hebrewDateInYear } from '@/lib/calendar/hebrew';

describe('그레고리력 엔진', () => {
  it('윤년 규칙: 4·100·400', () => {
    expect(isLeapYear(2024)).toBe(true);
    expect(isLeapYear(2100)).toBe(false);
    expect(isLeapYear(2400)).toBe(true);
    expect(isLeapYear(3000)).toBe(false);
    expect(isLeapYear(2028)).toBe(true);
    expect(daysInMonth(2100, 2)).toBe(28);
    expect(daysInMonth(2400, 2)).toBe(29);
    expect(yearDays(2400)).toHaveLength(366);
    expect(yearDays(3000)).toHaveLength(365);
  });

  it('2월 29일 유효성', () => {
    expect(isValidDate(2400, 2, 29)).toBe(true);
    expect(isValidDate(2100, 2, 29)).toBe(false);
    expect(isValidDate(3026, 13, 1)).toBe(false);
  });

  it('요일 계산 (알려진 날짜 및 먼 미래)', () => {
    expect(weekday('2026-11-28')).toBe(6); // 토요일
    expect(weekday('2000-01-01')).toBe(6);
    expect(weekday('2100-01-01')).toBe(5); // 금요일
    expect(weekday('2400-02-29')).toBe(2); // 화요일
    expect(weekday('3026-01-01')).toBe(new Date(Date.UTC(3026, 0, 1)).getUTCDay());
  });

  it('JS Date 와 1~9999년 전 구간 일치 (표본)', () => {
    for (let y = 1600; y <= MAX_SUPPORTED_YEAR; y += 137) {
      for (const [m, d] of [[1, 1], [2, 28], [12, 31]] as const) {
        const js = new Date(Date.UTC(2000, m - 1, d));
        js.setUTCFullYear(y);
        expect(weekday(formatISO(y, m, d))).toBe(js.getUTCDay());
      }
    }
  });

  it('day number 왕복 변환', () => {
    for (const [y, m, d] of [[1, 1, 1], [1582, 10, 15], [2026, 11, 28], [3026, 12, 31], [9999, 12, 31]] as const) {
      expect(fromDayNumber(toDayNumber(y, m, d))).toEqual({ year: y, month: m, day: d });
    }
  });

  it('날짜 연산', () => {
    expect(addDays('2100-02-28', 1)).toBe('2100-03-01');
    expect(addDays('2400-02-28', 1)).toBe('2400-02-29');
    expect(diffDays('2026-01-01', '2027-01-01')).toBe(365);
    expect(nthWeekdayOfMonth(2026, 11, 4, 4)).toBe('2026-11-26'); // 미국 추수감사절
    expect(nthWeekdayOfMonth(2026, 2, 1, 5)).toBeNull();
    expect(lastWeekdayOfMonth(2026, 5, 1)).toBe('2026-05-25'); // 미국 현충일
  });

  it('월 달력 그리드 (주 시작 요일)', () => {
    const sun = monthGrid(2026, 11, 0);
    expect(sun[0][0]).toBe('2026-11-01');
    const mon = monthGrid(2026, 11, 1);
    expect(mon[0][6]).toBe('2026-11-01');
    expect(mon[0][0]).toBeNull();
  });
});

describe('조회 연도 범위 (현재 ~ +1000년, 매년 자동 이동)', () => {
  it('2026년 기준 2026~3026', () => {
    const now = new Date('2026-11-28T00:00:00Z');
    expect(yearRange(now)).toEqual({ min: 2026, max: 2026 + YEARS_AHEAD, current: 2026 });
    expect(isYearInRange(3026, now)).toBe(true);
    expect(isYearInRange(3027, now)).toBe(false);
    expect(isYearInRange(2025, now)).toBe(false);
    expect(clampYear(5000, now)).toBe(3026);
  });
  it('해가 바뀌면 범위가 자동 이동 (서울 시간 기준)', () => {
    expect(yearRange(new Date('2026-12-31T15:00:00Z')).min).toBe(2027); // 서울 2027-01-01 00:00
    expect(yearRange(new Date('2027-06-01T00:00:00Z')).max).toBe(3027);
  });
});

describe('음력·종교력 계산과 지원 범위', () => {
  it('부활절', () => {
    expect(westernEaster(2026)).toBe('2026-04-05');
    expect(westernEaster(2027)).toBe('2027-03-28');
    expect(orthodoxEaster(2026)).toBe('2026-04-12');
    expect(westernEaster(1500)).toBeNull();
  });
  it('한국 음력 (KASI 데이터, 1000~2050)', () => {
    expect(koreanLunarToSolar(2027, 1, 1)).toBe('2027-02-07');
    expect(koreanLunarToSolar(2026, 8, 15)).toBe('2026-09-25');
    expect(koreanLunarToSolar(2051, 1, 1)).toBeNull(); // 범위 밖 → 날짜 생성하지 않음
  });
  it('중국 음력 (1900~2100)', () => {
    expect(chineseLunarToSolar(2026, 1, 1)).toBe('2026-02-17');
    expect(chineseLunarToSolar(2027, 1, 1)).toBe('2027-02-06');
    expect(qingming(2026)).toBe('2026-04-05');
    expect(chineseLunarToSolar(2101, 1, 1)).toBeNull();
  });
  it('이슬람력 범위 밖은 null', () => {
    expect(islamicDatesInYear(3000, 10, 1)).toBeNull();
    const eid = islamicDatesInYear(2026, 10, 1);
    expect(eid?.length).toBeGreaterThan(0);
  });
  it('히브리력', () => {
    expect(hebrewDateInYear(2026, 'Tishri', 1)).toBe('2026-09-12');
    // 히브리력은 고정 산술 규칙이라 먼 미래도 계산, 지원 범위(1583~) 밖은 null
    expect(hebrewDateInYear(2500, 'Tishri', 1)).toMatch(/^2500-09-/);
    expect(hebrewDateInYear(1500, 'Tishri', 1)).toBeNull();
  });
});
