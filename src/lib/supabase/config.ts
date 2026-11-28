/** Supabase 연결 여부 — 환경변수가 없으면 Supabase 의존 기능은 비활성화되고 핵심 조회 기능만 동작한다. */
export function supabaseUrl(): string | undefined {
  return process.env.NEXT_PUBLIC_SUPABASE_URL || undefined;
}
export function supabaseAnonKey(): string | undefined {
  return process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || undefined;
}
export function isSupabaseConfigured(): boolean {
  return !!(supabaseUrl() && supabaseAnonKey());
}
export function isServiceRoleConfigured(): boolean {
  return isSupabaseConfigured() && !!process.env.SUPABASE_SERVICE_ROLE_KEY;
}
