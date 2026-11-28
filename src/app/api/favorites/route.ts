import { z } from 'zod';
import { createServerSupabase } from '@/lib/supabase/server';
import { isSupabaseConfigured } from '@/lib/supabase/config';

const Body = z.object({ countryCode: z.string().regex(/^[A-Z]{2}$/) });

async function handle(req: Request, method: 'add' | 'remove') {
  if (!isSupabaseConfigured()) return new Response(null, { status: 204 }); // 브라우저 저장만 사용
  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return Response.json({ error: 'invalid' }, { status: 400 });
  const sb = (await createServerSupabase())!;
  const { data: auth } = await sb.auth.getUser();
  if (!auth.user) return new Response(null, { status: 204 });
  const { data: country } = await sb.from('countries').select('id').eq('iso_alpha2', parsed.data.countryCode).maybeSingle();
  if (!country) return Response.json({ error: 'unknown_country' }, { status: 404 });
  const q = method === 'add'
    ? sb.from('favorites').upsert({ user_id: auth.user.id, country_id: country.id }, { onConflict: 'user_id,country_id' })
    : sb.from('favorites').delete().eq('user_id', auth.user.id).eq('country_id', country.id);
  const { error } = await q;
  return error ? Response.json({ error: 'db_error' }, { status: 500 }) : Response.json({ ok: true });
}

export const POST = (req: Request) => handle(req, 'add');
export const DELETE = (req: Request) => handle(req, 'remove');

export async function GET() {
  if (!isSupabaseConfigured()) return Response.json({ favorites: [], synced: false });
  const sb = (await createServerSupabase())!;
  const { data: auth } = await sb.auth.getUser();
  if (!auth.user) return Response.json({ favorites: [], synced: false });
  const { data } = await sb.from('favorites').select('countries(iso_alpha2)').eq('user_id', auth.user.id);
  return Response.json({ favorites: (data ?? []).map((r) => (r.countries as unknown as { iso_alpha2: string })?.iso_alpha2).filter(Boolean), synced: true });
}
