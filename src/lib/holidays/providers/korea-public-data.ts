import 'server-only';
import { currentYear } from '@/lib/calendar/year-range';
import { getRuleSet } from '../rules/registry';
import type { Holiday, HolidayProvider, ProviderContext, ProviderResult } from '../types';

/**
 * 우선순위 2: 공공데이터포털 한국천문연구원 특일 정보 (SpcdeInfoService/getRestDeInfo)
 * - 서비스키(DATA_GO_KR_SERVICE_KEY)가 설정된 경우에만 동작 (서버 전용 환경변수)
 * - 공휴일 여부(isHoliday=Y) 항목만 사용. 공공기관 공식 데이터이므로 '공식 확정'으로 분류
 */
const ENDPOINT = 'https://apis.data.go.kr/B090041/openapi/service/SpcdeInfoService/getRestDeInfo';

interface Item { locdate: number | string; dateName: string; isHoliday: 'Y' | 'N'; dateKind?: string }

const lastGood = new Map<number, { at: string; items: Item[] }>();

function matchRule(name: string) {
  const set = getRuleSet('KR')!;
  const clean = name.replace(/\s/g, '');
  const aliases: Record<string, string> = { '1월1일': 'kr-new-year', 신정: 'kr-new-year', 설날: 'kr-seollal', 삼일절: 'kr-samiljeol', '3·1절': 'kr-samiljeol', 어린이날: 'kr-childrens-day', 부처님오신날: 'kr-buddhas-birthday', 석가탄신일: 'kr-buddhas-birthday', 현충일: 'kr-memorial-day', 광복절: 'kr-liberation-day', 추석: 'kr-chuseok', 개천절: 'kr-national-foundation-day', 한글날: 'kr-hangeul-day', 기독탄신일: 'kr-christmas', 성탄절: 'kr-christmas', 노동절: 'kr-labor-day', 제헌절: 'kr-constitution-day' };
  const id = aliases[clean];
  return id ? set.rules.find((r) => r.id === id) : undefined;
}

export const koreaPublicDataProvider: HolidayProvider = {
  id: 'kr-public-data',
  name: '공공데이터포털 특일 정보 (한국천문연구원)',
  priority: 2,
  sourceType: 'public-data',
  isEnabled: () => !!process.env.DATA_GO_KR_SERVICE_KEY,
  supports: (cc, year, now) => cc === 'KR' && year >= currentYear(now) - 1 && year <= currentYear(now) + 1,
  async getHolidays(ctx: ProviderContext): Promise<ProviderResult | null> {
    const key = process.env.DATA_GO_KR_SERVICE_KEY;
    if (!key) return null;
    let items: Item[] | null = null;
    let at = new Date().toISOString();
    try {
      const url = `${ENDPOINT}?serviceKey=${encodeURIComponent(key)}&solYear=${ctx.year}&numOfRows=100&_type=json`;
      const res = await fetch(url, { next: { revalidate: 43200, tags: ['kr-public-data'] } });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const json = await res.json();
      const raw = json?.response?.body?.items?.item;
      items = raw ? (Array.isArray(raw) ? raw : [raw]) : [];
      lastGood.set(ctx.year, { at, items: items! });
    } catch {
      const c = lastGood.get(ctx.year);
      if (!c) return null;
      items = c.items;
      at = c.at;
    }
    const holidays: Holiday[] = items!
      .filter((i) => i.isHoliday === 'Y')
      .map((i) => {
        const s = String(i.locdate);
        const date = `${s.slice(0, 4)}-${s.slice(4, 6)}-${s.slice(6, 8)}`;
        const isSub = i.dateName.includes('대체');
        const rule = matchRule(i.dateName.replace(/대체공휴일|\(|\)/g, '')) ;
        return {
          id: `kr-pd-${date}-${i.dateName}`,
          countryCode: 'KR', subdivisions: null, date, year: ctx.year,
          nameLocal: i.dateName, nameEn: rule?.names.en ? (isSub ? `Substitute Holiday (${rule.names.en})` : rule.names.en) : i.dateName,
          names: { ko: i.dateName },
          type: isSub ? 'substitute' : rule ? 'public' : 'temporary',
          isNational: true, isSubstitute: isSub, isWorkdayOverride: false, isDayOff: true,
          status: 'official', calendar: 'gregorian', ruleId: rule?.id,
          source: { id: 'kr-public-data', providerName: '공공데이터포털 특일 정보', sourceType: 'public-data', url: 'https://www.data.go.kr/data/15012690/openapi.do', retrievedAt: at },
          detail: rule?.detail,
        } satisfies Holiday;
      });
    return { holidays, complete: holidays.length > 0, source: { id: 'kr-public-data', providerName: '공공데이터포털 특일 정보 (한국천문연구원)', sourceType: 'public-data', url: 'https://www.data.go.kr/data/15012690/openapi.do', retrievedAt: at } };
  },
};
