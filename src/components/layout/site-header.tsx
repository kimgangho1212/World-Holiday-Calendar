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
    <header className="sticky top-0 z-40 border-b border-border/70 bg-card/80 backdrop-blur-xl backdrop-saturate-150">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:start-2 focus:top-2 focus:rounded focus:bg-primary focus:px-3 focus:py-1 focus:text-white">
        {t('nav.skipToContent')}
      </a>
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-3 px-4">
        <Link href="/" className="flex shrink-0 items-center gap-2" aria-label={t('site.name')}>
          <Logo />
          <span className="flex flex-col leading-tight">
            <span className="text-sm font-extrabold tracking-tight sm:text-base">{t('site.name')}</span>
            <span className="hidden text-xs text-muted-foreground sm:block">{t('site.slogan')}</span>
          </span>
        </Link>
        <nav className="ms-4 hidden items-center gap-1 lg:flex" aria-label={t('nav.mainNav')}>
          {items.map(({ key, href }) => (
            <Link key={key} href={href} className="whitespace-nowrap rounded-full px-2.5 py-2 text-sm font-medium text-muted-foreground transition-colors duration-200 hover:bg-primary-soft hover:text-primary">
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
          <Link href="/favorites" className="hidden size-9 items-center justify-center rounded-full border border-border bg-card transition-colors hover:border-primary hover:text-primary sm:inline-flex" aria-label={t('nav.favorites')}>
            <Heart className="size-4" />
          </Link>
          <Link href="/login" className="hidden h-9 items-center gap-1.5 whitespace-nowrap rounded-full bg-foreground px-4 text-sm font-medium text-background transition-opacity hover:opacity-90 sm:inline-flex">
            <LogIn className="size-4" /> {t('nav.login')}
          </Link>
          <MobileMenu year={year} authLink={{ href: '/login', label: t('nav.login') }} />
        </div>
      </div>
    </header>
  );
}
