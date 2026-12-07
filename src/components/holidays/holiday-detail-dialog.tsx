'use client';
import { useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { ExternalLink, Flag as FlagIcon } from 'lucide-react';
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { formatDate, holidayName } from '@/lib/format';
import type { Holiday } from '@/lib/holidays/types';
import { StatusBadge, TypeBadge } from './badges';

const NOTE_KEYS: Record<string, string> = {
  bridge_day: 'notice.bridgeDay', workday_override: 'notice.workdayOverride', unverified_api: 'notice.unverifiedApi',
  substitute_partial: 'notice.substitutePartial', calendar_out_of_range: 'notice.calendarOutOfRange',
};

export function HolidayDetailDialog({ holiday, onClose }: { holiday: Holiday | null; onClose: () => void }) {
  const t = useTranslations();
  const locale = useLocale();
  if (!holiday) return null;
  const d = holiday.detail;
  const note = holiday.note ? (NOTE_KEYS[holiday.note] ? t(NOTE_KEYS[holiday.note]) : holiday.note) : null;
  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent closeLabel={t('actions.close')}>
        <DialogTitle className="pe-8">{holidayName(holiday, locale)}</DialogTitle>
        <DialogDescription>
          {holiday.date ? formatDate(locale, holiday.date, { year: 'numeric', month: 'long', day: 'numeric', weekday: 'long' }) : t('status.out_of_range')}
        </DialogDescription>
        <div className="mt-3 flex flex-wrap gap-1.5">
          <TypeBadge type={holiday.type} />
          {holiday.isMainDay && <span className="rounded-full bg-holiday px-2 py-0.5 text-xs font-semibold text-white">{t('calendar.mainDay')}</span>}
          <StatusBadge status={holiday.status} />
          {!holiday.isNational && holiday.subdivisions && <span className="text-xs text-muted-foreground">{t('table.regional')}: {holiday.subdivisions.join(', ')}</span>}
        </div>
        <dl className="mt-4 grid grid-cols-[7rem_1fr] gap-x-3 gap-y-2 text-sm">
          <dt className="text-muted-foreground">{t('country.nameLocal')}</dt>
          <dd>{holiday.nameLocal}</dd>
          <dt className="text-muted-foreground">{t('table.nameEn')}</dt>
          <dd>{holiday.nameEn}</dd>
          {d?.origin && (<><dt className="text-muted-foreground">{t('detail.origin')}</dt><dd>{d.origin}</dd></>)}
          {d?.meaning && (<><dt className="text-muted-foreground">{t('detail.meaning')}</dt><dd>{d.meaning}</dd></>)}
          {d?.scope && (<><dt className="text-muted-foreground">{t('detail.scope')}</dt><dd>{d.scope}</dd></>)}
          {d?.law && (<><dt className="text-muted-foreground">{t('detail.law')}</dt><dd>{d.law}</dd></>)}
          <dt className="text-muted-foreground">{t('detail.calendar')}</dt>
          <dd>{t(`calendarSystem.${holiday.calendar}`)}</dd>
          <dt className="text-muted-foreground">{t('detail.status')}</dt>
          <dd>{t(`status.${holiday.status}Desc`)}</dd>
          {note && (<><dt className="text-muted-foreground">{t('detail.note')}</dt><dd>{note}</dd></>)}
          <dt className="text-muted-foreground">{t('detail.source')}</dt>
          <dd>
            {holiday.source.url ? (
              <a href={holiday.source.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-primary underline">
                {holiday.source.providerName} <ExternalLink className="size-3" />
              </a>
            ) : (
              holiday.source.providerName
            )}
            {holiday.source.retrievedAt && <span className="block text-xs text-muted-foreground">{holiday.source.retrievedAt.slice(0, 10)}</span>}
          </dd>
        </dl>
        {!d && <p className="mt-3 text-sm text-muted-foreground">{t('detail.noDetail')}</p>}
        <ReportForm holiday={holiday} />
      </DialogContent>
    </Dialog>
  );
}

function ReportForm({ holiday }: { holiday: Holiday }) {
  const t = useTranslations('actions');
  const [open, setOpen] = useState(false);
  const [text, setText] = useState('');
  const [state, setState] = useState<'idle' | 'sending' | 'sent' | 'unavailable' | 'error'>('idle');
  if (!open) {
    return (
      <Button variant="ghost" size="sm" className="mt-4" onClick={() => setOpen(true)}>
        <FlagIcon /> {t('report')}
      </Button>
    );
  }
  return (
    <form
      className="mt-4 space-y-2"
      onSubmit={async (e) => {
        e.preventDefault();
        setState('sending');
        const res = await fetch('/api/reports', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ holidayKey: holiday.id, countryCode: holiday.countryCode, date: holiday.date, content: text }) }).catch(() => null);
        if (!res) return setState('error');
        setState(res.status === 503 ? 'unavailable' : res.ok ? 'sent' : 'error');
      }}
    >
      <textarea required minLength={5} maxLength={2000} value={text} onChange={(e) => setText(e.target.value)} placeholder={t('reportPlaceholder')} className="h-24 w-full rounded-md border border-border bg-card p-2 text-sm" />
      <div className="flex items-center gap-2">
        <Button size="sm" type="submit" disabled={state === 'sending' || state === 'sent'}>{t('reportSend')}</Button>
        {state === 'sent' && <span className="text-sm text-observance">{t('reportSent')}</span>}
        {state === 'unavailable' && <span className="text-sm text-substitute">{t('reportUnavailable')}</span>}
        {state === 'error' && <span className="text-sm text-holiday">{t('retry')}</span>}
      </div>
    </form>
  );
}
