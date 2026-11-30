import { getLocale, getTranslations } from 'next-intl/server';
import { CalendarCheck, CalendarClock, CalendarRange, Repeat, Sun, Umbrella } from 'lucide-react';
import { formatMonthDay, holidayName } from '@/lib/format';
import type { YearStats } from '@/lib/holidays/stats';

export async function StatsCards({ stats, showNext }: { stats: YearStats; showNext: boolean }) {
  const t = await getTranslations('stats');
  const locale = await getLocale();
  const next = stats.nextHoliday;
  const cards = [
    { icon: CalendarCheck, label: t('total'), value: t('days', { count: stats.totalHolidayDays }) },
    { icon: Sun, label: t('weekday'), value: t('days', { count: stats.weekdayHolidays }) },
    { icon: Umbrella, label: t('weekend'), value: t('days', { count: stats.weekendHolidays }) },
    { icon: Repeat, label: t('substitute'), value: t('days', { count: stats.substituteDays }) },
    { icon: CalendarRange, label: t('longBreaks'), value: t('times', { count: stats.longBreaks.length }), sub: stats.longBreaks.slice(0, 3).map((b) => `${formatMonthDay(locale, b.start)}–${formatMonthDay(locale, b.end)} (${b.days})`).join(' · ') },
    {
      icon: CalendarClock,
      label: t('nextHoliday'),
      value: !showNext ? '–' : next ? (next.daysUntil === 0 ? t('today') : t('dDay', { days: next.daysUntil })) : t('none'),
      sub: showNext && next ? `${formatMonthDay(locale, next.date)} ${next.holidays.map((h) => holidayName(h, locale)).join(', ')}` : undefined,
    },
  ];
  return (
    <div>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-6">
        {cards.map(({ icon: Icon, label, value, sub }) => (
          <div key={label} className="rounded-2xl border border-border bg-card p-4 shadow-soft">
            <div className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
              <span className="inline-flex size-7 items-center justify-center rounded-lg bg-primary/10 text-primary"><Icon className="size-4" aria-hidden /></span>
              {label}
            </div>
            <div className="mt-2 text-2xl font-bold tracking-tight tabular-nums">{value}</div>
            {sub && <div className="mt-0.5 line-clamp-2 text-[11px] text-muted-foreground">{sub}</div>}
          </div>
        ))}
      </div>
      <p className="mt-2 text-xs text-muted-foreground">
        {t('countNote')}
        {stats.workdayOverrides > 0 && ` · ${t('workdayOverrides')}: ${t('days', { count: stats.workdayOverrides })}`}
      </p>
    </div>
  );
}
