import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import { CountrySearch } from '@/components/search/country-search';
import { Flag } from '@/components/common/flag';
import { CONTINENTS, COUNTRIES, countryName } from '@/lib/countries';
import { currentYear } from '@/lib/calendar/year-range';
import { alternatesFor } from '@/lib/seo';

export const revalidate = 86400;

export async function generateMetadata({ params }: PageProps<'/[locale]/holidays'>): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'world' });
  return { title: t('title'), description: t('description', { count: COUNTRIES.length }), alternates: alternatesFor(locale, '/holidays') };
}

export default async function WorldPage({ params }: PageProps<'/[locale]/holidays'>) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations();
  const year = currentYear();
  const collator = new Intl.Collator(locale);
  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-bold">{t('world.title')}</h1>
        <p className="mt-1 text-sm text-muted-foreground">{t('world.description', { count: COUNTRIES.length })}</p>
      </header>
      <div className="max-w-2xl"><CountrySearch /></div>
      <p className="text-xs text-muted-foreground">{t('world.supportNote')}</p>
      {CONTINENTS.map((cont) => {
        const list = COUNTRIES.filter((c) => c.continent === cont).sort((a, b) => collator.compare(countryName(a, locale), countryName(b, locale)));
        return (
          <section key={cont} aria-labelledby={`h-${cont}`}>
            <h2 id={`h-${cont}`} className="mb-2 flex items-baseline gap-2 text-lg font-semibold">
              <Link href={`/continents/${cont}`} className="hover:underline">{t(`continent.${cont}`)}</Link>
              <span className="text-sm font-normal text-muted-foreground">{t('continent.countries', { count: list.length })}</span>
            </h2>
            <ul className="grid grid-cols-2 gap-x-4 gap-y-1 text-sm sm:grid-cols-3 lg:grid-cols-5">
              {list.map((c) => (
                <li key={c.code}>
                  <Link href={`/holidays/${c.code.toLowerCase()}/${year}`} className={`inline-flex items-center gap-2 hover:underline ${c.holidayData === 'none' ? 'text-muted-foreground' : ''}`}>
                    <Flag code={c.code} /> {countryName(c, locale)}
                    {c.holidayData === 'none' && <span className="text-[10px]">({t('status.no_data')})</span>}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        );
      })}
    </div>
  );
}
