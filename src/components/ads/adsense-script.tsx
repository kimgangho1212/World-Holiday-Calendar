import Script from 'next/script';
import { adsenseActive } from '@/lib/content/ads';

/**
 * 애드센스 기본 스크립트 (사이트 전체에 한 번).
 * 관리자 페이지에서 '광고 전체 켜기' + 게시자 ID 가 있을 때만 들어간다.
 * EEA 등 방문자 동의 화면은 애드센스 '개인 정보 보호 및 메시지'(구글 인증 CMP)에서 켠다.
 */
export async function AdSenseScript() {
  const client = await adsenseActive();
  if (!client) return null;
  return (
    <Script
      id="adsbygoogle-init"
      async
      strategy="afterInteractive"
      crossOrigin="anonymous"
      src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${client}`}
    />
  );
}
