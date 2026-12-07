import { getRequestConfig } from 'next-intl/server';
import { hasLocale } from 'next-intl';
import { routing } from './routing';
import { getSiteContent } from '@/lib/content/store';
import { applyMessageOverrides } from '@/lib/content/apply';

export default getRequestConfig(async ({ requestLocale }) => {
  const requested = await requestLocale;
  const locale = hasLocale(routing.locales, requested) ? requested : routing.defaultLocale;
  const messages = (await import(`../../messages/${locale}.json`)).default;
  const fallback = locale === 'en' ? messages : (await import('../../messages/en.json')).default;
  // 관리자 페이지에서 고친 문구를 덮어쓴다
  const content = await getSiteContent();
  return {
    locale,
    messages: applyMessageOverrides(deepMerge(fallback, messages), content.messages[locale]),
    timeZone: 'Asia/Seoul',
    onError: () => {},
    getMessageFallback: ({ key }) => key,
  };
});

function deepMerge<T extends Record<string, unknown>>(base: T, over: T): T {
  const out: Record<string, unknown> = { ...base };
  for (const [k, v] of Object.entries(over)) {
    out[k] = v && typeof v === 'object' && !Array.isArray(v) && typeof base[k] === 'object' ? deepMerge(base[k] as Record<string, unknown>, v as Record<string, unknown>) : v;
  }
  return out as T;
}
