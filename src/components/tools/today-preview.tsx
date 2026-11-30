import { getLocale, getTranslations } from 'next-intl/server';
import { ArrowUpRight } from 'lucide-react';
import { Link } from '@/i18n/navigation';
import { Flag } from '@/components/common/flag';
import { countryName, getCountry } from '@/lib/countries';
import { holidaysAroundTheWorld, type TodayRow } from '@/lib/tools/today';
import { formatMonthDay, holidayName } from '@/lib/format';

export async function TodayPreview({ rows: given }: { rows?: TodayRow[] } = {}) {
  const t = await getTranslations();
  const locale = await getLocale();
  const rows = given ?? (await holidaysAroundTheWorld('today')).rows;
  return (
    <section aria-labelledby="today-heading" className="space-y-4">
      <div className="flex items-center justify-between gap-2">
        <h2 id="today-heading" className="flex items-center gap-3 text-xl font-bold tracking-tight sm:text-2xl">
          <span className="relative inline-flex size-2.5" aria-hidden>
            <span className="absolute inset-0 animate-ping rounded-full bg-accent/60 motion-reduce:hidden" />
            <span className="relative inline-flex size-2.5 rounded-full bg-accent" />
          </span>
          {t('home.todayWorld')}
          <span className="rounded-full bg-accent-soft px-2.5 py-0.5 text-sm font-semibold text-accent">{rows.length}</span>
        </h2>
        <Link href="/today" className="inline-flex shrink-0 items-center gap-1 rounded-full px-3 py-1.5 text-sm font-medium text-primary hover:bg-primary/10">
          {t('home.viewAll')} <ArrowUpRight className="size-4 rtl:-scale-x-100" aria-hidden />
        </Link>
      </div>
      {rows.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-border p-6 text-center text-sm text-muted-foreground">{t('today.none')}</p>
      ) : (
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {rows.slice(0, 12).map((r) => (
            <li key={r.code}>
              <Link
                href={`/holidays/${r.code.toLowerCase()}/${r.localDate.slice(0, 4)}`}
                className="group flex h-full items-center gap-3 rounded-2xl border border-border bg-card p-3.5 shadow-soft transition duration-200 hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-lift motion-reduce:hover:translate-y-0"
              >
                <Flag code={r.code} className="shrink-0 text-3xl !rounded-md" />
                <span className="min-w-0 flex-1">
                  <span className="flex items-baseline justify-between gap-2">
                    <span className="truncate text-sm font-semibold">{countryName(getCountry(r.code)!, locale)}</span>
                    <span className="shrink-0 text-[11px] tabular-nums text-muted-foreground">{formatMonthDay(locale, r.localDate)}</span>
                  </span>
                  <span className="mt-0.5 block truncate text-xs text-holiday">{r.holidays.map((h) => holidayName(h, locale)).join(', ')}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
