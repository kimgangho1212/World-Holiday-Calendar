import Link from 'next/link';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { Link as ILink } from '@/i18n/navigation';
import { CountrySearch } from '@/components/search/country-search';
import { CountryYearView } from '@/components/holidays/country-year-view';
import { TodayPreview } from '@/components/tools/today-preview';
import { getCountry } from '@/lib/countries';
import { currentYear } from '@/lib/calendar/year-range';
import { navItems } from '@/components/layout/nav-items';
import { JsonLd, websiteJsonLd } from '@/components/common/json-ld';

export const revalidate = 3600;

export default async function HomePage({ params }: PageProps<'/[locale]'>) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations();
  const kr = getCountry('KR')!;
  const year = currentYear();
  return (
    <div className="space-y-10">
      <JsonLd data={websiteJsonLd(locale, t('site.name'), t('site.description'))} />
      <section className="rounded-2xl bg-gradient-to-br from-primary to-[#1e3a8a] px-4 py-10 text-white sm:px-10 sm:py-14">
        <p className="text-sm font-medium opacity-80">{t('site.nameEn')} · {t('site.sloganEn')}</p>
        <h1 className="mt-2 text-2xl font-bold leading-tight sm:text-4xl">{t('home.heroTitle')}</h1>
        <p className="mt-3 max-w-2xl text-sm opacity-90 sm:text-base">{t('home.heroSubtitle')}</p>
        <div className="mt-6 max-w-2xl text-foreground">
          <CountrySearch size="lg" />
        </div>
        <p className="mt-3 text-xs opacity-80">{t('search.hint')}</p>
      </section>

      <nav aria-label={t('home.quickLinks')} className="grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-6">
        {navItems(year).filter((n) => n.key !== 'home').slice(0, 10).map(({ key, href, icon: Icon }) => (
          <ILink key={key} href={href} className="flex items-center gap-2 rounded-xl border border-border bg-card p-3 text-sm font-medium hover:border-primary">
            <Icon className="size-4 text-primary" /> {t(`nav.${key}`)}
          </ILink>
        ))}
      </nav>

      <section aria-labelledby="kr-heading" className="space-y-4">
        <div className="flex items-center justify-between gap-2">
          <h2 id="kr-heading" className="flex items-center gap-2 text-xl font-bold sm:text-2xl">
            <span className="fi fi-kr rounded-sm" aria-hidden /> {t('home.koreaSection', { year })}
          </h2>
          <ILink href={`/holidays/kr/${year}`} className="text-sm text-primary hover:underline">{t('home.viewAll')}</ILink>
        </div>
        <CountryYearView country={kr} year={year} title={t('home.koreaSection', { year })} />
      </section>

      <TodayPreview />
      <Link href="#main" className="sr-only">top</Link>
    </div>
  );
}
