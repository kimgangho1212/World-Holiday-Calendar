import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import { WorldMap } from '@/components/common/world-map';
import { CONTINENTS, COUNTRIES } from '@/lib/countries';
import { alternatesFor } from '@/lib/seo';

export const revalidate = 86400;

export async function generateMetadata({ params }: PageProps<'/[locale]/continents'>): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'continent' });
  return { title: t('title'), description: t('description'), alternates: alternatesFor(locale, '/continents') };
}

export default async function ContinentsPage({ params }: PageProps<'/[locale]/continents'>) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('continent');
  const labels = Object.fromEntries(CONTINENTS.map((c) => [c, t(c)]));
  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-bold">{t('title')}</h1>
        <p className="mt-1 text-sm text-muted-foreground">{t('description')}</p>
      </header>
      <div className="hidden rounded-xl border border-border bg-card p-3 sm:block">
        <WorldMap labels={labels} ariaLabel={t('mapLabel')} />
      </div>
      <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
        {CONTINENTS.map((c) => {
          const list = COUNTRIES.filter((x) => x.continent === c);
          return (
            <li key={c}>
              <Link href={`/continents/${c}`} className="block rounded-xl border border-border bg-card p-4 hover:border-primary">
                <span className="text-lg font-semibold">{t(c)}</span>
                <span className="mt-1 block text-sm text-muted-foreground">{t('countries', { count: list.length })}</span>
                <span className="block text-xs text-muted-foreground">{t('supported', { count: list.filter((x) => x.holidayData !== 'none').length })}</span>
              </Link>
            </li>
          );
        })}
      </ul>
      <p className="text-xs text-muted-foreground">{t('criteria')}</p>
    </div>
  );
}
