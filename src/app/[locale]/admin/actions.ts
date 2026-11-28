'use server';
import { z } from 'zod';
import { revalidatePath, revalidateTag } from 'next/cache';
import { requireAdmin } from '@/lib/auth';
import { createServerSupabase } from '@/lib/supabase/server';
import { clearHolidayCache } from '@/lib/holidays/service';
import { runSync } from '@/lib/sync';
import { parseCsv } from '@/lib/csv';

/**
 * 관리자 서버 액션 — 모든 액션은 requireAdmin()으로 서버에서 권한을 재검증한다.
 * 쓰기는 사용자 세션 클라이언트로 수행하므로 RLS(is_admin)와 변경 이력 트리거(auth.uid())가 함께 적용된다.
 */
async function adminClient() {
  await requireAdmin();
  const sb = await createServerSupabase();
  if (!sb) throw new Error('NOT_CONFIGURED');
  return sb;
}

/** 공휴일 데이터 변경 후: 메모리 캐시 초기화 + 모든 ISR 페이지 재생성 예약 (관리자 변경은 드물어 전체 무효화) */
function refresh() {
  clearHolidayCache();
  revalidateTag('kr-public-data', 'max');
  revalidatePath('/', 'layout');
}

const ISO = /^\d{4}-\d{2}-\d{2}$/;
const TYPES = ['public', 'substitute', 'temporary', 'bridge', 'workday', 'bank', 'school', 'optional', 'observance'] as const;
const STATUSES = ['official', 'expected', 'variable', 'unconfirmed'] as const;

const holidaySchema = z.object({
  country: z.string().trim().toUpperCase().regex(/^[A-Z]{2}$/),
  date: z.string().regex(ISO),
  name_local: z.string().trim().min(1).max(200),
  name_en: z.string().trim().max(200).optional().default(''),
  name_ko: z.string().trim().max(200).optional().default(''),
  holiday_type: z.enum(TYPES),
  status: z.enum(STATUSES).default('official'),
  source_url: z.string().trim().url().max(500).optional().or(z.literal('')).default(''),
  note: z.string().trim().max(1000).optional().default(''),
});

type HolidayInput = z.infer<typeof holidaySchema>;

async function upsertHolidays(sb: NonNullable<Awaited<ReturnType<typeof createServerSupabase>>>, items: HolidayInput[], userId: string) {
  const codes = [...new Set(items.map((i) => i.country))];
  const { data: countries } = await sb.from('countries').select('id, iso_alpha2').in('iso_alpha2', codes);
  const idOf = new Map((countries ?? []).map((c) => [String(c.iso_alpha2).trim(), c.id as number]));
  const missing = codes.filter((c) => !idOf.has(c));
  if (missing.length) throw new Error(`countries 테이블에 없는 국가 코드: ${missing.join(', ')} (seed.generated.sql 실행 필요)`);

  // 출처 URL 마다 holiday_sources 행을 재사용/생성
  const sourceIds = new Map<string, number>();
  for (const url of new Set(items.map((i) => i.source_url).filter(Boolean))) {
    const { data: found } = await sb.from('holiday_sources').select('id').eq('source_url', url).maybeSingle();
    if (found) sourceIds.set(url, found.id);
    else {
      const { data: created, error } = await sb.from('holiday_sources').insert({ provider_name: '관리자 등록', source_url: url, source_type: 'manual', last_checked_at: new Date().toISOString() }).select('id').single();
      if (error) throw new Error(error.message);
      sourceIds.set(url, created.id);
    }
  }
  const rows = items.map((i) => ({
    country_id: idOf.get(i.country)!,
    date: i.date,
    name_local: i.name_local,
    name_en: i.name_en || null,
    name_ko: i.name_ko || null,
    holiday_type: i.holiday_type,
    is_substitute: i.holiday_type === 'substitute',
    is_workday_override: i.holiday_type === 'workday',
    status: i.status,
    source_id: i.source_url ? sourceIds.get(i.source_url) : null,
    note: i.note || null,
    verified_at: i.status === 'official' ? new Date().toISOString() : null,
    created_by: userId,
  }));
  // 표현식 unique index(coalesce(subdivision_id,0))는 onConflict 대상으로 지정할 수 없어 행 단위 insert, 중복은 건너뜀
  let inserted = 0;
  for (const r of rows) {
    const { error } = await sb.from('holidays').insert(r);
    if (!error) inserted++;
    else if (error.code !== '23505') throw new Error(error.message);
  }
  return inserted;
}

export type ActionState = { ok: boolean; message: string } | null;

export async function createHoliday(_prev: ActionState, form: FormData): Promise<ActionState> {
  try {
    const ctx = await requireAdmin();
    const sb = await adminClient();
    const input = holidaySchema.parse(Object.fromEntries(form));
    await upsertHolidays(sb, [input], ctx.userId!);
    refresh();
    return { ok: true, message: `${input.country} ${input.date} ${input.name_local} 등록 완료` };
  } catch (e) {
    return { ok: false, message: e instanceof z.ZodError ? '입력값을 확인해 주세요: ' + e.issues.map((i) => i.path.join('.')).join(', ') : (e as Error).message };
  }
}

