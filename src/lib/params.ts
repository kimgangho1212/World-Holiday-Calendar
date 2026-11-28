import { isISODate, type ISODate, type Weekday } from '@/lib/calendar/gregorian';
import { clampYear, currentYear } from '@/lib/calendar/year-range';
import { getCountry } from '@/lib/countries';

type SP = Record<string, string | string[] | undefined>;

export const one = (sp: SP, k: string): string | undefined => {
  const v = sp[k];
  return Array.isArray(v) ? v[0] : v;
};
export const many = (sp: SP, k: string): string[] => {
  const v = sp[k];
  return (Array.isArray(v) ? v : v ? [v] : []).flatMap((x) => x.split(',')).filter(Boolean);
};
export function yearParam(sp: SP, k = 'y'): number {
  const v = Number(one(sp, k));
  return Number.isInteger(v) && v > 0 ? clampYear(v) : currentYear();
}
export function countryParam(sp: SP, k: string, fallback?: string) {
  return getCountry(one(sp, k) ?? fallback ?? '') ?? (fallback ? getCountry(fallback) : undefined);
}
export function intParam(sp: SP, k: string, def: number, min: number, max: number): number {
  const v = Number(one(sp, k));
  return Number.isInteger(v) ? Math.min(max, Math.max(min, v)) : def;
}
export function dateParam(sp: SP, k: string, def: ISODate): ISODate {
  const v = one(sp, k);
  return isISODate(v) ? v : def;
}
export function weekdaysParam(sp: SP, k: string): Weekday[] | undefined {
  const list = many(sp, k).map(Number).filter((n) => Number.isInteger(n) && n >= 0 && n <= 6) as Weekday[];
  return list.length ? [...new Set(list)].sort() : undefined;
}
export function boolParam(sp: SP, k: string, def: boolean, submitted: boolean): boolean {
  if (!submitted) return def;
  return one(sp, k) === '1';
}
