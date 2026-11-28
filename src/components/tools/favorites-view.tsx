'use client';
import { useEffect, useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { Star } from 'lucide-react';
import { Link } from '@/i18n/navigation';
import { Flag } from '@/components/common/flag';
import { useFavorites } from '@/components/common/favorites-store';
import { formatDate, holidayName } from '@/lib/format';
import type { Holiday } from '@/lib/holidays/types';

interface Upcoming { code: string; name: string; items: Holiday[] }

export function FavoritesView({ year }: { year: number }) {
  const t = useTranslations();
  const locale = useLocale();
  const { list, toggle } = useFavorites();
  const [data, setData] = useState<Record<string, Upcoming>>({});
  useEffect(() => {
    list.forEach((code) => {
      if (data[code]) return;
      fetch(`/api/holidays/${code.toLowerCase()}/${year}?upcoming=1&lang=${locale}`)
        .then((r) => (r.ok ? r.json() : null))
        .then((j) => j && setData((d) => ({ ...d, [code]: { code, name: j.countryName, items: j.upcoming } })))
        .catch(() => {});
    });
  }, [list, year, locale, data]);
  if (list.length === 0) return <p className="rounded-lg bg-muted p-4 text-sm">{t('favorites.empty')}</p>;
  return (
    <ul className="grid gap-3 md:grid-cols-2">
      {list.map((code) => {
        const u = data[code];
        return (
          <li key={code} className="rounded-xl border border-border bg-card p-4">
            <div className="flex items-center justify-between gap-2">
              <Link href={`/holidays/${code.toLowerCase()}/${year}`} className="inline-flex items-center gap-2 font-semibold hover:underline">
                <Flag code={code} className="text-xl" /> {u?.name ?? code}
              </Link>
              <button onClick={() => toggle(code)} aria-label={t('actions.unfavorite')} className="rounded p-1 hover:bg-muted"><Star className="size-4 fill-current text-substitute-accent" /></button>
            </div>
            <h3 className="mt-2 text-xs font-semibold text-muted-foreground">{t('favorites.upcoming')}</h3>
            <ul className="mt-1 space-y-0.5 text-sm">
              {!u && <li className="text-muted-foreground">{t('common.loading')}</li>}
              {u?.items.slice(0, 5).map((h) => (
                <li key={h.id} className="flex gap-2"><span className="w-28 shrink-0 tabular-nums text-muted-foreground">{formatDate(locale, h.date!, { month: 'short', day: 'numeric', weekday: 'short' })}</span>{holidayName(h, locale)}</li>
              ))}
            </ul>
          </li>
        );
      })}
    </ul>
  );
}
