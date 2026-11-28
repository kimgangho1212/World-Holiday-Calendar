/**
 * 간단한 메모리 기반 요청 제한 (서버 인스턴스별). 운영 규모가 커지면 Upstash/Vercel KV 등으로 교체.
 */
const buckets = new Map<string, { count: number; reset: number }>();

export function rateLimit(key: string, limit = Number(process.env.API_RATE_LIMIT_PER_MINUTE ?? 120), windowMs = 60_000) {
  const now = Date.now();
  const b = buckets.get(key);
  if (!b || b.reset < now) {
    buckets.set(key, { count: 1, reset: now + windowMs });
    if (buckets.size > 10_000) buckets.clear();
    return { ok: true, remaining: limit - 1 };
  }
  b.count++;
  return { ok: b.count <= limit, remaining: Math.max(0, limit - b.count) };
}

export function clientKey(req: Request): string {
  return req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || req.headers.get('x-real-ip') || 'anon';
}
