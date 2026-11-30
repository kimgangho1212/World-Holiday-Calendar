import Link from 'next/link';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { Link as ILink } from '@/i18n/navigation';
import { CountrySearch } from '@/components/search/country-search';
import { CountryYearView } from '@/components/holidays/country-year-view';
import { TodayPreview } from '@/components/tools/today-preview';
import { countryName, getCountry } from '@/lib/countries';
import { Flag } from '@/components/common/flag';
import { ArrowUpRight } from 'lucide-react';

const HERO_COUNTRIES = ['KR', 'US', 'JP', 'CN', 'VN', 'GB', 'DE', 'FR'];
const TILE_TONES = [
  'bg-primary-soft text-primary',
  'bg-observance-bg text-observance',
  'bg-temporary-bg text-temporary',
  'bg-accent-bg text-accent',
  'bg-holiday-bg text-holiday',
];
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
      <section className="aurora rounded-3xl px-5 py-10 text-white shadow-float sm:px-10 sm:py-14 lg:px-14 lg:py-16">
        <div className="dot-grid pointer-events-none absolute inset-0 -z-10" aria-hidden />
        <div className="grid items-center gap-10 lg:grid-cols-[minmax(0,1fr)_320px]">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-3 py-1 text-xs font-medium backdrop-blur-sm">
              <span className="size-1.5 rounded-full bg-emerald-300" aria-hidden />
              {t('site.nameEn')} · {t('site.sloganEn')}
            </p>
            <h1 className="mt-4 text-3xl font-extrabold leading-tight tracking-tight sm:text-5xl">{t('home.heroTitle')}</h1>
            <p className="mt-4 max-w-2xl text-base leading-relaxed text-white/85 sm:text-lg">{t('home.heroSubtitle')}</p>
            <div className="mt-8 max-w-2xl text-foreground [&_form>div]:rounded-2xl [&_form>div]:border-white/60 [&_form>div]:shadow-float">
              <CountrySearch size="lg" />
            </div>
            <p className="mt-3 text-xs text-white/75">{t('search.hint')}</p>
            <ul className="mt-5 flex flex-wrap gap-2" aria-label={t('home.quickLinks')}>
              {HERO_COUNTRIES.map((code) => {
                const c = getCountry(code);
                if (!c) return null;
                return (
                  <li key={code}>
                    <ILink href={`/holidays/${code.toLowerCase()}/${year}`} className="inline-flex h-9 items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 text-sm font-medium backdrop-blur-sm transition-colors duration-200 hover:bg-white/20 focus-visible:outline-white">
                      <Flag code={code} className="text-base" /> {countryName(c, locale)}
                    </ILink>
                  </li>
                );
              })}
            </ul>
          </div>
          <HeroCalendarArt />
        </div>
      </section>

      <nav aria-label={t('home.quickLinks')} className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {navItems(year).filter((n) => n.key !== 'home').slice(0, 10).map(({ key, href, icon: Icon }, i) => (
          <ILink key={key} href={href} className="surface lift group flex min-h-14 items-center gap-3 p-3 text-sm font-semibold">
            <span className={`flex size-10 shrink-0 items-center justify-center rounded-xl ${TILE_TONES[i % TILE_TONES.length]}`}>
              <Icon className="size-5" aria-hidden />
            </span>
            <span className="min-w-0 flex-1 leading-snug">{t(`nav.${key}`)}</span>
            <ArrowUpRight className="size-4 shrink-0 text-muted-foreground opacity-0 transition-opacity duration-200 group-hover:opacity-100 rtl:-scale-x-100" aria-hidden />
          </ILink>
        ))}
      </nav>

      <section aria-labelledby="kr-heading" className="surface space-y-5 p-4 sm:p-6 lg:p-8">
        <div className="flex items-center justify-between gap-2">
          <h2 id="kr-heading" className="flex items-center gap-3 text-xl font-bold tracking-tight sm:text-2xl">
            <Flag code="KR" className="text-2xl" /> {t('home.koreaSection', { year })}
          </h2>
          <ILink href={`/holidays/kr/${year}`} className="inline-flex h-9 items-center gap-1 rounded-full px-3 text-sm font-medium text-primary transition-colors hover:bg-primary-soft">
            {t('home.viewAll')} <ArrowUpRight className="size-4 rtl:-scale-x-100" aria-hidden />
          </ILink>
        </div>
        <CountryYearView country={kr} year={year} title={t('home.koreaSection', { year })} />
      </section>

      <TodayPreview />
      <Link href="#main" className="sr-only">top</Link>
    </div>
  );
}

/** 히어로 우측 장식용 미니 달력 (스크린리더 제외) */
function HeroCalendarArt() {
  // 실제 2026년 2월(1일=일요일), 설날 연휴 16~18일
  const cells = Array.from({ length: 28 }, (_, i) => i + 1);
  const red = new Set([16, 17, 18]);
  return (
    <div aria-hidden className="relative hidden lg:block">
      <div className="absolute -inset-4 rounded-[2rem] bg-white/5 blur-sm" />
      <div className="relative rotate-2 rounded-3xl border border-white/20 bg-white/95 p-5 text-slate-900 shadow-2xl">
        <div className="mb-3 flex items-center justify-between">
          <span className="text-sm font-bold">2026 · 02</span>
          <span className="fi fi-kr rounded-[2px]" />
        </div>
        <div className="grid grid-cols-7 gap-1 text-center text-[11px] font-medium">
          {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((d, i) => (
            <span key={i} className={i === 0 ? 'text-red-600' : i === 6 ? 'text-blue-600' : 'text-slate-500'}>{d}</span>
          ))}
          {cells.map((n, i) => (
            <span key={i} className={`flex h-7 items-center justify-center rounded-md ${red.has(n) ? 'bg-red-100 font-bold text-red-600' : i % 7 === 0 ? 'text-red-600' : i % 7 === 6 ? 'text-blue-600' : ''}`}>
              {n}
            </span>
          ))}
        </div>
      </div>
      <div className="absolute -bottom-6 -start-8 -rotate-3 rounded-2xl border border-white/20 bg-white/95 px-4 py-3 text-slate-900 shadow-xl">
        <div className="flex items-center gap-2 text-sm font-semibold">
          <span className="fi fi-jp rounded-[2px]" /><span className="fi fi-us rounded-[2px]" /><span className="fi fi-fr rounded-[2px]" /><span className="fi fi-br rounded-[2px]" />
          <span className="text-xs text-slate-500">+246</span>
        </div>
      </div>
    </div>
  );
}
