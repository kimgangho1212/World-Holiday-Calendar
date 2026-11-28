import 'server-only';
import Holidays from 'date-holidays';
import { CALENDAR_SUPPORT, type CalendarSystem } from '@/lib/calendar/support-ranges';
import { currentYear } from '@/lib/calendar/year-range';
import type { Holiday, HolidayProvider, HolidayStatus, HolidayType, ProviderContext, ProviderResult } from '../types';

/**
 * 우선순위 4: 검증된 오픈소스 공휴일 계산 라이브러리 — date-holidays (ISC, 데이터 CC BY-SA 4.0)
 * https://github.com/commenthol/date-holidays
 * - 규칙 문자열을 분석해 달력 종류를 분류하고, 검증 범위를 벗어난 결과는 날짜를 표시하지 않는다.
 */
const LIB_RANGES: Partial<Record<CalendarSystem, { start: number; end: number }>> = {
  'chinese-lunar': CALENDAR_SUPPORT['chinese-lunar'],
  'korean-lunar': CALENDAR_SUPPORT['korean-lunar'],
  'solar-term': CALENDAR_SUPPORT['solar-term'],
  islamic: { start: 1969, end: 2077 }, // date-holidays 내장 히즈라력 표
  hebrew: { start: 1969, end: 2100 }, // date-holidays 내장 히브리력 표
  'other-religious': CALENDAR_SUPPORT['other-religious'],
};

const HIJRI = /Muharram|Safar|Rabi|Jumada|Rajab|Shaban|Sha'ban|Ramadan|Shawwal|Dhu al/i;
const HEBREW = /Nisan|Iyyar|Sivan|Tamuz|\bAv\b|Elul|Tishrei|Cheshvan|Kislev|Tevet|Shvat|Adar/i;

export function classifyRule(rule: string): CalendarSystem {
  if (/\bkorean\b/.test(rule)) return 'korean-lunar';
  if (/\b(chinese|vietnamese)\b/.test(rule)) return /solarterm/.test(rule) ? 'solar-term' : 'chinese-lunar';
  if (/equinox|solstice|solarterm/.test(rule)) return 'solar-term';
  if (/orthodox/.test(rule)) return 'orthodox-easter';
  if (/easter/.test(rule)) return 'easter';
  if (HIJRI.test(rule)) return 'islamic';
  if (HEBREW.test(rule)) return 'hebrew';
  if (/bengali-revised|tibetan|jalaali|hindu|julian/.test(rule)) return 'other-religious';
  return 'gregorian';
}

function inLibRange(cal: CalendarSystem, year: number) {
  const r = LIB_RANGES[cal];
  return !r || (year >= r.start && year <= r.end);
}

function mapType(t: string): HolidayType {
  return (['public', 'bank', 'school', 'optional', 'observance'].includes(t) ? t : 'observance') as HolidayType;
}

const APP_TO_LIB_LANG: Record<string, string> = { ko: 'ko', en: 'en', 'zh-CN': 'zh', ja: 'jp', fr: 'fr', de: 'de', es: 'es', vi: 'vi', th: 'th', ar: 'ar' };

interface RawHoliday { date: string; name: string; type: string; rule: string; substitute?: boolean }

const memo = new Map<string, { holidays: Holiday[]; unresolved: Holiday[] }>();

function rawList(cc: string, sub: string | null | undefined, year: number, lang?: string): RawHoliday[] {
  const hd = sub ? new Holidays(cc, sub) : new Holidays(cc);
  return (hd.getHolidays(year, lang) as RawHoliday[]) ?? [];
}

const keyOf = (h: RawHoliday) => `${h.date.slice(0, 10)}|${h.rule}`;

