import Script from 'next/script';
import { ADS_ENABLED, ADSENSE_CLIENT_ID } from '@/lib/site';

/**
 * 애드센스 기본 스크립트 (사이트 전체에 한 번).
 * - 승인 심사·자동 광고·광고 슬롯 모두 이 스크립트를 사용한다.
 * - 유럽(EEA)·영국·스위스 방문자의 동의 화면은 애드센스 '개인 정보 보호 및 메시지'(구글 인증 CMP)에서 켜면
 *   이 스크립트가 알아서 띄우므로 별도 쿠키 배너 코드는 두지 않는다.
 */
export function AdSenseScript() {
  if (!ADS_ENABLED) return null;
  return (
    <Script
      id="adsbygoogle-init"
      async
      strategy="afterInteractive"
      crossOrigin="anonymous"
      src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ADSENSE_CLIENT_ID}`}
    />
  );
}
