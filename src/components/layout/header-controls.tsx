'use client';
import { useIsClient } from '@/lib/utils/use-is-client';
import { useLocale, useTranslations } from 'next-intl';
import { useTheme } from 'next-themes';
import { Languages, Moon, Sun, Monitor } from 'lucide-react';
import { useTransition } from 'react';
import { usePathname, useRouter } from '@/i18n/navigation';
import { LOCALES, LOCALE_LABELS, type AppLocale } from '@/i18n/locales';

export function LanguageSwitcher({ compact = false }: { compact?: boolean }) {
  const locale = useLocale();
  const t = useTranslations('nav');
  const router = useRouter();
  const pathname = usePathname();
  const [pending, start] = useTransition();
  return (
    <label className="inline-flex items-center gap-1 text-sm">
      <Languages className="size-4 text-muted-foreground" aria-hidden />
      <span className="sr-only">{t('language')}</span>
      <select
        aria-label={t('language')}
        className={`h-9 rounded-full border border-border bg-card px-2 text-sm ${compact ? 'max-w-24' : ''}`}
        value={locale}
        disabled={pending}
        onChange={(e) => {
          const next = e.target.value as AppLocale;
          const search = typeof window !== 'undefined' ? window.location.search : '';
          start(() => {
            // next-intl 이 NEXT_LOCALE 쿠키에 선택 언어를 저장 → 재방문 시 유지
            router.replace(pathname + search, { locale: next });
          });
        }}
      >
        {LOCALES.map((l) => (
          <option key={l} value={l}>
            {LOCALE_LABELS[l]}
          </option>
        ))}
      </select>
    </label>
  );
}

export function ThemeToggle() {
  const { theme, setTheme } = useTheme();
  const t = useTranslations('nav');
  const mounted = useIsClient();
  const order = ['light', 'dark', 'system'] as const;
  const current = mounted ? ((theme as (typeof order)[number]) ?? 'system') : 'system';
  const Icon = current === 'light' ? Sun : current === 'dark' ? Moon : Monitor;
  return (
    <button
      type="button"
      className="inline-flex size-9 items-center justify-center rounded-full border border-border bg-card transition-colors hover:border-primary hover:text-primary"
      onClick={() => setTheme(order[(order.indexOf(current) + 1) % order.length])}
      aria-label={`${t('theme')}: ${t(current)}`}
      title={`${t('theme')}: ${t(current)}`}
    >
      <Icon className="size-4" />
    </button>
  );
}
