'use server';
import { z } from 'zod';
import { revalidatePath } from 'next/cache';
import { createServerSupabase, createServiceSupabase } from '@/lib/supabase/server';

async function user() {
  const sb = await createServerSupabase();
  if (!sb) throw new Error('NOT_CONFIGURED');
  const { data } = await sb.auth.getUser();
  if (!data.user) throw new Error('UNAUTHENTICATED');
  return { sb, user: data.user };
}

export async function saveWorkdays(form: FormData) {
  const { sb, user: u } = await user();
  const days = form.getAll('wd').map(Number).filter((n) => Number.isInteger(n) && n >= 0 && n <= 6);
  const language = z.string().max(10).parse(form.get('language') ?? 'ko');
  await sb.from('profiles').update({ work_weekdays: days, language }).eq('user_id', u.id);
  revalidatePath('/account');
}

export async function saveNotification(form: FormData) {
  const { sb, user: u } = await user();
  const code = z.string().regex(/^[A-Z]{2}$/).parse(form.get('country'));
  const daysBefore = z.coerce.number().int().min(0).max(30).parse(form.get('days'));
  const { data: c } = await sb.from('countries').select('id').eq('iso_alpha2', code).maybeSingle();
  if (!c) return;
  await sb.from('notification_settings').upsert({ user_id: u.id, country_id: c.id, notification_type: 'email', days_before: daysBefore, is_enabled: form.get('enabled') === '1' }, { onConflict: 'user_id,country_id,notification_type' });
  revalidatePath('/account');
}

export async function addVacation(form: FormData) {
  const { sb, user: u } = await user();
  const v = z.object({ title: z.string().trim().min(1).max(100), start: z.string().regex(/^\d{4}-\d{2}-\d{2}$/), end: z.string().regex(/^\d{4}-\d{2}-\d{2}$/) }).parse({ title: form.get('title'), start: form.get('start'), end: form.get('end') });
  if (v.end < v.start) return;
  await sb.from('user_vacations').insert({ user_id: u.id, title: v.title, start_date: v.start, end_date: v.end });
  revalidatePath('/account');
}

export async function deleteVacation(form: FormData) {
  const { sb, user: u } = await user();
  await sb.from('user_vacations').delete().eq('id', Number(form.get('id'))).eq('user_id', u.id);
  revalidatePath('/account');
}

/** 계정 삭제 — 서비스 롤 키가 있어야 auth 사용자 삭제 가능 (관련 데이터는 FK cascade) */
export async function deleteAccount() {
  const { sb, user: u } = await user();
  const admin = createServiceSupabase();
  if (!admin) throw new Error('SERVICE_ROLE_REQUIRED');
  await admin.auth.admin.deleteUser(u.id);
  await sb.auth.signOut();
}

export async function signOut() {
  const sb = await createServerSupabase();
  await sb?.auth.signOut();
}
