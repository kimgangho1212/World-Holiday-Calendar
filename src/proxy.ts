import { NextRequest } from 'next/server';
import createMiddleware from 'next-intl/middleware';
import { createServerClient } from '@supabase/ssr';
import { routing } from './i18n/routing';

const intl = createMiddleware(routing);

/**
 * 1) 언어 라우팅 — 기본 언어는 항상 한국어.
 *    브라우저 언어(Accept-Language)로 자동 전환하지 않고, 사용자가 직접 고른 언어(NEXT_LOCALE 쿠키)만 기억한다.
 * 2) Supabase 로그인 세션 갱신 (Supabase 미설정 시 건너뜀)
 */
export default async function proxy(request: NextRequest) {
  const headers = new Headers(request.headers);
  headers.delete('accept-language');
  const response = intl(new NextRequest(request.url, { headers, method: request.method }));

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (url && key && request.cookies.getAll().some((c) => c.name.startsWith('sb-'))) {
    const sb = createServerClient(url, key, {
      cookies: {
        getAll: () => request.cookies.getAll(),
        setAll: (list) => list.forEach(({ name, value, options }) => response.cookies.set(name, value, options)),
      },
    });
    await sb.auth.getUser();
  }
  return response;
}

export const config = {
  // API, 관리자 페이지(/admin, 언어 구분 없음), 정적 파일, Next 내부 경로, 메타데이터 파일 제외
  matcher: ['/((?!api|auth|admin|_next|_vercel|.*\\..*).*)'],
};
