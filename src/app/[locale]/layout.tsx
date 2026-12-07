import type { Metadata, Viewport } from 'next';
import { notFound } from 'next/navigation';
import { hasLocale, NextIntlClientProvider } from 'next-intl';
import { getMessages, getTranslations, setRequestLocale } from 'next-intl/server';
import { routing } from '@/i18n/routing';
import { RTL_LOCALES, type AppLocale } from '@/i18n/locales';
import { Providers } from '@/components/providers';
import { SiteHeader } from '@/components/layout/site-header';
import { SiteFooter } from '@/components/layout/site-footer';
import { BottomNav } from '@/components/layout/bottom-nav';
import { SITE_URL } from '@/lib/site';
import { adsenseClient } from '@/lib/content/ads';
import { AdSenseScript } from '@/components/ads/adsense-script';
import { AdUnit } from '@/components/ads/ad-unit';
import { alternatesFor } from '@/lib/seo';
import '../globals.css';

const NOTO: Partial<Record<AppLocale, string>> = {
  'zh-CN': 'Noto+Sans+SC', 'zh-TW': 'Noto+Sans+TC', ja: 'Noto+Sans+JP', th: 'Noto+Sans+Thai', ar: 'Noto+Sans+Arabic', vi: 'Noto+Sans',
};

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: [{ media: '(prefers-color-scheme: light)', color: '#2563EB' }, { media: '(prefers-color-scheme: dark)', color: '#0b1220' }],
};

export async function generateMetadata({ params }: LayoutProps<'/[locale]'>): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'site' });
  const adsClient = await adsenseClient();
  return {
    metadataBase: new URL(SITE_URL),
    title: { default: `${t('name')} | ${t('slogan')}`, template: `%s | ${t('name')}` },
    description: t('description'),
    applicationName: 'World Holiday Calendar',
    openGraph: { type: 'website', siteName: t('name'), title: t('name'), description: t('description'), locale },
    twitter: { card: 'summary_large_image' },
    alternates: alternatesFor(locale, '/'),
    icons: { icon: '/icon.svg' },
    // 애드센스 사이트 소유 확인용 메타 태그
    ...(adsClient ? { other: { 'google-adsense-account': adsClient } } : {}),
  };
}

export default async function LocaleLayout({ children, params }: LayoutProps<'/[locale]'>) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  const messages = await getMessages();
  const font = NOTO[locale as AppLocale];
  return (
    <html lang={locale} dir={RTL_LOCALES.includes(locale as AppLocale) ? 'rtl' : 'ltr'} suppressHydrationWarning>
      <head>
        {font && (
          <>
            <link rel="preconnect" href="https://fonts.googleapis.com" />
            <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
            <link rel="stylesheet" href={`https://fonts.googleapis.com/css2?family=${font}:wght@400;500;700&display=swap`} />
          </>
        )}
      </head>
      <body className="min-h-dvh antialiased">
        <NextIntlClientProvider messages={messages}>
          <Providers>
            <SiteHeader />
            <main id="main" className="mx-auto w-full max-w-7xl px-4 py-6">
              {children}
            </main>
            <AdUnit placement="footer" className="max-w-7xl px-4" />
            <SiteFooter />
            <BottomNav />
          </Providers>
        </NextIntlClientProvider>
        <AdSenseScript />
      </body>
    </html>
  );
}
