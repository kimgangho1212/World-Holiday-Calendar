import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import { Flag } from '@/components/common/flag';
import { CountrySelect, Field, Submit, inputCls } from '@/components/tools/form-controls';
import { CopyLinkButton } from '@/components/tools/copy-link';
import { countryName, getCountry, primaryTimeZone, type Country } from '@/lib/countries';
import { todayInTimeZone } from '@/lib/calendar/gregorian';
import { yearRange } from '@/lib/calendar/year-range';
import { getHolidayYear } from '@/lib/holidays/service';
import { compareCountries } from '@/lib/tools/compare';
import { formatMonthDay, monthName } from '@/lib/format';
import { many, one, yearParam } from '@/lib/params';
import { alternatesFor } from '@/lib/seo';
import { Table, TBody, TD, TH, THead, TR } from '@/components/ui/table';

const COLORS = ['#2563EB', '#DC2626', '#16A34A', '#F59E0B', '#7C3AED'];

export async function generateMetadata({ params }: PageProps<'/[locale]/compare'>): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'compare' });
  return { title: t('title'), description: t('description'), alternates: alternatesFor(locale, '/compare') };
}

export default async function ComparePage({ params, searchParams }: PageProps<'/[locale]/compare'>) {
  const { locale } = await params;
  setRequestLocale(locale);
  const sp = await searchParams;
  const t = await getTranslations();
  const year = yearParam(sp);
  const month = Number(one(sp, 'm')) || undefined;
  const fromSlots = ['c1', 'c2', 'c3', 'c4', 'c5'].map((k) => one(sp, k)).filter(Boolean) as string[];
  const codes = [...new Set((fromSlots.length ? fromSlots : many(sp, 'c').length ? many(sp, 'c') : ['KR', 'CN', 'US', 'JP']).map((c) => c.toUpperCase()))]
    .map((c) => getCountry(c))
    .filter((c): c is Country => !!c && c.holidayData !== 'none')
    .slice(0, 5);
  const valid = codes.length >= 2;
  const { min, max } = yearRange();
  const inputs = valid ? await Promise.all(codes.map(async (c) => ({ code: c.code, weekend: c.weekend, result: await getHolidayYear(c.code, year) }))) : [];
  const today = todayInTimeZone(primaryTimeZone(codes[0] ?? getCountry('KR')!));
  const cmp = valid ? compareCountries(inputs, year, today, month) : null;
  const name = (code: string) => countryName(getCountry(code)!, locale);
  const exportQs = new URLSearchParams({ c: codes.map((c) => c.code).join(','), y: String(year), lang: locale, ...(month ? { m: String(month) } : {}) });
  const maxMonthly = cmp ? Math.max(1, ...codes.flatMap((c) => cmp.stats[c.code].monthly)) : 1;
  const anyProjection = inputs.some((i) => i.result.isProjection);

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-bold">{t('compare.title')}</h1>
        <p className="mt-1 text-sm text-muted-foreground">{t('compare.description')}</p>
      </header>
      <form method="get" className="no-print grid gap-3 rounded-xl border border-border bg-card p-4 sm:grid-cols-3 lg:grid-cols-7">
        {[0, 1, 2, 3, 4].map((i) => (
          <CountrySelect key={i} name={`c${i + 1}`} value={codes[i]?.code} locale={locale} label={`${t('common.country')} ${i + 1}`} allowEmpty={i >= 2} emptyLabel={`+ ${t('compare.addCountry')}`} />
        ))}
        <Field label={t('common.year')}>
          <input type="number" name="y" min={min} max={max} defaultValue={year} className={inputCls} />
        </Field>
        <Field label={t('year.month')}>
          <select name="m" defaultValue={month ?? ''} className={inputCls}>
            <option value="">{t('year.allMonths')}</option>
            {Array.from({ length: 12 }, (_, i) => <option key={i} value={i + 1}>{monthName(locale, i + 1)}</option>)}
          </select>
        </Field>
        <div className="flex items-end gap-2 sm:col-span-3 lg:col-span-7">
          <Submit>{t('actions.apply')}</Submit>
          <span className="text-xs text-muted-foreground">{t('compare.minMax')}</span>
        </div>
      </form>

      {!valid && <p className="rounded-lg bg-muted p-3 text-sm">{t('compare.minMax')}</p>}
      {cmp && (
        <>
          <div className="no-print flex flex-wrap gap-2">
            <CopyLinkButton label={t('compare.share')} copiedLabel={t('actions.copied')} />
            <a href={`/api/compare/export?${exportQs}`} className="inline-flex h-8 items-center rounded-md border border-border bg-card px-3 text-sm hover:bg-muted">{t('compare.download')}</a>
          </div>
          {anyProjection && <p className="rounded-lg border border-dashed border-substitute-accent bg-substitute-bg p-3 text-sm text-substitute">{t('compare.projectionWarn')} {t('notice.projection')}</p>}

          <section>
            <h2 className="mb-2 font-semibold">{t('compare.summary')} — {t('year.yearSuffix', { year })}</h2>
            <Table>
              <THead>
                <TR>
                  <TH>{t('common.country')}</TH>
                  <TH>{t('compare.total')}</TH>
                  <TH>{t('compare.weekday')}</TH>
                  <TH>{t('compare.substitute')}</TH>
                  <TH>{t('compare.weekend')}</TH>
                  <TH>{t('compare.longest')}</TH>
                  <TH>{t('table.status')}</TH>
                </TR>
              </THead>
              <TBody>
                {codes.map((c, i) => {
                  const s = cmp.stats[c.code];
                  const r = inputs[i].result;
                  return (
                    <TR key={c.code}>
                      <TD><Link href={`/holidays/${c.code.toLowerCase()}/${year}`} className="inline-flex items-center gap-2 font-medium hover:underline"><span className="size-2.5 rounded-full" style={{ background: COLORS[i] }} /><Flag code={c.code} /> {name(c.code)}</Link></TD>
                      <TD className="tabular-nums">{t('compare.daysCount', { count: s.totalHolidayDays })}</TD>
                      <TD className="tabular-nums">{s.weekdayHolidays}</TD>
                      <TD className="tabular-nums">{s.substituteDays}</TD>
                      <TD className="tabular-nums">{s.weekendHolidays}</TD>
                      <TD className="tabular-nums">{t('compare.daysCount', { count: cmp.longest[c.code] })}</TD>
                      <TD className="text-xs">{r.hasOfficialData ? t('status.official') : t('status.expected')}</TD>
                    </TR>
                  );
                })}
              </TBody>
            </Table>
          </section>

          <section>
            <h2 className="mb-2 font-semibold">{t('compare.chart')}</h2>
            <div className="overflow-x-auto rounded-xl border border-border bg-card p-4">
              <div className="flex min-w-[640px] items-end gap-3" role="img" aria-label={t('compare.monthly')}>
                {Array.from({ length: 12 }, (_, m) => (
                  <div key={m} className="flex flex-1 flex-col items-center gap-1">
                    <div className="flex h-36 items-end gap-0.5">
                      {codes.map((c, i) => {
                        const v = cmp.stats[c.code].monthly[m];
                        return (
                          <div key={c.code} className="w-2.5 rounded-t sm:w-3" style={{ height: `${(v / maxMonthly) * 100}%`, minHeight: v ? 4 : 0, background: COLORS[i] }} title={`${name(c.code)} ${monthName(locale, m + 1)}: ${v}`} />
                        );
                      })}
                    </div>
                    <span className="text-[11px] text-muted-foreground">{monthName(locale, m + 1, 'short')}</span>
                  </div>
                ))}
              </div>
              <div className="mt-3 flex flex-wrap gap-3 text-xs">
                {codes.map((c, i) => <span key={c.code} className="inline-flex items-center gap-1"><span className="size-2.5 rounded-sm" style={{ background: COLORS[i] }} />{name(c.code)}</span>)}
              </div>
            </div>
            <Table className="mt-3">
              <THead><TR><TH>{t('common.country')}</TH>{Array.from({ length: 12 }, (_, m) => <TH key={m}>{monthName(locale, m + 1, 'short')}</TH>)}</TR></THead>
              <TBody>
                {codes.map((c) => (
                  <TR key={c.code}><TD className="whitespace-nowrap">{name(c.code)}</TD>{cmp.stats[c.code].monthly.map((v, m) => <TD key={m} className="tabular-nums">{v || ''}</TD>)}</TR>
                ))}
              </TBody>
            </Table>
          </section>

          <section className="grid gap-4 lg:grid-cols-3">
            <DateList title={t('compare.common')} dates={cmp.commonHolidays} locale={locale} empty={t('compare.noCommon')} />
            <DateList title={`${t('compare.onlyOne')} (${cmp.onlyOne.length})`} dates={cmp.onlyOne.map((o) => o.date)} labels={cmp.onlyOne.map((o) => name(o.code))} locale={locale} empty="-" />
            <div className="rounded-xl border border-border bg-card p-4">
              <h3 className="font-semibold">{t('compare.allWorking')}</h3>
              <p className="mt-2 text-3xl font-bold tabular-nums">{t('compare.daysCount', { count: cmp.allWorking.length })}</p>
              <p className="mt-1 text-xs text-muted-foreground">{month ? monthName(locale, month) : t('year.yearSuffix', { year })}</p>
            </div>
          </section>
        </>
      )}
    </div>
  );
}

function DateList({ title, dates, labels, locale, empty }: { title: string; dates: string[]; labels?: string[]; locale: string; empty: string }) {
  return (
    <div className="rounded-xl border border-border bg-card p-4">
      <h3 className="font-semibold">{title}</h3>
      {dates.length === 0 ? (
        <p className="mt-2 text-sm text-muted-foreground">{empty}</p>
      ) : (
        <ul className="mt-2 max-h-64 space-y-1 overflow-y-auto text-sm">
          {dates.map((d, i) => (
            <li key={d + i} className="flex justify-between gap-2"><span className="tabular-nums">{formatMonthDay(locale, d)}</span>{labels && <span className="text-muted-foreground">{labels[i]}</span>}</li>
          ))}
        </ul>
      )}
    </div>
  );
}
