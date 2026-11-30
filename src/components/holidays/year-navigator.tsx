'use client';
import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight, RotateCcw } from 'lucide-react';
import { Link, useRouter } from '@/i18n/navigation';
import { cn } from '@/lib/utils/cn';

interface Props {
  year: number;
  min: number;
  max: number;
  current: number;
  /** 예: '/holidays/kr' → '/holidays/kr/2027' */
  basePath: string;
  query?: string;
}

export function YearNavigator({ year, min, max, current, basePath, query = '' }: Props) {
  const t = useTranslations('year');
  const router = useRouter();
  const [input, setInput] = useState(String(year));
  const [error, setError] = useState(false);
  const href = (y: number) => `${basePath}/${y}${query}`;
  const clamp = (y: number) => Math.min(max, Math.max(min, y));
  const jump = (delta: number, label: string, Icon?: React.ComponentType<{ className?: string }>) => {
    const target = clamp(year + delta);
    const disabled = target === year;
    return (
      <Link
        href={href(target)}
        aria-label={label}
        title={label}
        aria-disabled={disabled}
        tabIndex={disabled ? -1 : undefined}
        className={cn('inline-flex h-9 min-w-9 items-center justify-center gap-1 rounded-lg px-2 text-xs font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground', disabled && 'pointer-events-none opacity-35')}
      >
        {Icon ? <Icon className="size-4 rtl:rotate-180" /> : null}
        <span className={Icon ? 'hidden sm:inline' : ''}>{label}</span>
      </Link>
    );
  };
  const decades = Array.from({ length: Math.floor((max - min) / 10) + 1 }, (_, i) => min + i * 10);
  return (
    <div className="no-print flex flex-col gap-2">
      <div className="flex flex-wrap items-center gap-2">
        <div className="inline-flex max-w-full items-center gap-0.5 rounded-xl border border-border bg-card p-1 shadow-soft">
          <span className="hidden sm:contents">{jump(-100, t('prev100'))}</span>
          {jump(-10, t('prev10'), ChevronsLeft)}
          {jump(-1, t('prev'), ChevronLeft)}
          <span className="mx-1 rounded-lg bg-muted px-3 py-1 text-lg font-extrabold tracking-tight tabular-nums sm:text-xl" aria-live="polite">{t('yearSuffix', { year })}</span>
          {jump(1, t('next'), ChevronRight)}
          {jump(10, t('next10'), ChevronsRight)}
          <span className="hidden sm:contents">{jump(100, t('next100'))}</span>
        </div>
        {year !== current && (
          <Link href={href(current)} className="inline-flex h-9 items-center gap-1 rounded-lg bg-primary px-3 text-xs font-medium text-primary-foreground shadow-soft">
            <RotateCcw className="size-3.5" /> {t('thisYear')}
          </Link>
        )}
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <form
          className="flex items-center gap-1"
          onSubmit={(e) => {
            e.preventDefault();
            const y = Number(input);
            if (!Number.isInteger(y) || y < min || y > max) return setError(true);
            setError(false);
            router.push(href(y));
          }}
        >
          <label className="sr-only" htmlFor="year-input">{t('input')}</label>
          <input id="year-input" type="number" inputMode="numeric" min={min} max={max} value={input} onChange={(e) => setInput(e.target.value)} className="h-9 w-24 rounded-lg border border-border bg-card px-2.5 text-sm tabular-nums" aria-describedby="year-range" aria-invalid={error} />
          <button type="submit" className="h-9 rounded-lg border border-border bg-card px-3 text-xs font-medium transition-colors hover:bg-muted">{t('go')}</button>
        </form>
        <label className="sr-only" htmlFor="year-select">{t('select')}</label>
        <select
          id="year-select"
          className="h-9 rounded-lg border border-border bg-card px-2 text-sm tabular-nums"
          value={Math.floor((year - min) / 10) * 10 + min}
          onChange={(e) => router.push(href(Number(e.target.value)))}
          aria-label={t('select')}
        >
          {decades.map((d) => (
            <option key={d} value={d}>{d} – {Math.min(max, d + 9)}</option>
          ))}
        </select>
        <span id="year-range" className={cn('text-xs', error ? 'text-holiday' : 'text-muted-foreground')}>
          {error ? t('outOfRange', { min, max }) : t('range', { min, max })}
        </span>
      </div>
    </div>
  );
}
