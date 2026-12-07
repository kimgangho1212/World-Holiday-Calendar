import { adsenseClient } from '@/lib/content/ads';

/**
 * /ads.txt — 이 사이트의 광고를 팔 수 있는 판매자를 밝히는 파일 (애드센스 필수).
 * 게시자 ID(관리자 페이지 또는 환경변수)가 있으면 구글 줄을 출력한다. f08c47fec0942fa0 은 구글의 고정 인증 ID.
 * 애드센스 심사 전에도 필요하므로 광고 노출 스위치와 관계없이 출력한다.
 */
export async function GET() {
  const headers = { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'public, max-age=3600' };
  const client = await adsenseClient();
  if (!client) return new Response('# advertising not configured\n', { status: 404, headers });
  const pub = client.replace(/^ca-/, '');
  return new Response(`google.com, ${pub}, DIRECT, f08c47fec0942fa0\n`, { headers });
}
