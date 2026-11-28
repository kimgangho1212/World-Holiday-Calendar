import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { Check, CountrySelect, Field, Submit, WeekdayChecks, inputCls } from '@/components/tools/form-controls';
import { countryName, getCountry, primaryTimeZone } from '@/lib/countries';
import { addDays, diffDays, todayInTimeZone, type ISODate, type Weekday } from '@/lib/calendar/gregorian';
import { yearRange } from '@/lib/calendar/year-range';
import { getHolidayYear } from '@/lib/holidays/service';
import { addBusinessDays, commonBusinessDays, countBusinessDays } from '@/lib/tools/business-days';
import { formatDate, formatMonthDay, holidayName, weekdayNames } from '@/lib/format';
import { boolParam, dateParam, intParam, one, weekdaysParam } from '@/lib/params';
import { alternatesFor } from '@/lib/seo';
import type { Holiday } from '@/lib/holidays/types';

export async function generateMetadata({ params }: PageProps<'/[locale]/business-days'>): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'business' });
  return { title: t('title'), description: t('description'), alternates: alternatesFor(locale, '/business-days') };
}

async function holidaysBetween(code: string, start: ISODate, end: ISODate, region: string | null): Promise<{ holidays: Holiday[]; projection: boolean }> {
  const { min, max } = yearRange();
  const ys: number[] = [];
  for (let y = Math.max(min, Number(start.slice(0, 4))); y <= Math.min(max, Number(end.slice(0, 4)) + 1); y++) ys.push(y);
  const rs = await Promise.all(ys.map((y) => getHolidayYear(code, y, region)));
  return { holidays: rs.flatMap((r) => r.holidays), projection: rs.some((r) => r.isProjection) };
}

