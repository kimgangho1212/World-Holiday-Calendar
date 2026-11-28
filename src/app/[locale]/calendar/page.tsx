import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { CountrySelect, Field, Submit, inputCls } from '@/components/tools/form-controls';
import { AnnualCalendar } from '@/components/holidays/annual-calendar';
import { DataNotices } from '@/components/holidays/notices';
import { PrintButton } from '@/components/tools/print-button';
import { Link } from '@/i18n/navigation';
import { countryName, getCountry, primaryTimeZone } from '@/lib/countries';
import { todayInTimeZone } from '@/lib/calendar/gregorian';
import { yearRange } from '@/lib/calendar/year-range';
import { getHolidayYear } from '@/lib/holidays/service';
import { one, yearParam } from '@/lib/params';
import { alternatesFor } from '@/lib/seo';

export async function generateMetadata({ params }: PageProps<'/[locale]/calendar'>): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'nav' });
  return { title: t('calendar'), alternates: alternatesFor(locale, '/calendar') };
}

export default async function CalendarPage({ params, searchParams }: PageProps<'/[locale]/calendar'>) {
  const { locale } = await params;
  setRequestLocale(locale);
  const sp = await searchParams;
  const t = await getTranslations();
  const country = getCountry(one(sp, 'c') ?? 'KR') ?? getCountry('KR')!;
  const year = yearParam(sp);
  const { min, max } = yearRange();
  const result = await getHolidayYear(country.code, year);
  const name = countryName(country, locale);
  return (
    <div className="space-y-5">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">{t('nav.calendar')} — {t('country.title', { year, country: name })}</h1>
          <p className="no-print mt-1 text-sm text-muted-foreground">{t('actions.printHint')}</p>
        </div>
        <div className="no-print flex gap-2">
          <PrintButton label={t('actions.print')} />
          <Link href={`/holidays/${country.code.toLowerCase()}/${year}`} className="inline-flex h-8 items-center rounded-md border border-border bg-card px-3 text-sm hover:bg-muted">{t('table.detail')}</Link>
        </div>
      </header>
      <form method="get" className="no-print flex flex-wrap items-end gap-3 rounded-xl border border-border bg-card p-4">
        <CountrySelect name="c" value={country.code} locale={locale} label={t('common.country')} />
        <Field label={t('common.year')}><input type="number" name="y" min={min} max={max} defaultValue={year} className={inputCls} /></Field>
        <Submit>{t('actions.apply')}</Submit>
      </form>
      <DataNotices result={result} />
      <AnnualCalendar year={year} holidays={result.holidays} weekend={country.weekend} today={todayInTimeZone(primaryTimeZone(country))} weekStartsOn={country.weekStart} />
    </div>
  );
}