export async function importCsv(_prev: ActionState, form: FormData): Promise<ActionState> {
  try {
    const ctx = await requireAdmin();
    const sb = await adminClient();
    const file = form.get('file');
    if (!(file instanceof File) || file.size === 0) return { ok: false, message: 'CSV 파일을 선택해 주세요.' };
    if (file.size > 2 * 1024 * 1024) return { ok: false, message: '파일은 2MB 이하만 업로드할 수 있습니다.' };
    const rows = parseCsv(await file.text());
    const [header, ...body] = rows;
    const cols = header.map((h) => h.trim().toLowerCase());
    const required = ['country', 'date', 'name_local', 'holiday_type'];
    const lack = required.filter((r) => !cols.includes(r));
    if (lack.length) return { ok: false, message: `필수 열 누락: ${lack.join(', ')}` };
    const items: HolidayInput[] = [];
    const errors: string[] = [];
    body.forEach((r, idx) => {
      const obj = Object.fromEntries(cols.map((c, i) => [c, (r[i] ?? '').trim()]));
      const parsed = holidaySchema.safeParse(obj);
      if (parsed.success) items.push(parsed.data);
      else errors.push(`${idx + 2}행`);
    });
    if (errors.length) return { ok: false, message: `검증 실패로 저장하지 않았습니다: ${errors.slice(0, 20).join(', ')}${errors.length > 20 ? ' …' : ''}` };
    if (items.length > 5000) return { ok: false, message: '한 번에 5,000행까지 등록할 수 있습니다.' };
    const n = await upsertHolidays(sb, items, ctx.userId!);
    refresh();
    return { ok: true, message: `${n}건 등록 완료` };
  } catch (e) {
    return { ok: false, message: (e as Error).message };
  }
}

export async function deleteHoliday(form: FormData) {
  const sb = await adminClient();
  const id = z.coerce.number().int().positive().parse(form.get('id'));
  await sb.from('holidays').delete().eq('id', id);
  refresh();
}

export async function setHolidayStatus(form: FormData) {
  const sb = await adminClient();
  const id = z.coerce.number().int().positive().parse(form.get('id'));
  const status = z.enum(STATUSES).parse(form.get('status'));
  await sb.from('holidays').update({ status, verified_at: status === 'official' ? new Date().toISOString() : null }).eq('id', id);
  refresh();
}

export async function reviewReport(form: FormData) {
  const sb = await adminClient();
  const id = z.coerce.number().int().positive().parse(form.get('id'));
  const decision = z.enum(['accepted', 'rejected', 'pending']).parse(form.get('decision'));
  await sb.from('holiday_reports').update({ review_status: decision }).eq('id', id);
  revalidatePath('/[locale]/admin', 'page');
}

// eslint-disable-next-line @typescript-eslint/no-unused-vars -- useActionState 시그니처
export async function triggerSync(_prev: ActionState): Promise<ActionState> {
  try {
    await requireAdmin();
    const r = await runSync();
    refresh();
    if (!r.ok) return { ok: false, message: `동기화 실패: ${'reason' in r ? r.reason : 'unknown'}` };
    return { ok: true, message: `동기화 완료: ${JSON.stringify('results' in r ? (r as { results: unknown[] }).results.length : 0)}건 처리` };
  } catch (e) {
    return { ok: false, message: (e as Error).message };
  }
}

export async function saveTranslation(_prev: ActionState, form: FormData): Promise<ActionState> {
  try {
    const sb = await adminClient();
    const v = z.object({
      resource_type: z.enum(['country', 'holiday', 'holiday_rule', 'ui']),
      resource_id: z.string().trim().min(1).max(200),
      language: z.string().trim().min(2).max(10),
      translated_text: z.string().trim().min(1).max(500),
      is_verified: z.string().optional(),
    }).parse(Object.fromEntries(form));
    const { error } = await sb.from('translations').upsert({ ...v, is_verified: v.is_verified === '1' }, { onConflict: 'resource_type,resource_id,language' });
    if (error) return { ok: false, message: error.message };
    refresh();
    return { ok: true, message: '번역 저장 완료' };
  } catch (e) {
    return { ok: false, message: (e as Error).message };
  }
}

export async function saveSource(_prev: ActionState, form: FormData): Promise<ActionState> {
  try {
    const sb = await adminClient();
    const v = z.object({
      provider_name: z.string().trim().min(1).max(200),
      source_url: z.string().trim().url().max(500),
      source_type: z.enum(['government', 'public-data', 'api', 'library', 'rules', 'manual']),
      license: z.string().trim().max(100).optional().default(''),
    }).parse(Object.fromEntries(form));
    const { error } = await sb.from('holiday_sources').insert({ ...v, license: v.license || null, last_checked_at: new Date().toISOString() });
    if (error) return { ok: false, message: error.message };
    revalidatePath('/[locale]/admin', 'page');
    return { ok: true, message: '출처 저장 완료' };
  } catch (e) {
    return { ok: false, message: (e as Error).message };
  }
}

/** 사이트 설정 — 광고는 실제 광고 서비스 ID(ADS_CLIENT_ID)가 환경변수에 있을 때만 활성화 가능 */
export async function saveSiteSettings(_prev: ActionState, form: FormData): Promise<ActionState> {
  try {
    const sb = await adminClient();
    const name_ko = z.string().trim().min(1).max(60).parse(form.get('name_ko'));
    const name_en = z.string().trim().min(1).max(60).parse(form.get('name_en'));
    const wantAds = form.get('ads_enabled') === '1';
    const adsAvailable = !!process.env.NEXT_PUBLIC_ADSENSE_CLIENT_ID;
    if (wantAds && !adsAvailable) return { ok: false, message: '광고 서비스(NEXT_PUBLIC_ADSENSE_CLIENT_ID)가 설정되지 않아 광고를 활성화할 수 없습니다.' };
    const now = new Date().toISOString();
    const { error } = await sb.from('site_settings').upsert([
      { key: 'site', value: { name_ko, name_en, logo_url: null }, updated_at: now },
      { key: 'ads', value: { enabled: wantAds, slots: [] }, updated_at: now },
    ]);
    if (error) return { ok: false, message: error.message };
    revalidatePath('/', 'layout');
    return { ok: true, message: '설정 저장 완료' };
  } catch (e) {
    return { ok: false, message: (e as Error).message };
  }
}
