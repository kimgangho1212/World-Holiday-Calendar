import 'server-only';
import { COUNTRIES } from '@/lib/countries';
import { normalize, type SearchEntry } from '@/lib/search';

let cached: SearchEntry[] | null = null;
export function buildSearchIndex(): SearchEntry[] {
  if (cached) return cached;
  cached = COUNTRIES.map((c) => ({
    code: c.code,
    alpha3: c.alpha3,
    name: c.names,
    continent: c.continent,
    supported: c.holidayData !== 'none',
    terms: [...new Set(c.aliases.map(normalize).filter(Boolean))],
  }));
  return cached;
}
