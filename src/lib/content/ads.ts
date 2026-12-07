import 'server-only';
import { ADSENSE_CLIENT_ID } from '@/lib/site';
import { getSiteContent } from './store';

const CLIENT_RE = /^ca-pub-\d{10,20}$/;

/** 애드센스 게시자 ID: 관리자 페이지 값 > 환경변수. 형식이 틀리면 빈 값 */
export async function adsenseClient(): Promise<string> {
  const c = await getSiteContent();
  const id = c.ads.adsenseClientId || ADSENSE_CLIENT_ID;
  return CLIENT_RE.test(id) ? id : '';
}

/** 애드센스 스크립트를 넣을지: 전체 광고 스위치가 켜져 있고 게시자 ID가 있을 때만 */
export async function adsenseActive(): Promise<string> {
  const c = await getSiteContent();
  if (!c.ads.enabled) return '';
  return adsenseClient();
}
