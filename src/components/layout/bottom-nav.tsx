import { getTranslations } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import { currentYear } from '@/lib/calendar/year-range';
import { BOTTOM_KEYS, navItems } from './nav-items';

/** 모바일 하단 내비게이션 (주요 메뉴) — 나머지는 햄버거 메뉴 */
export async function BottomNav() {
  const t = await getTranslations('nav');
  const items = navItems(currentYear()).filter((i) => (BOTTOM_KEYS as readonly string[]).includes(i.key));
  const extra = navItems(currentYear()).find((i) => i.key === 'compare')!;
  return (
    <nav aria-label={t('bottomNav')} className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-5 border-t border-border/70 bg-card/85 shadow-[0_-4px_20px_-8px_rgb(11_21_48/0.15)] backdrop-blur-xl pb-[env(safe-area-inset-bottom)] lg:hidden">
      {[...items, extra].map(({ key, href, icon: Icon }) => (
        <Link key={key} href={href} className="flex min-h-14 flex-col items-center justify-center gap-0.5 py-2 text-[11px] font-medium text-muted-foreground transition-colors hover:text-primary">
          <Icon className="size-5" />
          <span className="max-w-full truncate px-1">{t(key)}</span>
        </Link>
      ))}
    </nav>
  );
}
