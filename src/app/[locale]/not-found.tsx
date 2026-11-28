import { getTranslations } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import { CountrySearch } from '@/components/search/country-search';

export default async function NotFound() {
  const t = await getTranslations('common');
  return (
    <div className="mx-auto max-w-xl py-16 text-center">
      <p className="text-5xl font-bold text-primary">404</p>
      <h1 className="mt-4 text-2xl font-bold">{t('notFoundTitle')}</h1>
      <p className="mt-2 text-muted-foreground">{t('notFoundDesc')}</p>
      <div className="mt-6 text-start"><CountrySearch /></div>
      <Link href="/" className="mt-6 inline-block rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground">{t('goHome')}</Link>
    </div>
  );
}
