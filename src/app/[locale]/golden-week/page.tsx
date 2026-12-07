import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { Check, CountrySelect, Field, Submit, WeekdayChecks, inputCls } from '@/components/tools/form-controls';
import { AnnualCalendar } from '@/components/holidays/annual-calendar';
import { Badge } from '@/components/ui/badge';
import { countryName, getCountry, primaryTimeZone } from '@/lib/countries';
import { todayInTimeZone, type Weekday } from '@/lib/calendar/gregorian';
import { currentYear, yearRange } from '@/lib/calendar/year-range';
import { getHolidayYear } from '@/lib/holidays/service';
import { findGoldenWeeks, maxBreakByLeave, sortPlans, type GoldenSort } from '@/lib/tools/golden-week';
import { formatDate, formatMonthDay, holidayName, weekdayNames } from '@/lib/format';
import { boolParam, intParam, one, weekdaysParam, yearParam } from '@/lib/params';
import { alternatesFor } from '@/lib/seo';
import { travelPicksFor } from '@/lib/travel';
import { GoldenTravelPicks } from '@/components/travel/travel';
import { getTravelSpots } from '@/lib/content/travel';

export async function generateMetadata({ params }: PageProps<'/[locale]/golden-week'>): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'golden' });
  return { title: t('title'), description: t('description'), alternates: alternatesFor(locale, '/golden-week') };
}

