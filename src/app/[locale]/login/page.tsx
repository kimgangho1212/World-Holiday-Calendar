import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { isSupabaseConfigured } from '@/lib/supabase/config';
import { LoginFormLoader } from '@/components/tools/login-form-loader';

export const metadata: Metadata = { robots: { index: false } };

export default async function LoginPage({ params }: PageProps<'/[locale]/login'>) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('auth');
  return (
    <div className="mx-auto max-w-sm space-y-4 py-6">
      <h1 className="text-2xl font-bold">{t('title')}</h1>
      <p className="text-sm text-muted-foreground">{t('noAccountNeeded')}</p>
      {isSupabaseConfigured() ? <LoginFormLoader /> : <p className="rounded-lg bg-muted p-3 text-sm">{t('notConfigured')}</p>}
    </div>
  );
}
