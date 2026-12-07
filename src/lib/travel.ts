import latlng from '@/data/country-latlng.json';
import { TRAVEL_SPOTS, type TravelSpot } from '@/data/travel';
import type { ISODate } from '@/lib/calendar/gregorian';

const COUNTRY_LATLNG = latlng as unknown as Record<string, [number, number]>;

export interface TravelPick {
  spot: TravelSpot;
  /** 출발 국가 중심점에서 여행지까지 대략 거리(km) */
  distanceKm: number;
  /** 거리로 어림한 직항 비행시간(시간). 국내면 null */
  flightHours: number | null;
  domestic: boolean;
}

export function spotsForCountry(code: string, spots: TravelSpot[] = TRAVEL_SPOTS): TravelSpot[] {
  return spots.filter((s) => s.country === code.toUpperCase());
}

export function hasTravelData(code: string, spots: TravelSpot[] = TRAVEL_SPOTS): boolean {
  return spotsForCountry(code, spots).length > 0;
}

/** 표시용 이름·소개 (한국어 외 언어는 영어) */
export function spotText(spot: TravelSpot, locale: string) {
  return locale === 'ko' ? { name: spot.name.ko, blurb: spot.blurb.ko } : { name: spot.name.en, blurb: spot.blurb.en };
}

export function haversineKm(a: [number, number], b: [number, number]): number {
  const R = 6371;
  const rad = (d: number) => (d * Math.PI) / 180;
  const dLat = rad(b[0] - a[0]);
  const dLng = rad(b[1] - a[1]);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a[0])) * Math.cos(rad(b[0])) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.min(1, Math.sqrt(h)));
}

/** 직선거리로 어림한 비행시간: 순항 약 800km/h + 이착륙 30분, 0.5시간 단위 */
export function estimateFlightHours(km: number): number {
  return Math.max(1, Math.round((km / 800 + 0.5) * 2) / 2);
}

/** 연휴 길이에 어울리는 이동 거리(km): 짧으면 가까운 곳, 길면 먼 곳까지 */
export function distanceRangeFor(days: number): { max: number; ideal: number } {
  if (days <= 3) return { max: 2500, ideal: 600 };
  if (days <= 4) return { max: 3500, ideal: 1800 };
  if (days <= 5) return { max: 5000, ideal: 2800 };
  if (days <= 6) return { max: 7000, ideal: 4000 };
  if (days <= 8) return { max: 10000, ideal: 7000 };
  return { max: Infinity, ideal: 9000 };
}

/** 연휴 가운데 날짜의 달 */
export function middleMonth(start: ISODate, end: ISODate): number {
  const s = Date.parse(start + 'T00:00:00Z');
  const e = Date.parse(end + 'T00:00:00Z');
  return new Date((s + e) / 2).getUTCMonth() + 1;
}

/**
 * 황금연휴 기간에 맞는 추천 여행지.
 * - 그 달이 "가기 좋은 달"에 들어가는 여행지만
 * - 연휴 길이에 맞는 거리 안에서, 어울리는 거리에 가까운 순
 * - 한 나라에서 하나씩, 최대 count개
 * 출발 국가 좌표가 없으면 빈 목록 (추측해서 보여주지 않음)
 */
export function travelPicksFor(home: string, start: ISODate, end: ISODate, days: number, count = 3, spots: TravelSpot[] = TRAVEL_SPOTS): TravelPick[] {
  const origin = COUNTRY_LATLNG[home.toUpperCase()];
  if (!origin) return [];
  const month = middleMonth(start, end);
  const { max, ideal } = distanceRangeFor(days);
  const candidates = spots.filter((s) => s.months.includes(month))
    .map((spot) => {
      const domestic = spot.country === home.toUpperCase();
      const distanceKm = Math.round(haversineKm(origin, [spot.lat, spot.lng]));
      return { spot, distanceKm, domestic, flightHours: domestic ? null : estimateFlightHours(distanceKm) };
    })
    .filter((p) => p.domestic || p.distanceKm <= max)
    .sort((a, b) => Math.abs((a.domestic ? 0 : a.distanceKm) - ideal) - Math.abs((b.domestic ? 0 : b.distanceKm) - ideal) || a.spot.id.localeCompare(b.spot.id));
  const seen = new Set<string>();
  const out: TravelPick[] = [];
  for (const c of candidates) {
    if (seen.has(c.spot.country)) continue;
    seen.add(c.spot.country);
    out.push(c);
    if (out.length >= count) break;
  }
  return out;
}
