import { getTranslations } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import { Logo } from './logo';

export async function SiteFooter() {
  const t = await getTranslations();
  return (
    <footer className="relative mt-20 overflow-hidden bg-atlas pb-20 text-white/70 lg:pb-0">
      <div className="pointer-events-none absolute inset-0 bg-graticule opacity-60" aria-hidden />
      <div className="relative mx-auto grid max-w-7xl gap-6 px-4 py-10 text-sm sm:grid-cols-2">
        <div className="flex items-start gap-3">
          <Logo className="size-10 shrink-0" />
          <div>
            <p className="font-semibold text-white">
              {t('site.name')} · {t('site.nameEn')} ({t('site.short')})
            </p>
            <p className="mt-1 max-w-md leading-relaxed">{t('common.footerNote')}</p>
          </div>
        </div>
        <div className="flex flex-wrap content-start gap-x-5 gap-y-2 sm:justify-end">
          <Link href="/about" className="hover:text-white">{t('nav.about')}</Link>
          <Link href="/holidays" className="hover:text-white">{t('nav.world')}</Link>
          <Link href="/today" className="hover:text-white">{t('nav.today')}</Link>
          <Link href="/privacy" className="font-medium text-white/90 hover:text-white">{t('nav.privacy')}</Link>
          <Link href="/contact" className="hover:text-white">{t('nav.contact')}</Link>
          <a href="https://date.nager.at" className="hover:text-white" rel="noopener noreferrer" target="_blank">Nager.Date</a>
          <a href="https://github.com/commenthol/date-holidays" className="hover:text-white" rel="noopener noreferrer" target="_blank">date-holidays</a>
        </div>
      </div>
    </footer>
  );
}
