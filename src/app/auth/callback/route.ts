import { NextResponse } from 'next/server';
import { createServerSupabase } from '@/lib/supabase/server';

/** Supabase 이메일 링크 / Google OAuth 콜백 */
export async function GET(req: Request) {
  const url = new URL(req.url);
  const code = url.searchParams.get('code');
  const next = url.searchParams.get('next') ?? '/account';
  const safeNext = next.startsWith('/') && !next.startsWith('//') ? next : '/account';
  if (code) {
    const sb = await createServerSupabase();
    if (sb) {
      const { error } = await sb.auth.exchangeCodeForSession(code);
      if (!error) return NextResponse.redirect(new URL(safeNext, url.origin));
    }
  }
  return NextResponse.redirect(new URL('/login?error=1', url.origin));
}
