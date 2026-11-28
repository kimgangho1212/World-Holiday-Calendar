import 'server-only';
import { createServerSupabase } from '@/lib/supabase/server';
import { isSupabaseConfigured } from '@/lib/supabase/config';

export async function getCurrentUser() {
  if (!isSupabaseConfigured()) return null;
  const sb = await createServerSupabase();
  if (!sb) return null;
  const { data } = await sb.auth.getUser();
  return data.user ?? null;
}

/** 관리자 권한은 항상 서버에서 profiles.role 로 검증한다 */
export async function getAdminContext(): Promise<{ state: 'not-configured' | 'anonymous' | 'forbidden' | 'admin'; userId?: string; email?: string }> {
  if (!isSupabaseConfigured()) return { state: 'not-configured' };
  const sb = await createServerSupabase();
  const { data } = await sb!.auth.getUser();
  if (!data.user) return { state: 'anonymous' };
  const { data: profile } = await sb!.from('profiles').select('role').eq('user_id', data.user.id).maybeSingle();
  if (profile?.role !== 'admin') return { state: 'forbidden', userId: data.user.id, email: data.user.email };
  return { state: 'admin', userId: data.user.id, email: data.user.email };
}

export async function requireAdmin() {
  const ctx = await getAdminContext();
  if (ctx.state !== 'admin') throw new Error('FORBIDDEN');
  return ctx;
}
