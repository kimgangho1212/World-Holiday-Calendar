import { z } from 'zod';
import { createServerSupabase } from '@/lib/supabase/server';
import { isSupabaseConfigured } from '@/lib/supabase/config';
import { clientKey, rateLimit } from '@/lib/utils/rate-limit';

const Body = z.object({
  holidayKey: z.string().max(300),
  countryCode: z.string().regex(/^[A-Z]{2}$/),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).nullable(),
  content: z.string().trim().min(5).max(2000),
});

/** 공휴일 오류 신고 — Supabase 미연결 시 503 (접수된 것처럼 표시하지 않음) */
export async function POST(req: Request) {
  if (!rateLimit(`report:${clientKey(req)}`, 5).ok) return Response.json({ error: 'rate_limited' }, { status: 429 });
  if (!isSupabaseConfigured()) return Response.json({ error: 'not_configured' }, { status: 503 });
  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return Response.json({ error: 'invalid' }, { status: 400 });
  const sb = await createServerSupabase();
  const { data: auth } = await sb!.auth.getUser();
  const { error } = await sb!.from('holiday_reports').insert({
    holiday_key: parsed.data.holidayKey,
    country_code: parsed.data.countryCode,
    holiday_date: parsed.data.date,
    report_content: parsed.data.content,
    user_id: auth.user?.id ?? null,
  });
  if (error) return Response.json({ error: 'db_error' }, { status: 500 });
  return Response.json({ ok: true }, { status: 201 });
}
