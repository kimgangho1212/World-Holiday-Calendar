import 'server-only';
import { getCountry } from '@/lib/countries';
import { getRuleSet } from './rules/registry';
import { officialProvider } from './providers/official';
import { koreaPublicDataProvider } from './providers/korea-public-data';
import { nagerProvider } from './providers/nager-date';
import { dateHolidaysProvider } from './providers/date-holidays-library';
import { rulesProvider } from './providers/rules';
import { markMainDays } from './main-day';
import { getSiteContent } from '@/lib/content/store';
import { applyHolidayEdits } from '@/lib/content/apply';
import type { Holiday, HolidayProvider, HolidayYearResult, ProviderContext, ProviderResult } from './types';

/**
 * 공휴일 데이터 통합 서비스 (Provider 구조)
 *
 * 적용 우선순위
 *  1. 정부 공식 발표 (정적 공식 자료 · 관리자 검수 등록)     ─┐ 오버레이: 공식 자료가 있으면 같은 날짜의 계산값을 대체
 *  2. 공식 공공데이터 (공공데이터포털 특일 정보 등)            ─┘
 *  3. 출처가 검증된 공휴일 API (Nager.Date)                  ─┐
 *  4. 검증된 라이브러리 계산 결과 (date-holidays)             ─┤ 기본 자료: 사용 가능한 첫 공급자
 *  5. 자체 공휴일 규칙 계산 (src/data/rules)                 ─┘
 *  ※ 자체 규칙 세트가 있는 국가(KR, CN)는 공식 자료와 대조 검증된 자체 규칙을 기본 자료로 우선 사용한다
 *    (범용 API/라이브러리는 중국 调休, 한국 2026 개정 등 최신 규정을 반영하지 못하는 경우가 있음).
 *
 * 미래 공휴일은 DB에 미리 생성하지 않고, 조회된 국가·연도만 계산하여 메모리 캐시 + ISR 페이지 캐시에 보관한다.
 */

export const OVERLAY_PROVIDERS: HolidayProvider[] = [officialProvider, koreaPublicDataProvider];
const BASE_DEFAULT: HolidayProvider[] = [nagerProvider, dateHolidaysProvider, rulesProvider];
const BASE_WITH_RULES: HolidayProvider[] = [rulesProvider, nagerProvider, dateHolidaysProvider];
export const ALL_PROVIDERS: HolidayProvider[] = [officialProvider, koreaPublicDataProvider, nagerProvider, dateHolidaysProvider, rulesProvider];

const CACHE_TTL_MS = 6 * 3600_000;
const cache = new Map<string, { at: number; value: HolidayYearResult }>();

export function clearHolidayCache() {
  cache.clear();
}

const sameHoliday = (a: Holiday, b: Holiday) => a.date === b.date && (a.ruleId && b.ruleId ? a.ruleId === b.ruleId : a.nameLocal === b.nameLocal || a.nameEn === b.nameEn);

export function mergeResults(base: ProviderResult | null, overlay: ProviderResult | null): { holidays: Holiday[]; unresolved: Holiday[] } {
  const baseH = base?.holidays ?? [];
  const baseU = base?.unresolved ?? [];
  if (!overlay) return { holidays: baseH, unresolved: baseU };
  if (overlay.complete) {
    // 공식 자료가 해당 연도 휴무일 전체를 확정 → 계산된 휴무일은 버리고 기념일 등 비휴무 항목만 유지
    const keep = baseH.filter((h) => !h.isDayOff && !h.isWorkdayOverride && !overlay.holidays.some((o) => sameHoliday(o, h)));
    return {
      holidays: [...overlay.holidays, ...keep],
      unresolved: baseU.filter((u) => !u.isDayOff),
    };
  }
  const rest = baseH.filter((h) => !overlay.holidays.some((o) => sameHoliday(o, h)));
  return { holidays: [...rest, ...overlay.holidays], unresolved: baseU };
}

function dedupe(list: Holiday[]): Holiday[] {
  const seen = new Set<string>();
  return list.filter((h) => {
    const k = `${h.date}|${h.type}|${h.nameLocal}|${(h.subdivisions ?? []).join(',')}`;
    if (seen.has(k)) return false;
    seen.add(k);
    return true;
  });
}

