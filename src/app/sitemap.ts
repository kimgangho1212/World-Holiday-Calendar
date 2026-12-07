import type { MetadataRoute } from 'next';
import { COUNTRIES, CONTINENTS } from '@/lib/countries';
import { currentYear } from '@/lib/calendar/year-range';
import { INDEX_YEARS_AHEAD, INDEX_YEARS_BEHIND, SITE_URL } from '@/lib/site';
import { LOCALES } from '@/i18n/locales';
import { localizedPath } from '@/lib/seo';

export const revalidate = 86400;

/**
 * 사이트맵 — 색인 대상 연도(올해 -1 ~ +3)만 포함한다.
 * 먼 미래(최대 1,000년) 예상 페이지는 noindex 이며 사이트맵에서도 제외 → 불필요한 대량 색인 방지.
 * 각 URL 은 hreflang 대체 언어 링크를 함께 제공한다.
 */
function entry(path: string, opts: Partial<MetadataRoute.Sitemap[number]> = {}): MetadataRoute.Sitemap[number] {
  const languages: Record<string, string> = {};
  for (const l of LOCALES) languages[l] = `${SITE_URL}${localizedPath(l, path)}`;
  return { url: `${SITE_URL}${localizedPath('ko', path)}`, alternates: { languages }, ...opts };
}

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  const cy = currentYear(now);
  const out: MetadataRoute.Sitemap = [
    entry('/', { changeFrequency: 'daily', priority: 1 }),
    ...['/holidays', '/continents', '/compare', '/golden-week', '/business-days', '/today', '/calendar', '/about', '/privacy', '/contact'].map((p) => entry(p, { changeFrequency: 'weekly', priority: 0.6 })),
    ...CONTINENTS.filter((c) => c !== 'antarctica').map((c) => entry(`/continents/${c}`, { changeFrequency: 'monthly', priority: 0.5 })),
  ];
  for (const c of COUNTRIES) {
    if (c.holidayData === 'none') continue;
    for (let y = cy - INDEX_YEARS_BEHIND; y <= cy + INDEX_YEARS_AHEAD; y++) {
      out.push(entry(`/holidays/${c.code.toLowerCase()}/${y}`, { changeFrequency: y <= cy + 1 ? 'weekly' : 'monthly', priority: y === cy ? 0.8 : 0.5 }));
    }
  }
  return out;
}
