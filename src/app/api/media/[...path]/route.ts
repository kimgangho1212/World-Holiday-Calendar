import { readMedia } from '@/lib/content/store';

/**
 * 관리자가 올린 광고 그림 내보내기 (비공개 저장소 → 방문자).
 * 'ads/' 아래 그림 파일만 내보내며, 파일 이름이 매번 달라 오래 캐시해도 안전하다.
 */
export async function GET(_req: Request, ctx: RouteContext<'/api/media/[...path]'>) {
  const { path } = await ctx.params;
  const name = path.join('/');
  if (!/^ads\/[0-9]+-[a-f0-9]{12}\.(png|jpg|gif|webp)$/.test(name)) return new Response('Not found', { status: 404 });
  const file = await readMedia(name);
  if (!file) return new Response('Not found', { status: 404 });
  return new Response(file.body as BodyInit, {
    headers: {
      'Content-Type': file.contentType,
      'Cache-Control': 'public, max-age=31536000, s-maxage=31536000, immutable',
      'X-Content-Type-Options': 'nosniff',
    },
  });
}