export function libraryHolidays(cc: string, year: number, sub?: string | null, now = new Date()) {
  const mk = `${cc}:${year}:${sub ?? ''}`;
  const hit = memo.get(mk);
  if (hit) return hit;
  const hd = new Holidays(cc);
  const langs: string[] = (hd.getLanguages?.() as string[]) ?? ['en'];
  const localLang = langs[0];
  const local = rawList(cc, sub, year, localLang);
  const en = new Map(rawList(cc, sub, year, 'en').map((h) => [keyOf(h), h.name]));
  const translations: Record<string, Map<string, string>> = {};
  for (const [appLang, libLang] of Object.entries(APP_TO_LIB_LANG)) {
    if (libLang === localLang || libLang === 'en') continue;
    translations[appLang] = new Map(rawList(cc, sub, year, libLang).map((h) => [keyOf(h), h.name]));
  }
  const nationalKeys = sub ? new Set(rawList(cc, null, year, localLang).map(keyOf)) : null;
  const src = { id: 'date-holidays', providerName: 'date-holidays 라이브러리', sourceType: 'library' as const, url: 'https://github.com/commenthol/date-holidays', license: 'ISC / 데이터 CC BY-SA 4.0' };

  const holidays: Holiday[] = [];
  const unresolved: Holiday[] = [];
  const seen = new Set<string>();
  const toHoliday = (h: RawHoliday, date: string | null, status: HolidayStatus, cal: CalendarSystem): Holiday => {
    const k = keyOf(h);
    const names: Record<string, string> = {};
    for (const [appLang, m] of Object.entries(translations)) {
      const n = m.get(k);
      if (n && n !== h.name) names[appLang] = n; // 번역이 없으면 현지명으로 대체되므로 제외
    }
    const enName = en.get(k) ?? h.name;
    if (localLang === 'ko') names.ko = h.name;
    const type: HolidayType = h.substitute ? 'substitute' : mapType(h.type);
    const regional = nationalKeys ? !nationalKeys.has(k) : false;
    return {
      id: `lib-${cc}-${year}-${k}`,
      countryCode: cc,
      subdivisions: regional && sub ? [sub] : null,
      date,
      year,
      nameLocal: h.name,
      nameEn: enName,
      names,
      type,
      isNational: !regional,
      isSubstitute: !!h.substitute,
      isWorkdayOverride: false,
      isDayOff: h.type === 'public',
      status,
      calendar: cal,
      ruleId: h.rule,
      source: src,
    };
  };

  for (const h of local) {
    const cal = classifyRule(h.rule);
    const k = keyOf(h);
    if (seen.has(k)) continue;
    seen.add(k);
    if (!inLibRange(cal, year)) {
      unresolved.push(toHoliday(h, null, 'out_of_range', cal));
      continue;
    }
    const status: HolidayStatus = cal === 'gregorian' || cal === 'easter' || cal === 'orthodox-easter' ? 'expected' : 'variable';
    holidays.push(toHoliday(h, h.date.slice(0, 10), status, cal));
  }

  // 표 기반 달력(이슬람·히브리력 등)은 범위 밖이면 결과 자체가 사라지므로, 기준 연도와 비교해 누락 항목을 '계산 범위 초과'로 표시
  const refYear = Math.min(Math.max(currentYear(now), 1970), 2070);
  if (year !== refYear) {
    const names = new Set([...holidays, ...unresolved].map((h) => h.nameLocal));
    for (const h of rawList(cc, sub, refYear, localLang)) {
      const cal = classifyRule(h.rule);
      if (cal === 'gregorian' || names.has(h.name)) continue;
      if (!inLibRange(cal, year)) {
        names.add(h.name);
        unresolved.push(toHoliday(h, null, 'out_of_range', cal));
      }
    }
  }
  holidays.sort((a, b) => (a.date! < b.date! ? -1 : a.date! > b.date! ? 1 : 0));
  const result = { holidays, unresolved };
  if (memo.size > 500) memo.clear();
  memo.set(mk, result);
  return result;
}

const SUPPORTED = new Set(Object.keys(new Holidays().getCountries('en')));

export const dateHolidaysProvider: HolidayProvider = {
  id: 'date-holidays',
  name: 'date-holidays 오픈소스 라이브러리',
  priority: 4,
  sourceType: 'library',
  isEnabled: () => true,
  supports: (cc) => SUPPORTED.has(cc),
  async getHolidays(ctx: ProviderContext): Promise<ProviderResult | null> {
    try {
      const r = libraryHolidays(ctx.countryCode, ctx.year, ctx.subdivision, ctx.now);
      return { ...r, source: { id: 'date-holidays', providerName: 'date-holidays 라이브러리', sourceType: 'library', url: 'https://github.com/commenthol/date-holidays', license: 'ISC / 데이터 CC BY-SA 4.0' } };
    } catch {
      return null;
    }
  },
};
