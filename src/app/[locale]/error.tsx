'use client';
import { useEffect } from 'react';
import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';

export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  const t = useTranslations('common');
  useEffect(() => {
    console.error(error);
  }, [error]);
  return (
    <div className="mx-auto max-w-xl py-16 text-center">
      <p className="text-5xl font-bold text-holiday">500</p>
      <h1 className="mt-4 text-2xl font-bold">{t('error')}</h1>
      <p className="mt-2 text-muted-foreground">{t('serverError')}</p>
      {error.digest && <p className="mt-2 text-xs text-muted-foreground">ref: {error.digest}</p>}
      <div className="mt-6 flex justify-center gap-3">
        <button onClick={reset} className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground">{t('retryShort')}</button>
        <Link href="/" className="rounded-md border border-border px-4 py-2 text-sm">{t('goHome')}</Link>
      </div>
    </div>
  );
}
