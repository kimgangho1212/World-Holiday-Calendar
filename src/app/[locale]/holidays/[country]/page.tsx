import { notFound } from 'next/navigation';
import { redirect } from '@/i18n/navigation';
import { getCountry } from '@/lib/countries';
import { currentYear } from '@/lib/calendar/year-range';

/** /holidays/kr → /holidays/kr/{현재 연도} */
export default async function CountryIndex({ params }: { params: Promise<{ locale: string; country: string }> }) {
  const { locale, country } = await params;
  const c = getCountry(country);
  if (!c) notFound();
  redirect({ href: `/holidays/${c.code.toLowerCase()}/${currentYear()}`, locale });
}
