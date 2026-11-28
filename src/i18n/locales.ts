export const LOCALES = ['ko', 'en', 'zh-CN', 'zh-TW', 'ja', 'fr', 'de', 'es', 'vi', 'th', 'ar'] as const;
export type AppLocale = (typeof LOCALES)[number];
export const DEFAULT_LOCALE: AppLocale = 'ko';
export const RTL_LOCALES: AppLocale[] = ['ar'];

export const LOCALE_LABELS: Record<AppLocale, string> = {
  ko: '한국어',
  en: 'English',
  'zh-CN': '简体中文',
  'zh-TW': '繁體中文',
  ja: '日本語',
  fr: 'Français',
  de: 'Deutsch',
  es: 'Español',
  vi: 'Tiếng Việt',
  th: 'ไทย',
  ar: 'العربية',
};

/** Intl API 용 BCP 47 태그 */
export const INTL_LOCALE: Record<AppLocale, string> = {
  ko: 'ko-KR', en: 'en-US', 'zh-CN': 'zh-Hans-CN', 'zh-TW': 'zh-Hant-TW', ja: 'ja-JP', fr: 'fr-FR', de: 'de-DE', es: 'es-ES', vi: 'vi-VN', th: 'th-TH-u-ca-gregory', ar: 'ar-u-nu-latn',
};

export function isAppLocale(v: string): v is AppLocale {
  return (LOCALES as readonly string[]).includes(v);
}
