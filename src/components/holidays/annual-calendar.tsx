'use client';
import { useMemo, useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { monthGrid, type ISODate, type Weekday } from '@/lib/calendar/gregorian';
import { formatDate, formatMonthDay, holidayName, monthName, weekdayNames } from '@/lib/format';
import type { Holiday } from '@/lib/holidays/types';
import { cn } from '@/lib/utils/cn';
import { dayCellClass } from './day-style';
import { HolidayDetailDialog } from './holiday-detail-dialog';

interface Props {
  year: number;
  holidays: Holiday[];
  weekend: Weekday[];
  today: ISODate;
  weekStartsOn?: Weekday;
  initialView?: 'year' | 'month';
  initialMonth?: number;
  highlight?: ISODate[];
}

export function AnnualCalendar({ year, holidays, weekend, today, weekStartsOn = 0, initialView = 'year', initialMonth, highlight }: Props) {
  const t = useTranslations('calendar');
  const locale = useLocale();
  const [view, setView] = useState<'year' | 'month'>(initialView);
  const [month, setMonth] = useState(initialMonth ?? (today.startsWith(String(year)) ? Number(today.slice(5, 7)) : 1));
  const [selected, setSelected] = useState<Holiday | null>(null);
  const byDate = useMemo(() => {
    const m = new Map<string, Holiday[]>();
    for (const h of holidays) if (h.date) m.set(h.date, [...(m.get(h.date) ?? []), h]);
    return m;
  }, [holidays]);
  const hl = useMemo(() => new Set(highlight ?? []), [highlight]);
  const names = weekdayNames(locale, 'narrow');
  const order = Array.from({ length: 7 }, (_, i) => ((weekStartsOn + i) % 7) as Weekday);

  const renderMonth = (m: number, large?: boolean) => {
    const grid = monthGrid(year, m, weekStartsOn);
    const monthHolidays = holidays.filter((h) => h.date?.slice(5, 7) === String(m).padStart(2, '0'));
    return (
      <section className={cn('print-break surface h-full p-4', !large && 'lift')} aria-label={monthName(locale, m)}>
        <h3 className="mb-3 flex items-center justify-between text-sm font-bold">
          {monthName(locale, m)}
          {monthHolidays.some((h) => h.isDayOff) && (
            <span className="rounded-full bg-holiday-bg px-2 py-0.5 text-[11px] font-semibold text-holiday">{monthHolidays.filter((h) => h.isDayOff).length}</span>
          )}
        </h3>
        <table className="w-full table-fixed border-collapse text-center text-xs" role="grid">
          <thead>
            <tr>
              {order.map((wd) => (
                <th key={wd} scope="col" className={cn('pb-1 font-medium', weekend.includes(wd) ? (wd === 6 ? 'text-saturday' : 'text-sunday') : 'text-muted-foreground')}>
                  {names[wd]}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {grid.map((week, wi) => (
              <tr key={wi}>
                {week.map((d, di) => {
                  if (!d) return <td key={di} />;
                  const list = byDate.get(d) ?? [];
                  const s = dayCellClass(d, list, weekend);
                  const label = list.map((h) => holidayName(h, locale)).join(', ');
                  const clickable = list.length > 0;
                  return (
                    <td key={di} className="p-0.5 align-top">
                      <button
                        type="button"
                        disabled={!clickable}
                        onClick={() => clickable && setSelected(list.find((h) => h.isDayOff) ?? list[0])}
                        title={label || undefined}
                        aria-label={`${formatMonthDay(locale, d)}${label ? ` — ${label}` : ''}`}
                        className={cn(
                          'relative flex w-full flex-col items-center rounded-md border border-transparent',
                          large ? 'min-h-20 p-1.5 text-sm' : 'h-8 justify-center',
                          s.cell,
                          s.dashed && 'border-dashed border-current',
                          d === today && 'bg-primary-soft ring-2 ring-primary',
                          hl.has(d) && 'outline outline-2 outline-substitute-accent',
                          clickable ? 'cursor-pointer transition-[filter,transform] duration-150 hover:scale-105 hover:brightness-95' : 'cursor-default',
                        )}
                      >
                        <span className={cn(s.text, d === today && 'font-bold')}>{Number(d.slice(8))}</span>
                        {s.marker && <span className="absolute end-0.5 top-0 text-[9px] leading-none">{s.marker}</span>}
                        {large && list.length > 0 && (
                          <span className="mt-0.5 line-clamp-2 w-full text-start text-[11px] leading-tight">{label}</span>
                        )}
                      </button>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
        {!large && monthHolidays.length > 0 && (
          <ul className="mt-3 space-y-1 border-t border-border pt-2 text-xs leading-snug">
            {monthHolidays.slice(0, 6).map((h) => (
              <li key={h.id}>
                <button type="button" onClick={() => setSelected(h)} className="flex w-full gap-1 rounded px-1 py-0.5 text-start transition-colors hover:bg-muted">
                  <span className="w-10 shrink-0 text-muted-foreground">{formatDate(locale, h.date!, { day: 'numeric' })}</span>
                  <span className={cn('truncate', h.isWorkdayOverride ? 'text-workday' : h.isDayOff ? 'text-holiday' : 'text-observance')}>{holidayName(h, locale)}</span>
                </button>
              </li>
            ))}
            {monthHolidays.length > 6 && <li className="text-muted-foreground">+{monthHolidays.length - 6}</li>}
          </ul>
        )}
      </section>
    );
  };

  return (
    <div>
      <div className="no-print mb-3 flex flex-wrap items-center gap-2">
        <div role="tablist" className="inline-flex rounded-full border border-border bg-muted p-1">
          {(['year', 'month'] as const).map((v) => (
            <button key={v} role="tab" aria-selected={view === v} onClick={() => setView(v)} className={cn('min-h-9 rounded-full px-4 text-sm font-medium transition-colors duration-200', view === v ? 'bg-card text-primary shadow-soft' : 'text-muted-foreground hover:text-foreground')}>
              {v === 'year' ? t('annual') : t('monthly')}
            </button>
          ))}
        </div>
        {view === 'month' && (
          <div className="inline-flex items-center gap-1">
            <button onClick={() => setMonth((m) => Math.max(1, m - 1))} disabled={month === 1} aria-label={t('prevMonth')} className="rounded-md border border-border p-1.5 disabled:opacity-40 rtl:rotate-180"><ChevronLeft className="size-4" /></button>
            <select value={month} onChange={(e) => setMonth(Number(e.target.value))} className="h-8 rounded-md border border-border bg-card px-2 text-sm" aria-label={t('prevMonth')}>
              {Array.from({ length: 12 }, (_, i) => <option key={i} value={i + 1}>{monthName(locale, i + 1)}</option>)}
            </select>
            <button onClick={() => setMonth((m) => Math.min(12, m + 1))} disabled={month === 12} aria-label={t('nextMonth')} className="rounded-md border border-border p-1.5 disabled:opacity-40 rtl:rotate-180"><ChevronRight className="size-4" /></button>
          </div>
        )}
        {view === 'year' && (
          <div className="inline-flex flex-wrap gap-1" aria-label={t('monthly')}>
            {Array.from({ length: 12 }, (_, i) => (
              <button key={i} onClick={() => { setMonth(i + 1); setView('month'); }} className="rounded-full px-2.5 py-1 text-xs font-medium text-muted-foreground transition-colors hover:bg-primary-soft hover:text-primary">
                {monthName(locale, i + 1, 'short')}
              </button>
            ))}
          </div>
        )}
      </div>
      {view === 'year' ? (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {Array.from({ length: 12 }, (_, i) => <div key={i}>{renderMonth(i + 1)}</div>)}
        </div>
      ) : (
        renderMonth(month, true)
      )}
      <Legend />
      <HolidayDetailDialog holiday={selected} onClose={() => setSelected(null)} />
    </div>
  );
}

export function Legend() {
  const t = useTranslations('calendar');
  const items = [
    ['', t('weekday')],
    ['text-saturday', t('saturday')],
    ['text-sunday', t('sunday')],
    ['bg-holiday-bg text-holiday', t('publicHoliday')],
    ['bg-substitute-bg text-substitute', t('substitute')],
    ['bg-temporary-bg text-temporary', t('temporary')],
    ['bg-workday-bg text-workday', t('workday')],
    ['text-observance underline decoration-observance decoration-2', t('observance')],
    ['border border-dashed border-foreground', t('expected')],
  ];
  return (
    <div className="surface mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 px-4 py-3 text-xs" aria-label={t('legend')}>
      <span className="font-semibold">{t('legend')}</span>
      {items.map(([cls, label]) => (
        <span key={label} className="inline-flex items-center gap-1.5">
          <span className={cn('inline-flex size-5 items-center justify-center rounded text-[10px]', cls)}>15</span>
          {label}
        </span>
      ))}
    </div>
  );
}
