import { getLocale, getTranslations } from 'next-intl/server';
import { CalendarRange, Globe2, Languages } from 'lucide-react';
import { CountrySearch } from '@/components/search/country-search';
import { COUNTRIES, countryName, getCountry } from '@/lib/countries';
import { HolidayGlobe } from './holiday-globe';
import { WorldClocks, type ClockCity } from './world-clocks';

const CLOCKS: [string, string][] = [
  ['KR', 'Asia/Seoul'], ['JP', 'Asia/Tokyo'], ['AE', 'Asia/Dubai'], ['GB', 'Europe/London'], ['US', 'America/New_York'], ['BR', 'America/Sao_Paulo'],
];

export async function HomeHero({ todayCodes }: { todayCodes: string[] }) {
  const t = await getTranslations();
  const locale = await getLocale();
  const cities: ClockCity[] = CLOCKS.map(([code, timeZone]) => ({ code, timeZone, name: countryName(getCountry(code)!, locale) }));
  const stats = [
    { icon: Globe2, label: t('home.statCountries', { count: COUNTRIES.length }) },
    { icon: Languages, label: t('home.statLanguages', { count: 11 }) },
    { icon: CalendarRange, label: t('home.statYears', { count: 1000 }) },
  ];
  return (
    <section className="relative -mx-4 -mt-6 overflow-hidden bg-atlas px-4 pb-6 pt-10 sm:mt-0 text-white sm:mx-0 sm:rounded-3xl sm:px-10 sm:pt-14">
      <div className="pointer-events-none absolute inset-0 bg-graticule [mask-image:radial-gradient(ellipse_at_top_right,black,transparent_75%)]" aria-hidden />
      <div className="relative grid items-center gap-4 lg:grid-cols-[1.05fr_1fr] lg:gap-8">
        <div>
          <p className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-xs font-medium text-white/80 backdrop-blur">
            <Globe2 className="size-3.5 text-teal-300" aria-hidden /> <span>{t('site.nameEn')}<span className="hidden sm:inline"> · {t('site.sloganEn')}</span></span>
          </p>
          <h1 className="mt-4 text-3xl font-bold leading-[1.15] tracking-tight text-balance break-keep sm:text-5xl">
            {t('home.heroTitle')}
          </h1>
          <p className="mt-4 max-w-xl text-sm leading-relaxed text-white/75 break-keep sm:text-base">{t('home.heroSubtitle')}</p>
          <div className="mt-7 max-w-xl text-foreground">
            <CountrySearch size="lg" />
          </div>
          <p className="mt-3 text-xs text-white/60">{t('search.hint')}</p>
          <ul className="mt-6 flex flex-wrap gap-2">
            {stats.map(({ icon: Icon, label }) => (
              <li key={label} className="inline-flex items-center gap-1.5 rounded-full bg-white/8 px-3 py-1.5 text-xs font-medium text-white/85 ring-1 ring-white/10">
                <Icon className="size-3.5 text-teal-300" aria-hidden /> {label}
              </li>
            ))}
          </ul>
        </div>
        <div className="relative mx-auto w-full max-w-md lg:max-w-none">
          <HolidayGlobe active={todayCodes} />
          <p className="mt-2 flex items-center justify-center gap-2 text-xs text-white/70">
            <span className="relative inline-flex size-2.5">
              <span className="absolute inset-0 animate-ping rounded-full bg-teal-300/70 motion-reduce:hidden" />
              <span className="relative inline-flex size-2.5 rounded-full bg-teal-300" />
            </span>
            {t('home.todayWorld')} · <strong className="font-semibold text-white">{todayCodes.length}</strong>
          </p>
        </div>
      </div>
      <div className="relative mt-8">
        <WorldClocks cities={cities} />
      </div>
    </section>
  );
}
