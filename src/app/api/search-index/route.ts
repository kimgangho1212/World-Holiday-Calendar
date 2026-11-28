import { buildSearchIndex } from '@/lib/search-index';

export const revalidate = 86400;

/** 국가 검색 색인 (지연 로딩: 검색창을 처음 사용할 때 한 번 내려받음) */
export function GET() {
  return Response.json(buildSearchIndex(), { headers: { 'Cache-Control': 'public, max-age=3600, s-maxage=86400' } });
}