/**
 * 공휴일 조회 (관리자 페이지에서 고친 내용 적용).
 * 계산 결과는 메모리 캐시에 두고, 관리자 수정은 매번 그 위에 덧입혀서 저장 즉시 반영되게 한다.
 */
export async function getHolidayYear(countryCode: string, year: number, subdivision: string | null = null, now = new Date()): Promise<HolidayYearResult> {
  const raw = await getHolidayYearRaw(countryCode, year, subdivision, now);
  const content = await getSiteContent();
  const holidays = applyHolidayEdits(raw.holidays, content, raw.countryCode, year);
  return holidays === raw.holidays ? raw : { ...raw, holidays };
}

/** 관리자 수정 전의 원래 계산 결과 (관리자 화면에서 비교·편집용) */
export async function getHolidayYearRaw(countryCode: string, year: number, subdivision: string | null = null, now = new Date()): Promise<HolidayYearResult> {
  const cc = countryCode.toUpperCase();
  const key = `${cc}:${year}:${subdivision ?? ''}`;
  const hit = cache.get(key);
  if (hit && Date.now() - hit.at < CACHE_TTL_MS) return hit.value;

  const ctx: ProviderContext = { countryCode: cc, year, subdivision, now };
  const warnings: string[] = [];
  const sources: HolidayYearResult['sources'] = [];

  let overlay: ProviderResult | null = null;
  for (const p of OVERLAY_PROVIDERS) {
    if (!p.isEnabled() || !p.supports(cc, year, now)) continue;
    const r = await p.getHolidays(ctx);
    if (!r || r.holidays.length === 0) continue;
    if (!overlay) overlay = r;
    else if (!overlay.complete && r.complete) overlay = { ...r, holidays: [...r.holidays, ...overlay.holidays.filter((h) => !r.holidays.some((x) => sameHoliday(x, h)))] };
    if (r.warnings) warnings.push(...r.warnings);
  }

  let base: ProviderResult | null = null;
  const order = getRuleSet(cc) ? BASE_WITH_RULES : BASE_DEFAULT;
  for (const p of order) {
    if (!p.isEnabled() || !p.supports(cc, year, now)) continue;
    const r = await p.getHolidays(ctx);
    if (r) {
      base = r;
      if (r.warnings) warnings.push(...r.warnings);
      break;
    } else if (p.id === 'nager') {
      warnings.push('api_unavailable');
    }
  }

  const merged = mergeResults(base, overlay);
  let holidays = markMainDays(dedupe(merged.holidays).filter((h) => h.date), cc, year);
  if (subdivision) holidays = holidays.filter((h) => !h.subdivisions || h.subdivisions.some((s) => s === subdivision || s === `${cc}-${subdivision}`));
  holidays.sort((a, b) => (a.date! < b.date! ? -1 : a.date! > b.date! ? 1 : a.type === 'workday' ? 1 : -1));
  if (overlay) sources.push(overlay.source);
  if (base) sources.push(base.source);

  const hasOfficialData = !!overlay?.complete;
  const value: HolidayYearResult = {
    countryCode: cc,
    year,
    subdivision,
    holidays,
    unresolved: dedupe(merged.unresolved),
    sources,
    hasOfficialData,
    isProjection: !hasOfficialData,
    coverage: holidays.length === 0 && !overlay && !base ? 'none' : merged.unresolved.some((u) => u.isDayOff) ? 'partial' : 'full',
    warnings: [...new Set(warnings)].filter((w) => !(w === 'api_unavailable' && base)),
    generatedAt: new Date().toISOString(),
  };
  if (warnings.includes('api_unavailable')) value.warnings.push('api_unavailable');
  value.warnings = [...new Set(value.warnings)];
  if (cache.size > 2000) cache.clear();
  cache.set(key, { at: Date.now(), value });
  return value;
}

export function hasHolidayData(countryCode: string): boolean {
  const c = getCountry(countryCode);
  return !!c && c.holidayData !== 'none';
}
