import { defineRouting } from 'next-intl/routing';
import { DEFAULT_LOCALE, LOCALES } from './locales';

export const routing = defineRouting({
  locales: LOCALES,
  defaultLocale: DEFAULT_LOCALE,
  // 기본 언어(한국어)는 접두사 없이 /holidays/kr/2027, 그 외 언어는 /en/holidays/kr/2027
  localePrefix: 'as-needed',
  // 선택한 언어를 쿠키(NEXT_LOCALE)에 1년간 저장 → 재방문 시 유지
  localeCookie: { maxAge: 60 * 60 * 24 * 365 },
});
