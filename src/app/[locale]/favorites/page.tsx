import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { FavoritesView } from '@/components/tools/favorites-view';
import { currentYear } from '@/lib/calendar/year-range';
import { isSupabaseConfigured } from '@/lib/supabase/config';

export async function generateMetadata({ params }: PageProps<'/[locale]/favorites'>): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'favorites' });
  return { title: t('title'), robots: { index: false } };
}

export default async function FavoritesPage({ params }: PageProps<'/[locale]/favorites'>) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('favorites');
  return (
    <div className="space-y-4">
      <header>
        <h1 className="text-2xl font-bold">{t('title')}</h1>
        <p className="mt-1 text-sm text-muted-foreground">{t('description')}</p>
        <p className="mt-1 text-xs text-muted-foreground">{isSupabaseConfigured() ? t('syncedNote') : t('localNote')}</p>
      </header>
      <FavoritesView year={currentYear()} />
    </div>
  );
}
