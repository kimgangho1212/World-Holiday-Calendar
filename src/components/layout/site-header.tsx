import { getTranslations } from 'next-intl/server';
import { Heart, LogIn } from 'lucide-react';
import { Link } from '@/i18n/navigation';
import { currentYear } from '@/lib/calendar/year-range';
import { Logo } from './logo';
import { navItems, PRIMARY_KEYS } from './nav-items';
import { LanguageSwitcher, ThemeToggle } from './header-controls';
import { MobileMenu } from './mobile-menu';
import { MoreMenu } from './more-menu';
import { SearchDialog } from '@/components/search/search-dialog';

export async function SiteHeader() {
  const t = await getTranslations();
  const year = currentYear();
  const items = navItems(year).filter((i) => (PRIMARY_KEYS as readonly string[]).includes(i.key));
  return (
    <header className="sticky top-0 z-40 border-b border-border/70 bg-card/80 backdrop-blur-xl supports-[backdrop-filter]:bg-card/70">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:start-2 focus:top-2 focus:rounded focus:bg-primary focus:px-3 focus:py-1 focus:text-primary-foreground">
        {t('nav.skipToContent')}
      </a>
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-3 px-4">
        <Link href="/" className="flex shrink-0 items-center gap-2" aria-label={t('site.name')}>
          <Logo className="size-9" />
          <span className="flex flex-col leading-tight">
            <span className="text-sm font-bold tracking-tight sm:text-base">{t('site.name')}</span>
            <span className="hidden text-[11px] text-muted-foreground sm:block">{t('site.slogan')}</span>
          </span>
        </Link>
        <nav className="ms-4 hidden items-center gap-0.5 lg:flex" aria-label={t('nav.mainNav')}>
          {items.map(({ key, href }) => (
            <Link key={key} href={href} className="rounded-full px-3 py-1.5 text-sm font-medium text-foreground/80 transition-colors hover:bg-muted hover:text-foreground">
              {t(`nav.${key}`)}
            </Link>
          ))}
          <MoreMenu year={year} />
        </nav>
        <div className="ms-auto flex items-center gap-2">
          <SearchDialog />
          <div className="hidden items-center gap-2 md:flex">
            <LanguageSwitcher compact />
            <ThemeToggle />
          </div>
          <Link href="/favorites" className="hidden size-8 items-center justify-center rounded-full border border-border bg-card transition-colors hover:bg-muted sm:inline-flex" aria-label={t('nav.favorites')}>
            <Heart className="size-4" />
          </Link>
          <Link href="/login" className="hidden h-8 items-center gap-1.5 rounded-full bg-foreground px-3.5 text-sm font-medium text-background transition-opacity hover:opacity-85 sm:inline-flex">
            <LogIn className="size-4" /> {t('nav.login')}
          </Link>
          <MobileMenu year={year} authLink={{ href: '/login', label: t('nav.login') }} />
        </div>
      </div>
    </header>
  );
}
