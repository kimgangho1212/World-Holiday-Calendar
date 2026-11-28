import type { Metadata } from 'next';
import { DEFAULT_LOCALE, LOCALES } from '@/i18n/locales';
import { SITE_URL } from './site';

/** 언어별 URL (기본 언어 한국어는 접두사 없음) */
export function localizedPath(locale: string, path: string): string {
  const p = path === '/' ? '' : path;
  return locale === DEFAULT_LOCALE ? p || '/' : `/${locale}${p}`;
}

/** canonical + hreflang */
export function alternatesFor(locale: string, path: string): Metadata['alternates'] {
  const languages: Record<string, string> = {};
  for (const l of LOCALES) languages[l] = `${SITE_URL}${localizedPath(l, path)}`;
  languages['x-default'] = `${SITE_URL}${localizedPath(DEFAULT_LOCALE, path)}`;
  return { canonical: `${SITE_URL}${localizedPath(locale, path)}`, languages };
}
