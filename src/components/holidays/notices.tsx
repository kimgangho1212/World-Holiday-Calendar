import { getLocale, getTranslations } from 'next-intl/server';
import { AlertTriangle, BadgeCheck, Info } from 'lucide-react';
import { holidayName } from '@/lib/format';
import type { HolidayYearResult } from '@/lib/holidays/types';

export async function DataNotices({ result }: { result: HolidayYearResult }) {
  const t = await getTranslations();
  return (
    <div className="space-y-2">
      {result.coverage === 'none' ? (
        <p className="flex items-start gap-2.5 rounded-xl border border-border bg-muted p-3.5 text-sm leading-relaxed"><Info className="mt-0.5 size-4 shrink-0" /> {t('notice.noData')}</p>
      ) : result.isProjection ? (
        <p role="note" className="flex items-start gap-2.5 rounded-xl border border-dashed border-substitute-accent bg-substitute-bg p-3.5 text-sm leading-relaxed text-substitute"><AlertTriangle className="mt-0.5 size-4 shrink-0" /> {t('notice.projection')}</p>
      ) : (
        <p className="flex items-center gap-2.5 rounded-xl border border-observance/20 bg-observance-bg p-3.5 text-sm font-medium text-observance"><BadgeCheck className="size-4 shrink-0" /> {t('notice.official')}</p>
      )}
      {result.warnings.includes('api_failed_using_cache') && <p className="text-xs text-muted-foreground">{t('notice.apiCache')}</p>}
      {result.warnings.includes('substitute_partial') && <p className="text-xs text-muted-foreground">{t('notice.substitutePartial')}</p>}
    </div>
  );
}

export async function UnresolvedList({ result }: { result: HolidayYearResult }) {
  const t = await getTranslations();
  const locale = await getLocale();
  if (result.unresolved.length === 0) return null;
  return (
    <section className="rounded-2xl border border-dashed border-border bg-card p-4 sm:p-5">
      <h2 className="font-semibold">{t('notice.unresolvedTitle')}</h2>
      <p className="mt-1 text-sm text-muted-foreground">{t('notice.unresolvedDesc')}</p>
      <ul className="mt-3 grid gap-2 sm:grid-cols-2">
        {result.unresolved.map((u) => (
          <li key={u.id} className="flex items-start justify-between gap-2 rounded-md bg-muted p-2 text-sm">
            <span>
              <span className="font-medium">{holidayName(u, locale)}</span>
              <span className="block text-xs text-muted-foreground">{t(`calendarSystem.${u.calendar}`)}{u.note && u.note !== 'calendar_out_of_range' ? ` · ${u.note}` : ''}</span>
            </span>
            <span className="shrink-0 rounded border border-border px-1.5 py-0.5 text-xs">{t(`status.${u.status}`)}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}

export async function SourcesList({ result }: { result: HolidayYearResult }) {
  const t = await getTranslations('country');
  const locale = await getLocale();
  return (
    <section className="text-sm">
      <h2 className="font-semibold">{t('sources')}</h2>
      <ul className="mt-2 space-y-1 text-muted-foreground">
        {result.sources.map((s) => (
          <li key={s.id}>
            {s.url ? <a className="text-primary underline" href={s.url} target="_blank" rel="noopener noreferrer">{s.providerName}</a> : s.providerName}
            {s.license ? ` · ${s.license}` : ''}
            {s.retrievedAt ? ` · ${s.retrievedAt.slice(0, 10)}` : ''}
          </li>
        ))}
      </ul>
      <p className="mt-2 text-xs text-muted-foreground">
        {t('updatedAt')}: {new Intl.DateTimeFormat(locale, { dateStyle: 'medium', timeStyle: 'short', timeZone: 'UTC' }).format(new Date(result.generatedAt))} UTC
      </p>
    </section>
  );
}
