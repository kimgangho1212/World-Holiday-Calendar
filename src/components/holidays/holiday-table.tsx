'use client';
import { useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { Table, TBody, TD, TH, THead, TR } from '@/components/ui/table';
import { formatDate, formatMonthDay, formatWeekday, holidayName } from '@/lib/format';
import type { Holiday } from '@/lib/holidays/types';
import type { LongBreak } from '@/lib/holidays/stats';
import { cn } from '@/lib/utils/cn';
import { StatusBadge, TypeBadge } from './badges';
import { HolidayDetailDialog } from './holiday-detail-dialog';

export function HolidayTable({ holidays, longBreaks, showObservancesDefault = false }: { holidays: Holiday[]; longBreaks: LongBreak[]; showObservancesDefault?: boolean }) {
  const t = useTranslations();
  const locale = useLocale();
  const [selected, setSelected] = useState<Holiday | null>(null);
  const [filter, setFilter] = useState<'dayoff' | 'all'>(showObservancesDefault ? 'all' : 'dayoff');
  const rows = holidays.filter((h) => h.date && (filter === 'all' || h.isDayOff || h.isWorkdayOverride));
  const breakOf = (d: string) => longBreaks.find((b) => b.start <= d && d <= b.end);
  return (
    <div>
      <div className="mb-2 flex gap-1 text-sm" role="tablist">
        {(['dayoff', 'all'] as const).map((f) => (
          <button key={f} role="tab" aria-selected={filter === f} onClick={() => setFilter(f)} className={cn('rounded-md px-2 py-1', filter === f ? 'bg-secondary text-secondary-foreground' : 'hover:bg-muted')}>
            {f === 'dayoff' ? t('table.filterDayOff') : t('table.filterObservance')}
          </button>
        ))}
      </div>
      <Table>
        <THead>
          <TR>
            <TH>{t('table.date')}</TH>
            <TH>{t('table.weekday')}</TH>
            <TH>{t('table.name')}</TH>
            <TH className="hidden md:table-cell">{t('table.nameEn')}</TH>
            <TH>{t('table.type')}</TH>
            <TH className="hidden lg:table-cell">{t('table.period')}</TH>
            <TH className="hidden sm:table-cell">{t('table.substitute')}</TH>
            <TH>{t('table.status')}</TH>
            <TH><span className="sr-only">{t('table.detail')}</span></TH>
          </TR>
        </THead>
        <TBody>
          {rows.length === 0 && (
            <TR><TD colSpan={9} className="py-6 text-center text-muted-foreground">{t('table.empty')}</TD></TR>
          )}
          {rows.map((h) => {
            const b = h.isDayOff ? breakOf(h.date!) : undefined;
            const wd = new Date(h.date! + 'T12:00:00Z').getUTCDay();
            return (
              <TR key={h.id} className={cn(h.isWorkdayOverride && 'bg-workday-bg/40', h.isMainDay && 'bg-holiday-bg/50 font-semibold')}>
                <TD className="whitespace-nowrap font-medium tabular-nums">{formatDate(locale, h.date!, { month: 'short', day: 'numeric' })}</TD>
                <TD className={cn('whitespace-nowrap', wd === 0 ? 'text-sunday' : wd === 6 ? 'text-saturday' : '')}>{formatWeekday(locale, h.date!)}</TD>
                <TD>
                  <button onClick={() => setSelected(h)} className="text-start font-medium hover:underline">{holidayName(h, locale)}</button>
                  {h.isMainDay && <span className="ms-1.5 rounded bg-holiday px-1.5 py-0.5 text-[11px] font-semibold text-white">{t('calendar.mainDay')}</span>}
                  {!h.isNational && h.subdivisions && <span className="ms-1 text-xs text-muted-foreground">({h.subdivisions.slice(0, 3).join(', ')}{h.subdivisions.length > 3 ? '…' : ''})</span>}
                </TD>
                <TD className="hidden text-muted-foreground md:table-cell">{h.nameEn}</TD>
                <TD><TypeBadge type={h.type} /></TD>
                <TD className="hidden whitespace-nowrap text-xs text-muted-foreground lg:table-cell">
                  {b ? `${formatMonthDay(locale, b.start)} – ${formatMonthDay(locale, b.end)} (${t('stats.days', { count: b.days })})` : ''}
                </TD>
                <TD className="hidden sm:table-cell">{h.isSubstitute ? t('table.yes') : t('table.no')}</TD>
                <TD><StatusBadge status={h.status} /></TD>
                <TD><button onClick={() => setSelected(h)} className="text-sm text-primary hover:underline">{t('table.view')}</button></TD>
              </TR>
            );
          })}
        </TBody>
      </Table>
      <HolidayDetailDialog holiday={selected} onClose={() => setSelected(null)} />
    </div>
  );
}