export default async function GoldenWeekPage({ params, searchParams }: PageProps<'/[locale]/golden-week'>) {
  const { locale } = await params;
  setRequestLocale(locale);
  const sp = await searchParams;
  const t = await getTranslations();
  const travelSpots = await getTravelSpots();
  const submitted = one(sp, 'go') === '1';
  const country = getCountry(one(sp, 'c') ?? 'KR') ?? getCountry('KR')!;
  const year = yearParam(sp);
  const leave = intParam(sp, 'leave', 3, 0, 15);
  const minLength = intParam(sp, 'min', 3, 2, 30);
  const workWeekend = boolParam(sp, 'ww', false, submitted);
  const fromToday = boolParam(sp, 'ft', true, submitted);
  const custom = weekdaysParam(sp, 'wd');
  const sort = (['efficiency', 'length', 'date'].includes(one(sp, 'sort') ?? '') ? one(sp, 'sort') : 'efficiency') as GoldenSort;
  const allDays = [0, 1, 2, 3, 4, 5, 6] as Weekday[];
  const workWeekdays: Weekday[] | undefined = custom ?? (workWeekend ? allDays : undefined);
  const { min, max } = yearRange();
  const result = await getHolidayYear(country.code, year);
  const nextYear = await getHolidayYear(country.code, Math.min(max, year + 1));
  const prevYear = year > min ? await getHolidayYear(country.code, year - 1) : null;
  const holidays = [...(prevYear?.holidays ?? []), ...result.holidays, ...nextYear.holidays];
  const today = todayInTimeZone(primaryTimeZone(country));
  const plans = findGoldenWeeks(holidays, { year, leaveDays: leave, minLength, weekend: country.weekend, workWeekdays, fromDate: fromToday && year === currentYear() ? today : undefined });
  const sorted = sortPlans(plans, sort, today).slice(0, 30);
  const summary = maxBreakByLeave(plans, Math.min(leave, 5));
  const highlight = sorted.slice(0, 5).flatMap((p) => p.leaveDates);
  const wdNames = weekdayNames(locale, 'short');
  const defaultWork = allDays.filter((d) => !country.weekend.includes(d));

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-bold">{t('golden.title')}</h1>
        <p className="mt-1 text-sm text-muted-foreground">{t('golden.description')}</p>
      </header>
      <form method="get" className="no-print grid gap-3 rounded-xl border border-border bg-card p-4 sm:grid-cols-2 lg:grid-cols-4">
        <input type="hidden" name="go" value="1" />
        <CountrySelect name="c" value={country.code} locale={locale} label={t('common.country')} />
        <Field label={t('common.year')}><input type="number" name="y" min={min} max={max} defaultValue={year} className={inputCls} /></Field>
        <Field label={t('golden.leaveDays')}><input type="number" name="leave" min={0} max={15} defaultValue={leave} className={inputCls} /></Field>
        <Field label={t('golden.minLength')}><input type="number" name="min" min={2} max={30} defaultValue={minLength} className={inputCls} /></Field>
        <Field label={t('golden.sort')}>
          <select name="sort" defaultValue={sort} className={inputCls}>
            <option value="efficiency">{t('golden.sortEfficiency')}</option>
            <option value="length">{t('golden.sortLength')}</option>
            <option value="date">{t('golden.sortDate')}</option>
          </select>
        </Field>
        <div className="flex flex-col justify-end gap-2">
          <Check name="ww" label={t('golden.workWeekend')} defaultChecked={workWeekend} />
          <Check name="ft" label={t('golden.fromToday')} defaultChecked={fromToday} />
        </div>
        <div className="sm:col-span-2">
          <span className="text-sm font-medium">{t('golden.workDays')} ({t('common.optional')})</span>
          <WeekdayChecks name="wd" selected={custom ?? defaultWork} names={wdNames} />
        </div>
        <div className="flex items-end sm:col-span-2 lg:col-span-4"><Submit>{t('actions.calculate')}</Submit></div>
      </form>

      <section className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6">
        {summary.filter((s) => s.leave > 0).map((s) => (
          <div key={s.leave} className="rounded-xl border border-border bg-card p-3 text-sm">
            {t('golden.summary', { leave: s.leave, days: s.days })}
          </div>
        ))}
      </section>
      {result.isProjection && <p className="rounded-lg border border-dashed border-substitute-accent bg-substitute-bg p-3 text-sm text-substitute">{t('notice.projection')}</p>}

      <section className="space-y-2">
        <h2 className="font-semibold">{countryName(country, locale)} · {t('year.yearSuffix', { year })}</h2>
        {sorted.length === 0 && <p className="text-sm text-muted-foreground">{t('golden.none')}</p>}
        <ol className="grid gap-2 md:grid-cols-2">
          {sorted.map((p) => (
            <li key={p.start + p.end} className="rounded-xl border border-border bg-card p-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-semibold">{formatDate(locale, p.start, { month: 'short', day: 'numeric', weekday: 'short' })} – {formatDate(locale, p.end, { month: 'short', day: 'numeric', weekday: 'short' })}</span>
                <span className="flex gap-1">
                  <Badge variant="holiday">{t('golden.length')} {t('stats.days', { count: p.length })}</Badge>
                  <Badge variant="substitute">{t('golden.leaveNeeded')} {t('stats.days', { count: p.leaveNeeded })}</Badge>
                  {p.includesProjection && <Badge variant="expected">{t('golden.expectedWarn')}</Badge>}
                </span>
              </div>
              <dl className="mt-2 grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 text-xs">
                <dt className="text-muted-foreground">{t('golden.leaveDates')}</dt>
                <dd>{p.leaveDates.length ? p.leaveDates.map((d) => formatMonthDay(locale, d)).join(', ') : '-'}</dd>
                <dt className="text-muted-foreground">{t('golden.includedHolidays')}</dt>
                <dd>{[...new Map(p.holidays.map((h) => [h.date + holidayName(h, locale), `${formatMonthDay(locale, h.date!)} ${holidayName(h, locale)}`])).values()].join(', ')}</dd>
              </dl>
              <GoldenTravelPicks picks={travelPicksFor(country.code, p.start, p.end, p.length, 3, travelSpots)} locale={locale} year={year} />
            </li>
          ))}
        </ol>
        {sorted.length > 0 && <p className="text-xs text-muted-foreground">{t('travel.disclaimer')}</p>}
      </section>
      <section>
        <AnnualCalendar year={year} holidays={result.holidays} weekend={country.weekend} today={today} weekStartsOn={country.weekStart} highlight={highlight} />
      </section>
    </div>
  );
}
