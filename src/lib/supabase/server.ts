import 'server-only';
import { createServerClient } from '@supabase/ssr';
import { createClient } from '@supabase/supabase-js';
import { cookies } from 'next/headers';
import { isServiceRoleConfigured, isSupabaseConfigured, supabaseAnonKey, supabaseUrl } from './config';

/** 로그인 사용자 세션을 사용하는 서버 클라이언트 (RLS 적용) */
export async function createServerSupabase() {
  if (!isSupabaseConfigured()) return null;
  const cookieStore = await cookies();
  return createServerClient(supabaseUrl()!, supabaseAnonKey()!, {
    cookies: {
      getAll: () => cookieStore.getAll(),
      setAll: (list) => {
        try {
          list.forEach(({ name, value, options }) => cookieStore.set(name, value, options));
        } catch {
          // Server Component에서 호출된 경우 쿠키 설정 불가 — proxy에서 세션 갱신
        }
      },
    },
  });
}

/** 공개 데이터 읽기용 (쿠키 미사용 → 정적/ISR 렌더링 가능) */
export function createPublicSupabase() {
  if (!isSupabaseConfigured()) return null;
  return createClient(supabaseUrl()!, supabaseAnonKey()!, { auth: { persistSession: false } });
}

/** 서비스 롤 클라이언트 — RLS 우회. 크론·관리자 서버 액션에서만 사용하고 절대 클라이언트로 노출하지 않는다. */
export function createServiceSupabase() {
  if (!isServiceRoleConfigured()) return null;
  return createClient(supabaseUrl()!, process.env.SUPABASE_SERVICE_ROLE_KEY!, { auth: { persistSession: false } });
}
