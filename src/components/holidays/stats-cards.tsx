import { getLocale, getTranslations } from 'next-intl/server';
import { CalendarCheck, CalendarClock, CalendarRange, Repeat, Sun, Umbrella } from 'lucide-react';
import { formatMonthDay, holidayName } from '@/lib/format';
import type { YearStats } from '@/lib/holidays/stats';

export async function StatsCards({ stats, showNext }: { stats: YearStats; showNext: boolean }) {
  const t = await getTranslations('stats');
  const locale = await getLocale();
  const next = stats.nextHoliday;
  const cards = [
    { tone: 'bg-primary-soft text-primary', icon: CalendarCheck, label: t('total'), value: t('days', { count: stats.totalHolidayDays }) },
    { tone: 'bg-holiday-bg text-holiday', icon: Sun, label: t('weekday'), value: t('days', { count: stats.weekdayHolidays }) },
    { tone: 'bg-muted text-muted-foreground', icon: Umbrella, label: t('weekend'), value: t('days', { count: stats.weekendHolidays }) },
    { tone: 'bg-substitute-bg text-substitute', icon: Repeat, label: t('substitute'), value: t('days', { count: stats.substituteDays }) },
    { tone: 'bg-temporary-bg text-temporary', icon: CalendarRange, label: t('longBreaks'), value: t('times', { count: stats.longBreaks.length }), sub: stats.longBreaks.slice(0, 3).map((b) => `${formatMonthDay(locale, b.start)}–${formatMonthDay(locale, b.end)} (${b.days})`).join(' · ') },
    {
      tone: 'bg-accent-bg text-accent',
      icon: CalendarClock,
      label: t('nextHoliday'),
      value: !showNext ? '–' : next ? (next.daysUntil === 0 ? t('today') : t('dDay', { days: next.daysUntil })) : t('none'),
      sub: showNext && next ? `${formatMonthDay(locale, next.date)} ${next.holidays.map((h) => holidayName(h, locale)).join(', ')}` : undefined,
    },
  ];
  return (
    <div>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-6">
        {cards.map(({ icon: Icon, label, value, sub, tone }) => (
          <div key={label} className="surface flex flex-col p-4">
            <div className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
              <span className={`flex size-8 items-center justify-center rounded-lg ${tone}`}><Icon className="size-4" aria-hidden /></span>
              {label}
            </div>
            <div className="mt-3 text-2xl font-extrabold tracking-tight tabular-nums">{value}</div>
            {sub && <div className="mt-1 line-clamp-2 text-xs leading-snug text-muted-foreground">{sub}</div>}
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
