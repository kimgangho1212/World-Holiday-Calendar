import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import { Flag } from '@/components/common/flag';
import { CountryYearView } from '@/components/holidays/country-year-view';
import { AdUnit } from '@/components/ads/ad-unit';
import { JsonLd, breadcrumbJsonLd, holidayListJsonLd } from '@/components/common/json-ld';
import { COUNTRIES, countryName, getCountry, type Country } from '@/lib/countries';
import { currentYear, isYearInRange } from '@/lib/calendar/year-range';
import { getHolidayYear } from '@/lib/holidays/service';
import { holidayName } from '@/lib/format';
import { alternatesFor } from '@/lib/seo';
import { INDEX_YEARS_AHEAD, INDEX_YEARS_BEHIND } from '@/lib/site';
import { CountryTravel } from '@/components/travel/travel';

// 1,000년 × 전체 국가 페이지를 빌드 시점에 만들지 않는다 → 요청 시 생성 후 ISR 캐시
export const revalidate = 21600;
export const dynamicParams = true;
export function generateStaticParams() {
  return [];
}

type Params = { locale: string; country: string; year: string; region?: string[] };

function resolve(p: Params): { country: Country; year: number; region: string | null } | null {
  const country = getCountry(p.country);
  const year = Number(p.year);
  if (!country || p.country !== p.country.toLowerCase() || !/^\d{4}$/.test(p.year) || !isYearInRange(year)) return null;
  const regionCode = p.region?.[0]?.toUpperCase() ?? null;
  if (p.region && p.region.length > 1) return null;
  if (regionCode && !country.subdivisions.some((s) => s.code === regionCode)) return null;
  return { country, year, region: regionCode };
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const p = await params;
  const r = resolve(p);
  if (!r) return {};
  const t = await getTranslations({ locale: p.locale, namespace: 'country' });
  const name = countryName(r.country, p.locale);
  const path = `/holidays/${p.country}/${r.year}${r.region ? `/${r.region.toLowerCase()}` : ''}`;
  const cy = currentYear();
  const result = await getHolidayYear(r.country.code, r.year, r.region);
  // 데이터가 없거나 먼 미래 예상 정보만 있는 페이지는 검색엔진 색인 제외
  const indexable = result.coverage !== 'none' && r.year >= cy - INDEX_YEARS_BEHIND && r.year <= cy + INDEX_YEARS_AHEAD && !r.region;
  const title = t('title', { year: r.year, country: name });
  return {
    title,
    description: t('metaDescription', { year: r.year, country: name }),
    alternates: alternatesFor(p.locale, path),
    robots: indexable ? { index: true, follow: true } : { index: false, follow: true },
    openGraph: { title, description: t('metaDescription', { year: r.year, country: name }), type: 'website' },
  };
}

