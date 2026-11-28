import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import { Flag } from '@/components/common/flag';
import { StatusBadgeServer } from '@/components/holidays/status-badge-server';
import { Table, TBody, TD, TH, THead, TR } from '@/components/ui/table';
import { countryName, getCountry } from '@/lib/countries';
import { holidaysAroundTheWorld, localTime, type TodayRange } from '@/lib/tools/today';
import { formatDate, holidayName, intlLocale } from '@/lib/format';
import { one } from '@/lib/params';
import { alternatesFor } from '@/lib/seo';
import { cn } from '@/lib/utils/cn';

export async function generateMetadata({ params }: PageProps<'/[locale]/today'>): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'today' });
  return { title: t('title'), description: t('description'), alternates: alternatesFor(locale, '/today') };
}

const RANGES: TodayRange[] = ['today', 'tomorrow', 'week', 'month'];

export default async function TodayPage({ params, searchParams }: PageProps<'/[locale]/today'>) {
  const { locale } = await params;
  setRequestLocale(locale);
  const sp = await searchParams;
  const t = await getTranslations();
  const range = (RANGES.includes(one(sp, 'range') as TodayRange) ? one(sp, 'range') : 'today') as TodayRange;
  const now = new Date();
  const { rows, noDataCount } = await holidaysAroundTheWorld(range, now);
  const tabKey = { today: 'tabToday', tomorrow: 'tabTomorrow', week: 'tabWeek', month: 'tabMonth' } as const;
  return (
    <div className="space-y-5">
      <header>
        <h1 className="text-2xl font-bold">{t('today.title')}</h1>
        <p className="mt-1 text-sm text-muted-foreground">{t('today.description')}</p>
      </header>
      <nav className="flex gap-1" aria-label={t('today.title')}>
        {RANGES.map((r) => (
          <Link key={r} href={`/today?range=${r}`} aria-current={r === range ? 'page' : undefined} className={cn('rounded-md px-3 py-1.5 text-sm', r === range ? 'bg-primary text-primary-foreground' : 'border border-border bg-card hover:bg-muted')}>
            {t(`today.${tabKey[r]}`)}
          </Link>
        ))}
      </nav>
      <p className="text-sm font-medium">{t('today.count', { count: rows.length })}</p>
      {rows.length === 0 ? (
        <p className="rounded-lg bg-muted p-4 text-sm">{t('today.none')}</p>
      ) : (
        <Table>
          <THead>
            <TR>
              <TH>{t('common.country')}</TH>
              <TH>{t('today.localDate')}</TH>
              <TH>{t('today.localTime')}</TH>
              <TH>{t('today.holiday')}</TH>
              <TH>{t('today.scope')}</TH>
              <TH className="hidden md:table-cell">{t('today.nextWorkday')}</TH>
              <TH>{t('today.dataStatus')}</TH>
            </TR>
          </THead>
          <TBody>
            {rows.map((r) => {
              const c = getCountry(r.code)!;
              return (
                <TR key={r.code}>
                  <TD>
                    <Link href={`/holidays/${r.code.toLowerCase()}/${r.holidays[0].date!.slice(0, 4)}`} className="inline-flex items-center gap-2 font-medium hover:underline">
                      <Flag code={r.code} /> {countryName(c, locale)}
                    </Link>
                    {r.timeZones.length > 1 && <div className="text-[11px] text-muted-foreground">{t('today.multiTz', { zones: `${r.timeZones.slice(0, 3).join(', ')}${r.timeZones.length > 3 ? ` +${r.timeZones.length - 3}` : ''}` })}</div>}
                  </TD>
                  <TD className="whitespace-nowrap">{formatDate(locale, r.localDate, { month: 'short', day: 'numeric', weekday: 'short' })}</TD>
                  <TD className="whitespace-nowrap tabular-nums">{localTime(r.timeZone, intlLocale(locale), now)}<div className="text-[11px] text-muted-foreground">{r.timeZone}</div></TD>
                  <TD>
                    <ul>
                      {r.holidays.map((h) => (
                        <li key={h.id}>{range !== 'today' && range !== 'tomorrow' && <span className="me-1 text-xs text-muted-foreground">{formatDate(locale, h.date!, { month: 'numeric', day: 'numeric' })}</span>}{holidayName(h, locale)}</li>
                      ))}
                    </ul>
                  </TD>
                  <TD className="text-xs">{r.holidays.some((h) => h.isNational) ? t('table.national') : `${t('table.regional')}: ${[...new Set(r.holidays.flatMap((h) => h.subdivisions ?? []))].slice(0, 4).join(', ')}`}</TD>
                  <TD className="hidden whitespace-nowrap md:table-cell">{formatDate(locale, r.nextWorkday, { month: 'short', day: 'numeric', weekday: 'short' })}</TD>
                  <TD><StatusBadgeServer status={r.holidays[0].status} /></TD>
                </TR>
              );
            })}
          </TBody>
        </Table>
      )}
      <p className="text-xs text-muted-foreground">{t('today.noDataCountries', { count: noDataCount })}</p>
    </div>
  );
}
