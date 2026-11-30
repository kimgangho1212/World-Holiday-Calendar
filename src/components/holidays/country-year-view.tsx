import { getTranslations } from 'next-intl/server';
import { todayInTimeZone } from '@/lib/calendar/gregorian';
import { yearRange } from '@/lib/calendar/year-range';
import { primaryTimeZone, type Country } from '@/lib/countries';
import { getHolidayYear } from '@/lib/holidays/service';
import { computeStats } from '@/lib/holidays/stats';
import { KAKAO_JS_KEY } from '@/lib/site';
import { AnnualCalendar } from './annual-calendar';
import { CountryActions } from './country-actions';
import { HolidayTable } from './holiday-table';
import { DataNotices, SourcesList, UnresolvedList } from './notices';
import { RegionSelect } from './region-select';
import { StatsCards } from './stats-cards';
import { YearNavigator } from './year-navigator';

export async function CountryYearView({ country, year, region = null, title }: { country: Country; year: number; region?: string | null; title: string }) {
  const t = await getTranslations();
  const result = await getHolidayYear(country.code, year, region);
  const today = todayInTimeZone(primaryTimeZone(country));
  const stats = computeStats(result, country.weekend, today);
  const { min, max, current } = yearRange();
  const regionPath = region ? `/${region.toLowerCase()}` : '';
  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
        <YearNavigator year={year} min={min} max={max} current={current} basePath={`/holidays/${country.code.toLowerCase()}`} query={regionPath} />
        <CountryActions code={country.code} year={year} region={region} title={title} kakaoKey={KAKAO_JS_KEY || undefined} />
      </div>
      {country.subdivisions.length > 0 && (
        <div className="space-y-1">
          <RegionSelect code={country.code} year={year} region={region} regions={country.subdivisions} />
          <p className="text-xs text-muted-foreground">{t('notice.regionalHint')}</p>
        </div>
      )}
      <DataNotices result={result} />
      {result.coverage !== 'none' && (
        <>
          <StatsCards stats={stats} showNext={year === current} />
          <section aria-label={t('calendar.annual')}>
            <AnnualCalendar year={year} holidays={result.holidays} weekend={country.weekend} today={today} weekStartsOn={country.weekStart} />
          </section>
          <section>
            <h2 className="mb-3 text-lg font-bold tracking-tight sm:text-xl">{t('table.title', { year })}</h2>
            <HolidayTable holidays={result.holidays} longBreaks={stats.longBreaks} />
          </section>
          <UnresolvedList result={result} />
          <SourcesList result={result} />
        </>
      )}
    </div>
  );
}
