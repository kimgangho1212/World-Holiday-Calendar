import Link from 'next/link';
import { ChevronRight } from 'lucide-react';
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
    <div className="space-y-12">
      <JsonLd data={websiteJsonLd(locale, t('site.name'), t('site.description'))} />
      <section className="relative isolate overflow-hidden rounded-3xl bg-[linear-gradient(135deg,var(--brand-from),var(--brand-via)_55%,var(--brand-to))] px-5 py-10 text-white shadow-lift sm:px-10 sm:py-16">
        <HeroBackdrop />
        <p className="inline-flex items-center gap-2 rounded-full bg-white/12 px-3 py-1 text-xs font-medium ring-1 ring-white/20 backdrop-blur-sm sm:text-sm">
          <span className="size-1.5 rounded-full bg-[#fca5a5]" aria-hidden />
          {t('site.nameEn')} · {t('site.sloganEn')}
        </p>
        <h1 className="mt-4 max-w-3xl text-[1.75rem] font-extrabold leading-[1.2] tracking-tight sm:text-5xl">{t('home.heroTitle')}</h1>
        <p className="mt-4 max-w-2xl text-sm leading-relaxed text-white/85 sm:text-lg">{t('home.heroSubtitle')}</p>
        <div className="mt-7 max-w-2xl text-foreground">
          <CountrySearch size="lg" />
        </div>
        <p className="mt-3 text-xs text-white/75">{t('search.hint')}</p>
      </section>

      <nav aria-label={t('home.quickLinks')} className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-5">
        {navItems(year).filter((n) => n.key !== 'home').slice(0, 10).map(({ key, href, icon: Icon }, i) => (
          <ILink key={key} href={href} className="interactive-card group flex min-h-14 items-center gap-3 rounded-2xl border border-border bg-card p-3 text-sm font-semibold shadow-soft">
            <span className={`flex size-9 shrink-0 items-center justify-center rounded-xl ${CHIP[i % CHIP.length]}`}>
              <Icon className="size-[18px]" aria-hidden />
            </span>
            <span className="min-w-0 leading-snug">{t(`nav.${key}`)}</span>
          </ILink>
        ))}
      </nav>

      <section aria-labelledby="kr-heading" className="space-y-4">
        <div className="flex items-center justify-between gap-2">
          <h2 id="kr-heading" className="flex items-center gap-2.5 text-xl font-extrabold tracking-tight sm:text-2xl">
            <span className="fi fi-kr rounded-[3px] shadow-soft ring-1 ring-black/5" aria-hidden /> {t('home.koreaSection', { year })}
          </h2>
          <ILink href={`/holidays/kr/${year}`} className="inline-flex shrink-0 items-center gap-0.5 rounded-lg px-2 py-1.5 text-sm font-medium text-primary hover:bg-primary/10">
            {t('home.viewAll')} <ChevronRight className="size-4 rtl:rotate-180" aria-hidden />
          </ILink>
        </div>
        <CountryYearView country={kr} year={year} title={t('home.koreaSection', { year })} />
      </section>

      <TodayPreview />
      <Link href="#main" className="sr-only">top</Link>
    </div>
  );
}

const CHIP = [
  'bg-holiday-bg text-holiday',
  'bg-primary/10 text-primary',
  'bg-observance-bg text-observance',
  'bg-temporary-bg text-temporary',
  'bg-substitute-bg text-substitute',
];

/** 히어로 장식: 은은한 빛 번짐 + 지구 경위선 */
function HeroBackdrop() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
      <div className="absolute -top-24 -end-16 size-80 rounded-full bg-sky-300/30 blur-3xl" />
      <div className="absolute -bottom-32 start-1/3 size-96 rounded-full bg-indigo-400/25 blur-3xl" />
      <svg viewBox="0 0 200 200" className="absolute -end-20 top-1/2 hidden size-[440px] -translate-y-1/2 text-white/15 md:block" fill="none" stroke="currentColor" strokeWidth="0.8">
        <circle cx="100" cy="100" r="90" />
        <ellipse cx="100" cy="100" rx="30" ry="90" />
        <ellipse cx="100" cy="100" rx="60" ry="90" />
        <path d="M10 100h180M22 55h156M22 145h156M100 10v180" />
        <circle cx="146" cy="62" r="5" fill="#fca5a5" stroke="none" opacity=".9" />
        <circle cx="70" cy="124" r="3.5" fill="#fde68a" stroke="none" opacity=".9" />
        <circle cx="120" cy="150" r="3" fill="#a7f3d0" stroke="none" opacity=".9" />
      </svg>
    </div>
  );
}
