import data from '@/data/countries.generated.json';
import type { Weekday } from '@/lib/calendar/gregorian';

export type ContinentId = 'asia' | 'europe' | 'north-america' | 'south-america' | 'africa' | 'oceania' | 'antarctica' | 'other';

export interface Country {
  code: string;
  alpha3: string;
  numeric: string | null;
  names: Record<string, string>;
  nativeName: string;
  officialNameEn: string;
  continent: ContinentId;
  subregion: string | null;
  capital: string[];
  timezones: string[];
  weekend: Weekday[];
  /** CLDR 주 시작 요일 (0=일요일) */
  weekStart: Weekday;
  aliases: string[];
  unMember: boolean;
  isoStatus: string;
  /** 공휴일 데이터 지원 수준: rules(자체 검증 규칙) | library(오픈소스 라이브러리) | none */
  holidayData: 'rules' | 'library' | 'none';
  subdivisions: { code: string; name: string }[];
}

export const COUNTRIES: Country[] = data as Country[];
const BY_CODE = new Map(COUNTRIES.map((c) => [c.code, c]));

export const CONTINENTS: ContinentId[] = ['asia', 'europe', 'north-america', 'south-america', 'africa', 'oceania', 'antarctica'];

export function getCountry(code: string | undefined | null): Country | undefined {
  if (!code) return undefined;
  return BY_CODE.get(code.toUpperCase());
}

export function countryName(c: Country, locale: string): string {
  return c.names[locale] ?? c.names.en;
}

export function countriesByContinent(continent: ContinentId): Country[] {
  return COUNTRIES.filter((c) => c.continent === continent);
}

export function primaryTimeZone(c: Country): string {
  return c.timezones[0] ?? 'UTC';
}

export function flagEmoji(code: string): string {
  return code.toUpperCase().replace(/./g, (ch) => String.fromCodePoint(127397 + ch.charCodeAt(0)));
}

/** 인기 국가 (검색 데이터가 없을 때의 기본값) */
export const POPULAR_COUNTRIES = ['KR', 'US', 'JP', 'CN', 'VN', 'TH', 'GB', 'DE', 'FR', 'AU', 'TW', 'SG'];
