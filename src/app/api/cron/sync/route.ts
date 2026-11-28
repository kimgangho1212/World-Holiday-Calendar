import { runSync } from '@/lib/sync';

export const maxDuration = 300;

/** Vercel Cron 전용. Authorization: Bearer ${CRON_SECRET} 필수 */
export async function GET(req: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret || req.headers.get('authorization') !== `Bearer ${secret}`) return Response.json({ error: 'unauthorized' }, { status: 401 });
  const result = await runSync();
  return Response.json(result, { status: result.ok ? 200 : 503 });
}