export default async function CountryYearPage({ params }: { params: Promise<Params> }) {
  const p = await params;
  setRequestLocale(p.locale);
  const r = resolve(p);
  if (!r) notFound();
  const { country, year, region } = r;
  const t = await getTranslations();
  const locale = p.locale;
  const name = countryName(country, locale);
  const title = t('country.title', { year, country: name });
  const result = await getHolidayYear(country.code, year, region);
  const related = COUNTRIES.filter((c) => c.continent === country.continent && c.code !== country.code && c.holidayData !== 'none').slice(0, 12);
  const cy = currentYear();
  const coverageLabel = country.holidayData === 'rules' ? t('country.coverageRules') : country.holidayData === 'library' ? t('country.coverageLibrary') : t('country.coverageNone');
  const wdNames = (d: number) => new Intl.DateTimeFormat(locale, { weekday: 'short', timeZone: 'UTC' }).format(new Date(Date.UTC(2001, 0, 7 + d)));

  const categories: { key: string; items: typeof result.holidays }[] = [
    { key: 'country.national', items: result.holidays.filter((h) => h.isDayOff && h.isNational) },
    { key: 'country.regional', items: result.holidays.filter((h) => !h.isNational) },
    { key: 'type.substitute', items: result.holidays.filter((h) => h.isSubstitute) },
    { key: 'country.religious', items: result.holidays.filter((h) => ['easter', 'orthodox-easter', 'islamic', 'hebrew', 'other-religious'].includes(h.calendar) || /christmas|buddha|eid|diwali|easter|good friday|ascension|pentecost|assumption|all saints|vesak|ramadan/i.test(h.nameEn)) },
    { key: 'country.bank', items: result.holidays.filter((h) => h.type === 'bank') },
    { key: 'country.school', items: result.holidays.filter((h) => h.type === 'school') },
    { key: 'country.observances', items: result.holidays.filter((h) => h.type === 'observance' || h.type === 'optional') },
    ...(result.holidays.some((h) => h.isWorkdayOverride) ? [{ key: 'country.workdays', items: result.holidays.filter((h) => h.isWorkdayOverride) }] : []),
  ];

  return (
    <article className="space-y-8">
      <JsonLd data={breadcrumbJsonLd(locale, [{ name: t('nav.home'), path: '/' }, { name: t('nav.world'), path: '/holidays' }, { name, path: `/holidays/${p.country}/${year}` }])} />
      <JsonLd data={holidayListJsonLd({ locale, path: `/holidays/${p.country}/${year}`, name: title, description: t('country.metaDescription', { year, country: name }), items: result.holidays.filter((h) => h.isDayOff).map((h) => ({ name: holidayName(h, locale), date: h.date! })) })} />
      <nav className="text-xs text-muted-foreground" aria-label="breadcrumb">
        <Link href="/" className="hover:underline">{t('nav.home')}</Link> / <Link href="/holidays" className="hover:underline">{t('nav.world')}</Link> / <Link href={`/continents/${country.continent}`} className="hover:underline">{t(`continent.${country.continent}`)}</Link> / <span>{name}</span>
      </nav>
      <header className="flex flex-col gap-4 sm:flex-row sm:items-start">
        <Flag code={country.code} className="!w-20 text-6xl" title={name} />
        <div className="min-w-0 flex-1">
          <h1 className="text-2xl font-bold sm:text-3xl">{title}</h1>
          <dl className="mt-3 grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 text-sm sm:grid-cols-[auto_1fr_auto_1fr]">
            <dt className="text-muted-foreground">{t('country.nameEn')}</dt><dd>{country.names.en} <span className="text-muted-foreground">({country.officialNameEn})</span></dd>
            <dt className="text-muted-foreground">{t('country.nameLocal')}</dt><dd>{country.nativeName}</dd>
            <dt className="text-muted-foreground">{t('country.continent')}</dt><dd>{t(`continent.${country.continent}`)}{country.subregion ? ` · ${country.subregion}` : ''}</dd>
            <dt className="text-muted-foreground">{t('country.capital')}</dt><dd>{country.capital.join(', ') || '-'}</dd>
            <dt className="text-muted-foreground">{t('country.timezones')}</dt><dd className="break-words">{country.timezones.length > 4 ? `${country.timezones.slice(0, 4).join(', ')} … (+${country.timezones.length - 4})` : country.timezones.join(', ') || '-'}</dd>
            <dt className="text-muted-foreground">{t('country.weekend')}</dt><dd>{country.weekend.map(wdNames).join(', ')} <span className="text-xs text-muted-foreground">(CLDR)</span></dd>
            <dt className="text-muted-foreground">{t('country.coverage')}</dt><dd>{coverageLabel}</dd>
            <dt className="text-muted-foreground">ISO</dt><dd className="font-mono">{country.code} / {country.alpha3}</dd>
          </dl>
        </div>
      </header>

      <CountryYearView country={country} year={year} region={region} title={title} />

      <CountryTravel code={country.code} locale={locale} />

      <AdUnit placement="country" />

      {result.coverage !== 'none' && (
        <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {categories.map((c) => (
            <div key={c.key} className="rounded-xl border border-border bg-card p-3">
              <h2 className="text-sm font-semibold">{t(c.key)} <span className="text-muted-foreground">({new Set(c.items.map((i) => i.date)).size})</span></h2>
              {c.items.length === 0 ? (
                <p className="mt-1 text-xs text-muted-foreground">{t('country.noneInCategory')}</p>
              ) : (
                <ul className="mt-1 space-y-0.5 text-xs">
                  {c.items.slice(0, 8).map((h) => (
                    <li key={h.id} className="flex gap-2"><span className="w-12 shrink-0 tabular-nums text-muted-foreground">{h.date!.slice(5)}</span><span className="truncate">{holidayName(h, locale)}</span></li>
                  ))}
                  {c.items.length > 8 && <li className="text-muted-foreground">+{c.items.length - 8}</li>}
                </ul>
              )}
            </div>
          ))}
        </section>
      )}

      <nav className="flex flex-wrap gap-3 text-sm" aria-label="years">
        {year > cy && <Link className="text-primary hover:underline" href={`/holidays/${p.country}/${year - 1}`}>← {t('country.prevYear', { year: year - 1 })}</Link>}
        {[cy, cy + 1, cy + 2].filter((y) => y !== year).map((y) => (
          <Link key={y} className="text-primary hover:underline" href={`/holidays/${p.country}/${y}`}>{t('country.nextYear', { year: y })}</Link>
        ))}
        <Link className="text-primary hover:underline" href={`/holidays/${p.country}/${year + 1}`}>{t('country.nextYear', { year: year + 1 })} →</Link>
      </nav>

      {related.length > 0 && (
        <section>
          <h2 className="mb-2 text-sm font-semibold">{t('country.relatedCountries')}</h2>
          <div className="flex flex-wrap gap-2">
            {related.map((c) => (
              <Link key={c.code} href={`/holidays/${c.code.toLowerCase()}/${year}`} className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-3 py-1 text-sm hover:border-primary">
                <Flag code={c.code} /> {countryName(c, locale)}
              </Link>
            ))}
          </div>
        </section>
      )}
    </article>
  );
}
