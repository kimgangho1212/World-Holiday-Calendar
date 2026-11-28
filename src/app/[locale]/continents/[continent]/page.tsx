import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import { WorldMap } from '@/components/common/world-map';
import { CountryCard } from '@/components/holidays/country-card';
import { CONTINENTS, COUNTRIES, countryName, type ContinentId } from '@/lib/countries';
import { currentYear } from '@/lib/calendar/year-range';
import { summarize } from '@/lib/country-summary';
import { normalize } from '@/lib/search';
import { alternatesFor } from '@/lib/seo';
import { cn } from '@/lib/utils/cn';

export const dynamicParams = false;
export function generateStaticParams() {
  return CONTINENTS.map((continent) => ({ continent }));
}

export async function generateMetadata({ params }: PageProps<'/[locale]/continents/[continent]'>): Promise<Metadata> {
  const { locale, continent } = await params;
  const t = await getTranslations({ locale, namespace: 'continent' });
  if (!CONTINENTS.includes(continent as ContinentId)) return {};
  return { title: `${t(continent)} — ${t('title')}`, description: t('description'), alternates: alternatesFor(locale, `/continents/${continent}`) };
}

export default async function ContinentPage({ params, searchParams }: PageProps<'/[locale]/continents/[continent]'>) {
  const { locale, continent } = await params;
  if (!CONTINENTS.includes(continent as ContinentId)) notFound();
  setRequestLocale(locale);
  const sp = await searchParams;
  const sort = (typeof sp.sort === 'string' ? sp.sort : 'name') as 'name' | 'alpha' | 'holidays';
  const q = typeof sp.q === 'string' ? sp.q : '';
  const t = await getTranslations();
  const year = currentYear();
  const labels = Object.fromEntries(CONTINENTS.map((c) => [c, t(`continent.${c}`)]));
  let list = COUNTRIES.filter((c) => c.continent === continent);
  if (q) {
    const nq = normalize(q);
    list = list.filter((c) => c.aliases.some((a) => normalize(a).includes(nq)));
  }
  const withSummary = await Promise.all(list.map(async (c) => ({ c, s: await summarize(c, year, locale) })));
  const collator = new Intl.Collator(locale);
  withSummary.sort((a, b) =>
    sort === 'alpha' ? a.c.names.en.localeCompare(b.c.names.en, 'en') : sort === 'holidays' ? (b.s.count ?? -1) - (a.s.count ?? -1) : collator.compare(countryName(a.c, locale), countryName(b.c, locale)),
  );
  const supported = list.filter((c) => c.holidayData !== 'none').length;
  const todayCount = withSummary.filter((x) => x.s.today).length;
  const sortLink = (s: string, label: string) => (
    <Link href={`/continents/${continent}?sort=${s}${q ? `&q=${encodeURIComponent(q)}` : ''}`} className={cn('rounded-md px-2 py-1 text-sm', sort === s ? 'bg-primary text-primary-foreground' : 'border border-border bg-card hover:bg-muted')}>{label}</Link>
  );
  return (
    <div className="space-y-5">
      <nav className="text-xs text-muted-foreground"><Link href="/continents" className="hover:underline">{t('continent.title')}</Link> / {labels[continent]}</nav>
      <header className="flex flex-col gap-1">
        <h1 className="text-2xl font-bold">{labels[continent]} — {t('continent.title')}</h1>
        <p className="text-sm text-muted-foreground">
          {t('continent.countries', { count: list.length })} · {t('continent.supported', { count: supported })} · {t('continent.todayHoliday')}: {todayCount}
        </p>
      </header>
      <div className="hidden max-w-3xl rounded-xl border border-border bg-card p-2 sm:block">
        <WorldMap active={continent} labels={labels} ariaLabel={t('continent.mapLabel')} />
      </div>
      <div className="flex flex-wrap gap-1 sm:hidden">
        {CONTINENTS.map((c) => <Link key={c} href={`/continents/${c}`} className={cn('rounded-full border px-3 py-1 text-sm', c === continent ? 'border-primary bg-primary text-primary-foreground' : 'border-border bg-card')}>{labels[c]}</Link>)}
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <form method="get" className="flex gap-1">
          <input type="hidden" name="sort" value={sort} />
          <label className="sr-only" htmlFor="cq">{t('continent.filter')}</label>
          <input id="cq" name="q" defaultValue={q} placeholder={t('continent.filter')} className="h-8 w-48 rounded-md border border-border bg-card px-2 text-sm" />
          <button className="h-8 rounded-md border border-border bg-card px-2 text-sm">{t('search.button')}</button>
        </form>
        {sortLink('name', t('continent.sortName'))}
        {sortLink('alpha', t('continent.sortAlpha'))}
        {sortLink('holidays', t('continent.sortHolidays'))}
      </div>
      <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {withSummary.map(({ c, s }) => (
          <li key={c.code}>
            <CountryCard
              code={c.code} name={countryName(c, locale)} nameEn={c.names.en} continentLabel={c.subregion ?? labels[continent]} year={year}
              holidayCount={s.count} todayHoliday={s.today} supported={c.holidayData !== 'none'}
              coverageLabel={c.holidayData === 'rules' ? t('country.coverageRules') : c.holidayData === 'library' ? t('country.coverageLibrary') : t('country.coverageNone')}
              todayLabel={`${t('continent.todayHoliday')}: ${s.today ?? ''}`}
              countLabel={s.count !== null ? t('continent.holidayCount', { count: s.count }) : null}
            />
          </li>
        ))}
      </ul>
      <p className="text-xs text-muted-foreground">{t('continent.criteria')}</p>
    </div>
  );
}
