import { getLocale, getTranslations } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import { Flag } from '@/components/common/flag';
import { countryName, getCountry } from '@/lib/countries';
import { holidaysAroundTheWorld } from '@/lib/tools/today';
import { holidayName } from '@/lib/format';

export async function TodayPreview() {
  const t = await getTranslations();
  const locale = await getLocale();
  const { rows } = await holidaysAroundTheWorld('today');
  return (
    <section aria-labelledby="today-heading" className="space-y-3">
      <div className="flex items-center justify-between">
        <h2 id="today-heading" className="text-xl font-bold tracking-tight sm:text-2xl">{t('home.todayWorld')} <span className="ms-1 rounded-full bg-primary-soft px-2.5 py-0.5 align-middle text-sm font-semibold text-primary">{rows.length}</span></h2>
        <Link href="/today" className="text-sm text-primary hover:underline">{t('home.viewAll')}</Link>
      </div>
      {rows.length === 0 ? (
        <p className="surface p-6 text-center text-sm text-muted-foreground">{t('today.none')}</p>
      ) : (
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {rows.slice(0, 12).map((r) => (
            <li key={r.code}>
              <Link href={`/holidays/${r.code.toLowerCase()}/${r.localDate.slice(0, 4)}`} className="surface lift flex items-center gap-3 p-4">
                <Flag code={r.code} className="shrink-0 text-3xl" />
                <span className="min-w-0">
                  <span className="block truncate text-sm font-semibold">{countryName(getCountry(r.code)!, locale)}</span>
                  <span className="block truncate text-xs text-muted-foreground">{r.holidays.map((h) => holidayName(h, locale)).join(', ')}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
