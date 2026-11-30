import { getLocale, getTranslations } from 'next-intl/server';
import { CalendarCheck, CalendarClock, CalendarRange, Repeat, Sun, Umbrella } from 'lucide-react';
import { formatMonthDay, holidayName } from '@/lib/format';
import type { YearStats } from '@/lib/holidays/stats';
import { cn } from '@/lib/utils/cn';

export async function StatsCards({ stats, showNext }: { stats: YearStats; showNext: boolean }) {
  const t = await getTranslations('stats');
  const locale = await getLocale();
  const next = stats.nextHoliday;
  const cards = [
    { tone: 'bg-holiday-bg text-holiday', icon: CalendarCheck, label: t('total'), value: t('days', { count: stats.totalHolidayDays }) },
    { tone: 'bg-primary/10 text-primary', icon: Sun, label: t('weekday'), value: t('days', { count: stats.weekdayHolidays }) },
    { tone: 'bg-muted text-muted-foreground', icon: Umbrella, label: t('weekend'), value: t('days', { count: stats.weekendHolidays }) },
    { tone: 'bg-substitute-bg text-substitute', icon: Repeat, label: t('substitute'), value: t('days', { count: stats.substituteDays }) },
    { tone: 'bg-temporary-bg text-temporary', icon: CalendarRange, label: t('longBreaks'), value: t('times', { count: stats.longBreaks.length }), sub: stats.longBreaks.slice(0, 3).map((b) => `${formatMonthDay(locale, b.start)}–${formatMonthDay(locale, b.end)} (${b.days})`).join(' · ') },
    {
      tone: showNext ? 'bg-white/15 text-white' : 'bg-muted text-muted-foreground',
      featured: showNext,
      icon: CalendarClock,
      label: t('nextHoliday'),
      value: !showNext ? '–' : next ? (next.daysUntil === 0 ? t('today') : t('dDay', { days: next.daysUntil })) : t('none'),
      sub: showNext && next ? `${formatMonthDay(locale, next.date)} ${next.holidays.map((h) => holidayName(h, locale)).join(', ')}` : undefined,
    },
  ];
  return (
    <div>
      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 xl:grid-cols-6">
        {cards.map(({ icon: Icon, label, value, sub, tone, featured }) => (
          <div
            key={label}
            className={cn(
              'flex flex-col rounded-2xl border p-3.5 shadow-soft sm:p-4',
              featured ? 'border-transparent bg-[linear-gradient(135deg,var(--brand-from),var(--brand-via))] text-white' : 'border-border bg-card',
            )}
          >
            <div className={cn('flex items-center gap-2 text-xs font-medium', featured ? 'text-white/85' : 'text-muted-foreground')}>
              <span className={cn('flex size-7 shrink-0 items-center justify-center rounded-lg', tone)}>
                <Icon className="size-4" aria-hidden />
              </span>
              <span className="min-w-0 leading-tight">{label}</span>
            </div>
            <div className="mt-2.5 text-2xl font-extrabold tracking-tight tabular-nums">{value}</div>
            {sub && <div className={cn('mt-1 line-clamp-2 text-[11px] leading-snug', featured ? 'text-white/80' : 'text-muted-foreground')}>{sub}</div>}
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
