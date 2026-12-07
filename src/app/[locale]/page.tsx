import Link from 'next/link';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { ArrowUpRight } from 'lucide-react';
import { Link as ILink } from '@/i18n/navigation';
import { CountryYearView } from '@/components/holidays/country-year-view';
import { TodayPreview } from '@/components/tools/today-preview';
import { HomeHero } from '@/components/home/home-hero';
import { getCountry } from '@/lib/countries';
import { currentYear } from '@/lib/calendar/year-range';
import { holidaysAroundTheWorld } from '@/lib/tools/today';
import { navItems } from '@/components/layout/nav-items';
import { JsonLd, websiteJsonLd } from '@/components/common/json-ld';
import { AdUnit } from '@/components/ads/ad-unit';

export const revalidate = 3600;

/** 바로가기 아이콘 색 (아이콘 배경 틴트) */
const TINT = [
  'bg-blue-500/10 text-blue-600 dark:text-blue-300',
  'bg-teal-500/10 text-teal-700 dark:text-teal-300',
  'bg-violet-500/10 text-violet-600 dark:text-violet-300',
  'bg-amber-500/10 text-amber-700 dark:text-amber-300',
  'bg-rose-500/10 text-rose-600 dark:text-rose-300',
  'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300',
];

export default async function HomePage({ params }: PageProps<'/[locale]'>) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations();
  const kr = getCountry('KR')!;
  const year = currentYear();
  const { rows } = await holidaysAroundTheWorld('today');
  return (
    <div className="space-y-12">
      <JsonLd data={websiteJsonLd(locale, t('site.name'), t('site.description'))} />
      <HomeHero todayCodes={rows.map((r) => r.code)} />

      <nav aria-label={t('home.quickLinks')} className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {navItems(year).filter((n) => n.key !== 'home').slice(0, 10).map(({ key, href, icon: Icon }, i) => (
          <ILink
            key={key}
            href={href}
            className="group flex min-h-14 items-center gap-3 rounded-2xl border border-border bg-card p-3 text-sm font-medium shadow-soft transition duration-200 hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-lift motion-reduce:hover:translate-y-0"
          >
            <span className={`inline-flex size-9 shrink-0 items-center justify-center rounded-xl ${TINT[i % TINT.length]}`}>
              <Icon className="size-[18px]" aria-hidden />
            </span>
            <span className="min-w-0 flex-1 truncate">{t(`nav.${key}`)}</span>
            <ArrowUpRight className="size-4 shrink-0 text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100 rtl:-scale-x-100" aria-hidden />
          </ILink>
        ))}
      </nav>

      <section aria-labelledby="kr-heading" className="space-y-5 rounded-3xl border border-border bg-card/60 p-4 shadow-soft sm:p-6">
        <div className="flex items-center justify-between gap-2">
          <h2 id="kr-heading" className="flex items-center gap-3 text-xl font-bold tracking-tight sm:text-2xl">
            <span className="fi fi-kr rounded-[3px] text-2xl shadow-[0_0_0_1px_rgba(0,0,0,0.08)]" aria-hidden /> {t('home.koreaSection', { year })}
          </h2>
          <ILink href={`/holidays/kr/${year}`} className="inline-flex shrink-0 items-center gap-1 rounded-full px-3 py-1.5 text-sm font-medium text-primary hover:bg-primary/10">
            {t('home.viewAll')} <ArrowUpRight className="size-4 rtl:-scale-x-100" aria-hidden />
          </ILink>
        </div>
        <CountryYearView country={kr} year={year} title={t('home.koreaSection', { year })} />
      </section>

      <AdUnit placement="content" />

      <TodayPreview rows={rows} />
      <Link href="#main" className="sr-only">top</Link>
    </div>
  );
}
