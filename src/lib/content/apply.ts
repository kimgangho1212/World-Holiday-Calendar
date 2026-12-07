import type { Holiday } from '@/lib/holidays/types';
import type { TravelSpot } from '@/data/travel';
import type { AdPlacement, AdUnitConfig, SiteContent } from './types';

/**
 * 저장된 관리자 수정 내용을 기본 데이터 위에 적용하는 순수 함수들 (단위 테스트 대상).
 */

const DAY_OFF = new Set(['public', 'substitute', 'temporary', 'bridge']);

export function applyHolidayEdits(list: Holiday[], content: Pick<SiteContent, 'holidays'>, countryCode: string, year: number): Holiday[] {
  const cc = countryCode.toUpperCase();
  const prefix = `${year}-`;
  const overrides = content.holidays.overrides.filter((o) => o.country === cc && o.date.startsWith(prefix));
  const added = content.holidays.added.filter((a) => a.country === cc && a.date.startsWith(prefix));
  if (overrides.length === 0 && added.length === 0) return list;

  const out: Holiday[] = [];
  for (const h of list) {
    const o = overrides.find((x) => x.date === h.date && x.match === h.nameLocal);
    if (!o) {
      out.push(h);
      continue;
    }
    if (o.hidden) continue;
    out.push({
      ...h,
      nameLocal: o.nameLocal || h.nameLocal,
      nameEn: o.nameEn || h.nameEn,
      names: { ...(h.names ?? {}), ...(o.nameKo ? { ko: o.nameKo } : {}), ...(o.nameEn ? { en: o.nameEn } : {}) },
      note: o.note !== undefined && o.note !== '' ? o.note : h.note,
    });
  }
  for (const a of added) {
    out.push({
      id: `admin-${a.id}`,
      countryCode: cc,
      subdivisions: null,
      date: a.date,
      year,
      nameLocal: a.nameLocal,
      nameEn: a.nameEn || a.nameLocal,
      names: { ...(a.nameKo ? { ko: a.nameKo } : {}), ...(a.nameEn ? { en: a.nameEn } : {}) },
      type: a.type,
      isNational: true,
      isSubstitute: a.type === 'substitute',
      isWorkdayOverride: a.type === 'workday',
      isDayOff: DAY_OFF.has(a.type),
      status: 'official',
      calendar: 'gregorian',
      source: { id: 'admin', providerName: '관리자 등록', sourceType: 'manual' },
      note: a.note || undefined,
    });
  }
  return out.sort((x, y) => (x.date! < y.date! ? -1 : x.date! > y.date! ? 1 : x.type === 'workday' ? 1 : -1));
}

export function applyTravelEdits(base: TravelSpot[], content: Pick<SiteContent, 'travel'>): TravelSpot[] {
  const { edited, hidden, added } = content.travel;
  if (Object.keys(edited).length === 0 && hidden.length === 0 && added.length === 0) return base;
  const hide = new Set(hidden);
  const fromBase = base.filter((s) => !hide.has(s.id)).map((s) => (edited[s.id] ? { ...edited[s.id], id: s.id } : s));
  const baseIds = new Set(base.map((s) => s.id));
  return [...fromBase, ...added.filter((a) => !hide.has(a.id) && !baseIds.has(a.id))];
}

/** 'home.title' 같은 점 경로로 메시지 값을 바꾼다 (원본은 건드리지 않음) */
export function applyMessageOverrides<T extends Record<string, unknown>>(messages: T, overrides: Record<string, string> | undefined): T {
  if (!overrides || Object.keys(overrides).length === 0) return messages;
  const out = structuredClone(messages) as Record<string, unknown>;
  for (const [key, value] of Object.entries(overrides)) {
    const parts = key.split('.');
    let node: Record<string, unknown> = out;
    let ok = true;
    for (const p of parts.slice(0, -1)) {
      const next = node[p];
      if (!next || typeof next !== 'object' || Array.isArray(next)) {
        ok = false;
        break;
      }
      node = next as Record<string, unknown>;
    }
    const last = parts[parts.length - 1];
    if (ok && typeof node[last] === 'string') node[last] = value;
  }
  return out as T;
}

/** 중첩 메시지를 { '점.경로': 문자열 } 로 펼친다 (배열은 건너뜀) */
export function flattenMessages(obj: Record<string, unknown>, prefix = ''): Record<string, string> {
  const out: Record<string, string> = {};
  for (const [k, v] of Object.entries(obj)) {
    const key = prefix ? `${prefix}.${k}` : k;
    if (typeof v === 'string') out[key] = v;
    else if (v && typeof v === 'object' && !Array.isArray(v)) Object.assign(out, flattenMessages(v as Record<string, unknown>, key));
  }
  return out;
}

/** 지금 보여줄 광고 (전체 스위치 · 개별 켜짐 · 기간 확인). 없으면 null */
export function pickAd(content: Pick<SiteContent, 'ads'>, placement: AdPlacement, today: string): AdUnitConfig | null {
  if (!content.ads.enabled) return null;
  return (
    content.ads.units.find((u) => {
      if (!u.enabled || u.placement !== placement) return false;
      if (u.startDate && today < u.startDate) return false;
      if (u.endDate && today > u.endDate) return false;
      if (u.kind === 'image') return !!u.imageUrl;
      if (u.kind === 'html') return !!u.html?.trim();
      return !!u.adsenseSlot && !!content.ads.adsenseClientId;
    }) ?? null
  );
}

/** 오늘 날짜(서울 기준) YYYY-MM-DD */
export function seoulToday(now = new Date()): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Seoul', year: 'numeric', month: '2-digit', day: '2-digit' }).format(now);
}