export default async function BusinessDaysPage({ params, searchParams }: PageProps<'/[locale]/business-days'>) {
  const { locale } = await params;
  setRequestLocale(locale);
  const sp = await searchParams;
  const t = await getTranslations();
  const submitted = one(sp, 'go') === '1';
  const country = getCountry(one(sp, 'c') ?? 'KR') ?? getCountry('KR')!;
  const region = country.subdivisions.find((s) => s.code === one(sp, 'r')?.toUpperCase())?.code ?? null;
  const today = todayInTimeZone(primaryTimeZone(country));
  const { min } = yearRange();
  const minDate = `${min}-01-01`;
  let start = dateParam(sp, 's', today);
  let end = dateParam(sp, 'e', addDays(today, 30));
  if (start < minDate) start = minDate;
  const invalid = diffDays(start, end) < 0 || diffDays(start, end) > 366 * 3;
  if (invalid) end = start;
  const opts = {
    excludeWeekends: boolParam(sp, 'ew', true, submitted),
    excludeHolidays: boolParam(sp, 'eh', true, submitted),
    includeStart: boolParam(sp, 'is', true, submitted),
    includeEnd: boolParam(sp, 'ie', true, submitted),
  };
  const custom = weekdaysParam(sp, 'wd');
  const allDays = [0, 1, 2, 3, 4, 5, 6] as Weekday[];
  const defaultWork = allDays.filter((d) => !country.weekend.includes(d));
  const n = intParam(sp, 'n', 10, 1, 365);
  const from = dateParam(sp, 'from', start);
  const { holidays, projection } = await holidaysBetween(country.code, start < from ? start : from, addDays(end > from ? end : from, 400), region);
  const res = countBusinessDays(holidays, { start, end, ...opts, weekend: country.weekend, workWeekdays: custom });
  const afters = [5, 10, 30, n].filter((v, i, a) => a.indexOf(v) === i).map((k) => ({ k, date: addBusinessDays(holidays, from, k, country.weekend, custom) }));
  const country2 = getCountry(one(sp, 'c2') ?? '');
  let common: ISODate[] | null = null;
  if (country2 && country2.holidayData !== 'none' && !invalid) {
    const h2 = await holidaysBetween(country2.code, start, end, null);
    common = commonBusinessDays({ holidays, weekend: country.weekend }, { holidays: h2.holidays, weekend: country2.weekend }, start, end);
  }
  const wdNames = weekdayNames(locale, 'short');
  const uniqueExcluded = [...new Map(res.excludedHolidays.map((h) => [`${h.date}|${h.nameLocal}`, h])).values()];

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-bold">{t('business.title')}</h1>
        <p className="mt-1 text-sm text-muted-foreground">{t('business.description')}</p>
      </header>
      <form method="get" className="no-print grid gap-3 rounded-xl border border-border bg-card p-4 sm:grid-cols-2 lg:grid-cols-4">
        <input type="hidden" name="go" value="1" />
        <CountrySelect name="c" value={country.code} locale={locale} label={t('common.country')} />
        {country.subdivisions.length > 0 && (
          <Field label={t('country.region')}>
            <select name="r" defaultValue={region ?? ''} className={inputCls}>
              <option value="">{t('country.allRegions')}</option>
              {country.subdivisions.map((s) => <option key={s.code} value={s.code}>{s.name}</option>)}
            </select>
          </Field>
        )}
        <Field label={t('business.start')}><input type="date" name="s" defaultValue={start} min={minDate} className={inputCls} /></Field>
        <Field label={t('business.end')}><input type="date" name="e" defaultValue={end} min={minDate} className={inputCls} /></Field>
        <div className="flex flex-col gap-1.5 sm:col-span-2">
          <Check name="ew" label={t('business.excludeWeekends')} defaultChecked={opts.excludeWeekends} />
          <Check name="eh" label={t('business.excludeHolidays')} defaultChecked={opts.excludeHolidays} />
          <Check name="is" label={t('business.includeStart')} defaultChecked={opts.includeStart} />
          <Check name="ie" label={t('business.includeEnd')} defaultChecked={opts.includeEnd} />
        </div>
        <div className="sm:col-span-2">
          <span className="text-sm font-medium">{t('golden.workDays')} ({t('common.optional')})</span>
          <WeekdayChecks name="wd" selected={custom ?? defaultWork} names={wdNames} />
        </div>
        <Field label={t('business.addFrom')}><input type="date" name="from" defaultValue={from} min={minDate} className={inputCls} /></Field>
        <Field label="N"><input type="number" name="n" min={1} max={365} defaultValue={n} className={inputCls} /></Field>
        <CountrySelect name="c2" value={country2?.code} locale={locale} label={`${t('business.secondCountry')} (${t('common.optional')})`} allowEmpty />
        <div className="flex items-end"><Submit>{t('actions.calculate')}</Submit></div>
      </form>

      {invalid && <p className="rounded-lg bg-holiday-bg p-3 text-sm text-holiday">{t('business.invalidRange')}</p>}
      {projection && <p className="text-xs text-muted-foreground">{t('business.projectionNote')} {t('business.workdayOverrideNote')}</p>}

      <section className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {[
          [t('business.totalDays'), res.totalDays],
          [t('business.weekends'), res.weekendDays],
          [t('business.holidays'), res.holidayDays],
          [t('business.businessDays'), res.businessDays],
        ].map(([label, v], i) => (
          <div key={String(label)} className={`rounded-xl border p-3 ${i === 3 ? 'border-primary bg-primary/5' : 'border-border bg-card'}`}>
            <div className="text-xs text-muted-foreground">{label}</div>
            <div className="mt-1 text-2xl font-bold tabular-nums">{v}</div>
          </div>
        ))}
      </section>
      <p className="text-xs text-muted-foreground">{countryName(country, locale)}{region ? ` · ${region}` : ''} · {formatDate(locale, start)} – {formatDate(locale, end)}</p>

      <section className="grid gap-4 lg:grid-cols-3">
        <div className="rounded-xl border border-border bg-card p-4">
          <h2 className="font-semibold">{t('business.excluded')} ({uniqueExcluded.length})</h2>
          <ul className="mt-2 max-h-72 space-y-1 overflow-y-auto text-sm">
            {uniqueExcluded.map((h) => <li key={h.id} className="flex gap-2"><span className="w-20 shrink-0 tabular-nums text-muted-foreground">{formatMonthDay(locale, h.date!)}</span>{holidayName(h, locale)}</li>)}
            {uniqueExcluded.length === 0 && <li className="text-muted-foreground">-</li>}
          </ul>
        </div>
        <div className="rounded-xl border border-border bg-card p-4">
          <h2 className="font-semibold">{t('business.addTitle')}</h2>
          <p className="text-xs text-muted-foreground">{t('business.addFrom')}: {formatDate(locale, from)}</p>
          <ul className="mt-2 space-y-1 text-sm">
            {afters.map((a) => <li key={a.k} className="flex justify-between"><span>{t('business.after', { n: a.k })}</span><span className="font-medium tabular-nums">{formatDate(locale, a.date, { year: 'numeric', month: 'short', day: 'numeric', weekday: 'short' })}</span></li>)}
          </ul>
        </div>
        <div className="rounded-xl border border-border bg-card p-4">
          <h2 className="font-semibold">{t('business.commonTitle')}</h2>
          <p className="text-xs text-muted-foreground">{t('business.commonDesc')}</p>
          {common ? (
            <>
              <p className="mt-2 font-semibold">{countryName(country, locale)} + {countryName(country2!, locale)}: {t('business.commonCount', { count: common.length })}</p>
              <p className="mt-1 max-h-40 overflow-y-auto text-xs text-muted-foreground">{common.map((d) => formatMonthDay(locale, d)).join(', ')}</p>
            </>
          ) : (
            <p className="mt-2 text-sm text-muted-foreground">{t('business.secondCountry')} →</p>
          )}
        </div>
      </section>
    </div>
  );
}
