export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000').replace(/\/$/, '');

/** 검색엔진 색인 대상 연도 범위 (현재 연도 기준). 그 외 먼 미래 예상 페이지는 noindex */
export const INDEX_YEARS_BEHIND = 1;
export const INDEX_YEARS_AHEAD = 3;

export const ADS_ENABLED = !!process.env.NEXT_PUBLIC_ADSENSE_CLIENT_ID;
export const KAKAO_JS_KEY = process.env.NEXT_PUBLIC_KAKAO_JS_KEY || '';
