export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000').replace(/\/$/, '');

/** 검색엔진 색인 대상 연도 범위 (현재 연도 기준). 그 외 먼 미래 예상 페이지는 noindex */
export const INDEX_YEARS_BEHIND = 1;
export const INDEX_YEARS_AHEAD = 3;

/**
 * 구글 애드센스 게시자 ID(ca-pub-…) 기본값. 관리자 페이지 '광고 관리'에서 넣은 값이 있으면 그것을 쓴다.
 * 실제 광고 노출 여부·위치는 관리자 페이지에서 정한다.
 */
export const ADSENSE_CLIENT_ID = (process.env.NEXT_PUBLIC_ADSENSE_CLIENT_ID || '').trim();
/** 문의용 이메일 (애드센스 승인 시 연락처 페이지에 표시) */
export const CONTACT_EMAIL = (process.env.NEXT_PUBLIC_CONTACT_EMAIL || '').trim();
export const KAKAO_JS_KEY = process.env.NEXT_PUBLIC_KAKAO_JS_KEY || '';
