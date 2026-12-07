import { describe, expect, it } from 'vitest';
import { TRAVEL_SPOTS } from '@/data/travel';
import { getCountry } from '@/lib/countries';
import { distanceRangeFor, estimateFlightHours, haversineKm, middleMonth, spotsForCountry, travelPicksFor } from '@/lib/travel';

describe('여행지 데이터', () => {
  it('모든 여행지는 실제 국가 코드·1~12월·좌표 범위를 가진다', () => {
    const ids = new Set<string>();
    for (const s of TRAVEL_SPOTS) {
      expect(getCountry(s.country), s.id).toBeTruthy();
      expect(ids.has(s.id), s.id).toBe(false);
      ids.add(s.id);
      expect(s.months.length).toBeGreaterThan(0);
      expect(s.months.every((m) => m >= 1 && m <= 12)).toBe(true);
      expect(Math.abs(s.lat)).toBeLessThanOrEqual(90);
      expect(Math.abs(s.lng)).toBeLessThanOrEqual(180);
      expect(s.name.ko && s.name.en && s.blurb.ko && s.blurb.en).toBeTruthy();
    }
  });
  it('데이터가 없는 나라는 빈 목록', () => {
    expect(spotsForCountry('AQ')).toEqual([]);
    expect(spotsForCountry('KR').length).toBeGreaterThan(0);
  });
});

describe('거리·비행시간', () => {
  it('서울–도쿄 약 1,150km', () => {
    const km = haversineKm([37.57, 126.98], [35.68, 139.69]);
    expect(km).toBeGreaterThan(1100);
    expect(km).toBeLessThan(1200);
  });
  it('비행시간 어림값', () => {
    expect(estimateFlightHours(1150)).toBe(2);
    expect(estimateFlightHours(9000)).toBe(12);
  });
  it('연휴 가운데 달', () => {
    expect(middleMonth('2027-01-30', '2027-02-03')).toBe(2);
  });
  it('짧은 연휴일수록 최대 거리가 짧다', () => {
    expect(distanceRangeFor(3).max).toBeLessThan(distanceRangeFor(5).max);
    expect(distanceRangeFor(10).max).toBe(Infinity);
  });
});

describe('황금연휴 추천 여행지', () => {
  it('3일 연휴(한국, 10월)는 가까운 곳만, 나라 중복 없이 3곳', () => {
    const picks = travelPicksFor('KR', '2027-10-09', '2027-10-11', 3);
    expect(picks).toHaveLength(3);
    expect(new Set(picks.map((p) => p.spot.country)).size).toBe(3);
    for (const p of picks) {
      expect(p.spot.months).toContain(10);
      expect(p.domestic || p.distanceKm <= 2500).toBe(true);
    }
  });
  it('긴 연휴는 먼 곳도 추천한다', () => {
    const picks = travelPicksFor('KR', '2027-09-11', '2027-09-20', 10);
    expect(picks.some((p) => p.distanceKm > 7000)).toBe(true);
  });
  it('출발 국가 좌표가 없으면 추천하지 않는다', () => {
    expect(travelPicksFor('XX', '2027-10-09', '2027-10-11', 3)).toEqual([]);
  });
});
