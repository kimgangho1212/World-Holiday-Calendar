import { getTranslations } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import { Logo } from './logo';

export async function SiteFooter() {
  const t = await getTranslations();
  return (
    <footer className="mt-20 border-t border-border bg-card pb-20 lg:pb-0">
      <div className="mx-auto grid max-w-7xl gap-6 px-4 py-10 text-sm text-muted-foreground sm:grid-cols-2 sm:items-center">
        <div className="flex items-start gap-3">
          <Logo className="size-9 shrink-0" />
          <div>
          <p className="font-semibold text-foreground">
            {t('site.name')} · {t('site.nameEn')} ({t('site.short')})
          </p>
          <p className="mt-1 leading-relaxed">{t('common.footerNote')}</p>
          </div>
        </div>
        <div className="flex flex-wrap gap-x-4 gap-y-2 sm:justify-end">
          <Link href="/about" className="rounded py-1 transition-colors hover:text-foreground">{t('nav.about')}</Link>
          <Link href="/holidays" className="rounded py-1 transition-colors hover:text-foreground">{t('nav.world')}</Link>
          <Link href="/today" className="rounded py-1 transition-colors hover:text-foreground">{t('nav.today')}</Link>
          <a href="https://date.nager.at" className="rounded py-1 transition-colors hover:text-foreground" rel="noopener noreferrer" target="_blank">Nager.Date</a>
          <a href="https://github.com/commenthol/date-holidays" className="rounded py-1 transition-colors hover:text-foreground" rel="noopener noreferrer" target="_blank">date-holidays</a>
        </div>
      </div>
    </footer>
  );
}
