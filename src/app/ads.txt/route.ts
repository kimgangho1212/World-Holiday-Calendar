import { ADS_ENABLED, ADSENSE_CLIENT_ID } from '@/lib/site';

/**
 * /ads.txt — 이 사이트의 광고를 팔 수 있는 판매자를 밝히는 파일 (애드센스 필수).
 * 게시자 ID가 설정되면 구글 줄을 출력한다. f08c47fec0942fa0 은 구글의 고정 인증 ID.
 */
export function GET() {
  const headers = { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'public, max-age=3600' };
  if (!ADS_ENABLED) return new Response('# advertising not configured\n', { status: 404, headers });
  const pub = ADSENSE_CLIENT_ID.replace(/^ca-/, '');
  return new Response(`google.com, ${pub}, DIRECT, f08c47fec0942fa0\n`, { headers });
}
