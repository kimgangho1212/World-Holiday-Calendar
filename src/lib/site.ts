export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000').replace(/\/$/, '');

/** 검색엔진 색인 대상 연도 범위 (현재 연도 기준). 그 외 먼 미래 예상 페이지는 noindex */
export const INDEX_YEARS_BEHIND = 1;
export const INDEX_YEARS_AHEAD = 3;

/**
 * 구글 애드센스 — 게시자 ID(ca-pub-로 시작)를 환경변수에 넣으면 광고 스크립트·ads.txt·광고 슬롯이 켜진다.
 * 값이 없으면 광고 관련 코드는 아무것도 출력하지 않는다.
 */
export const ADSENSE_CLIENT_ID = (process.env.NEXT_PUBLIC_ADSENSE_CLIENT_ID || '').trim();
export const ADS_ENABLED = /^ca-pub-\d{10,20}$/.test(ADSENSE_CLIENT_ID);
/** 광고 단위(슬롯) ID — 애드센스에서 '디스플레이 광고' 단위를 만들면 나오는 숫자. 없으면 자동 광고만 사용 */
export const ADSENSE_SLOTS = {
  content: (process.env.NEXT_PUBLIC_ADSENSE_SLOT_CONTENT || '').trim(),
  footer: (process.env.NEXT_PUBLIC_ADSENSE_SLOT_FOOTER || '').trim(),
} as const;
/** 문의용 이메일 (애드센스 승인 시 연락처 페이지에 표시) */
export const CONTACT_EMAIL = (process.env.NEXT_PUBLIC_CONTACT_EMAIL || '').trim();
export const KAKAO_JS_KEY = process.env.NEXT_PUBLIC_KAKAO_JS_KEY || '';
