import 'server-only';
import { currentYear } from '@/lib/calendar/year-range';
import type { Holiday, HolidayProvider, HolidayType, ProviderContext, ProviderResult } from '../types';

/**
 * 우선순위 3: Nager.Date 공휴일 API (https://date.nager.at, MIT 라이선스 오픈소스, 무료 공개 API)
 * - 엔드포인트: GET /api/v3/PublicHolidays/{year}/{countryCode}, GET /api/v3/AvailableCountries
 * - 공식 정부 자료가 아니므로 상태는 '규칙 기반 예상'으로 분류하고, 공식 확정으로 자동 분류하지 않는다.
 * - 호출량 제한을 지키기 위해 가까운 연도만 조회하고 응답은 Next.js 데이터 캐시에 24시간 보관한다.
 */
const BASE = () => (process.env.NAGER_DATE_BASE_URL || 'https://date.nager.at').replace(/\/$/, '');
const ENABLED = () => (process.env.NAGER_DATE_ENABLED ?? 'true') !== 'false';
const YEARS_AHEAD = () => Number(process.env.NAGER_DATE_MAX_YEARS_AHEAD ?? 2);
const TIMEOUT_MS = () => Number(process.env.NAGER_DATE_TIMEOUT_MS ?? 4000);

interface NagerHoliday {
  date: string;
  localName: string;
  name: string;
  countryCode: string;
  global: boolean;
  counties: string[] | null;
  types: string[];
}

/** 직전 성공 응답 (API 장애 시 캐시 우선 사용) */
const lastGood = new Map<string, { at: string; data: NagerHoliday[] }>();

async function fetchJson<T>(url: string): Promise<T> {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), TIMEOUT_MS());
  try {
    const res = await fetch(url, { signal: ctrl.signal, next: { revalidate: 86400, tags: ['nager'] } });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return (await res.json()) as T;
  } finally {
    clearTimeout(t);
  }
}

let availableCache: { at: number; codes: Set<string> } | null = null;
export async function nagerAvailableCountries(): Promise<Set<string> | null> {
  if (availableCache && Date.now() - availableCache.at < 86400_000) return availableCache.codes;
  try {
    const list = await fetchJson<{ countryCode: string }[]>(`${BASE()}/api/v3/AvailableCountries`);
    availableCache = { at: Date.now(), codes: new Set(list.map((c) => c.countryCode)) };
    return availableCache.codes;
  } catch {
    return availableCache?.codes ?? null;
  }
}

function mapType(types: string[]): HolidayType {
  if (types.includes('Public')) return 'public';
  if (types.includes('Bank')) return 'bank';
  if (types.includes('School')) return 'school';
  if (types.includes('Optional') || types.includes('Authorities')) return 'optional';
  return 'observance';
}

export function mapNager(list: NagerHoliday[], year: number, retrievedAt: string): Holiday[] {
  return list.map((h, i) => {
    const type = mapType(h.types ?? []);
    return {
      id: `nager-${h.countryCode}-${h.date}-${i}`,
      countryCode: h.countryCode,
      subdivisions: h.global ? null : h.counties ?? null,
      date: h.date,
      year,
      nameLocal: h.localName,
      nameEn: h.name,
      names: {},
      type,
      isNational: h.global,
      isSubstitute: /substitute|observed/i.test(h.name),
      isWorkdayOverride: false,
      isDayOff: type === 'public',
      status: 'expected',
      calendar: 'gregorian',
      source: { id: 'nager', providerName: 'Nager.Date API', sourceType: 'api', url: `${BASE()}/api/v3/PublicHolidays/${year}/${h.countryCode}`, license: 'MIT (오픈소스), 공개 API', retrievedAt },
      note: 'unverified_api',
    } satisfies Holiday;
  });
}

export const nagerProvider: HolidayProvider = {
  id: 'nager',
  name: 'Nager.Date API',
  priority: 3,
  sourceType: 'api',
  isEnabled: ENABLED,
  supports: (_cc, year, now) => {
    const cy = currentYear(now);
    return year >= cy - 1 && year <= cy + YEARS_AHEAD();
  },
  async getHolidays(ctx: ProviderContext): Promise<ProviderResult | null> {
    const key = `${ctx.countryCode}:${ctx.year}`;
    const available = await nagerAvailableCountries();
    if (available && !available.has(ctx.countryCode)) return null;
    try {
      const data = await fetchJson<NagerHoliday[]>(`${BASE()}/api/v3/PublicHolidays/${ctx.year}/${ctx.countryCode}`);
      const at = new Date().toISOString();
      lastGood.set(key, { at, data });
      return { holidays: mapNager(data, ctx.year, at), source: { id: 'nager', providerName: 'Nager.Date API', sourceType: 'api', url: BASE(), retrievedAt: at } };
    } catch {
      const cached = lastGood.get(key);
      if (cached) {
        return {
          holidays: mapNager(cached.data, ctx.year, cached.at),
          source: { id: 'nager', providerName: 'Nager.Date API (캐시)', sourceType: 'api', url: BASE(), retrievedAt: cached.at },
          warnings: ['api_failed_using_cache'],
        };
      }
      return null;
    }
  },
};
