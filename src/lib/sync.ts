import 'server-only';
import { revalidateTag } from 'next/cache';
import { currentYear } from '@/lib/calendar/year-range';
import { createServiceSupabase } from '@/lib/supabase/server';
import { mapNager, nagerAvailableCountries } from '@/lib/holidays/providers/nager-date';
import { clearHolidayCache } from '@/lib/holidays/service';

/**
 * 자동 데이터 업데이트 (Vercel Cron → /api/cron/sync)
 * - 가까운 연도(올해·내년)만, 하루 SYNC_BATCH_SIZE 개 국가씩 순환 → 모든 국가 1,000년 데이터를 매일 호출하지 않음
 * - 요청 간격 SYNC_REQUEST_INTERVAL_MS, 실패 시 지수 백오프 재시도
 * - 동기화 데이터는 '규칙 기반 예상(검증되지 않은 API)' 상태로 저장, 관리자가 검수 후 공식 확정으로 변경
 */
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

export async function runSync(now = new Date()) {
  const sb = createServiceSupabase();
  if (!sb) return { ok: false, reason: 'supabase_service_role_not_configured' } as const;
  const base = (process.env.NAGER_DATE_BASE_URL || 'https://date.nager.at').replace(/\/$/, '');
  const batch = Number(process.env.SYNC_BATCH_SIZE ?? 10);
  const interval = Number(process.env.SYNC_REQUEST_INTERVAL_MS ?? 1000);
  const maxRetry = Number(process.env.SYNC_MAX_RETRIES ?? 2);
  const available = await nagerAvailableCountries();
  if (!available) {
    await sb.from('data_sync_logs').insert({ provider: 'nager', status: 'failed', error_message: 'AvailableCountries unreachable' });
    return { ok: false, reason: 'api_unreachable' } as const;
  }
  const configured = (process.env.SYNC_COUNTRIES ?? '').split(',').map((s) => s.trim().toUpperCase()).filter(Boolean);
  const all = (configured.length ? configured : [...available]).sort();
  const dayIndex = Math.floor(now.getTime() / 86400_000);
  const start = (dayIndex * batch) % Math.max(1, all.length);
  const targets = Array.from({ length: Math.min(batch, all.length) }, (_, i) => all[(start + i) % all.length]);
  const cy = currentYear(now);
  const results: { country: string; year: number; status: string; rows?: number }[] = [];

  const { data: srcRow } = await sb.from('holiday_sources').select('id').eq('provider_name', 'Nager.Date API').maybeSingle();
  let sourceId = srcRow?.id as number | undefined;
  if (!sourceId) {
    const { data } = await sb.from('holiday_sources').insert({ provider_name: 'Nager.Date API', source_url: base, source_type: 'api', license: 'MIT' }).select('id').single();
    sourceId = data?.id;
  }

  for (const cc of targets) {
    const { data: country } = await sb.from('countries').select('id').eq('iso_alpha2', cc).maybeSingle();
    for (const year of [cy, cy + 1]) {
      let attempt = 0;
      for (;;) {
        try {
          const res = await fetch(`${base}/api/v3/PublicHolidays/${year}/${cc}`, { cache: 'no-store' });
          if (res.status === 204 || res.status === 404) { results.push({ country: cc, year, status: 'skipped' }); break; }
          if (!res.ok) throw new Error(`HTTP ${res.status}`);
          const holidays = mapNager(await res.json(), year, new Date().toISOString());
          if (country?.id) {
            await sb.from('holidays').delete().eq('country_id', country.id).eq('source_id', sourceId!).gte('date', `${year}-01-01`).lte('date', `${year}-12-31`).neq('status', 'official');
            const rows = holidays.map((h) => ({ country_id: country.id, date: h.date, name_local: h.nameLocal, name_en: h.nameEn, holiday_type: h.type, is_national: h.isNational, is_substitute: h.isSubstitute, status: 'expected', source_id: sourceId, note: 'synced from Nager.Date (unverified)' }));
            const seen = new Set<string>();
            const unique = rows.filter((r) => { const k = `${r.date}|${r.name_local}|${r.holiday_type}`; if (seen.has(k)) return false; seen.add(k); return true; });
            if (unique.length) await sb.from('holidays').insert(unique);
            await sb.from('data_sync_logs').insert({ provider: 'nager', country_id: country.id, year, status: 'success', changed_rows: unique.length });
          }
          results.push({ country: cc, year, status: 'success', rows: holidays.length });
          break;
        } catch (e) {
          if (attempt++ >= maxRetry) {
            await sb.from('data_sync_logs').insert({ provider: 'nager', country_id: country?.id ?? null, year, status: 'failed', error_message: String(e).slice(0, 500) });
            results.push({ country: cc, year, status: 'failed' });
            break;
          }
          await sleep(interval * 2 ** attempt);
        }
      }
      await sleep(interval);
    }
  }
  revalidateTag('nager', 'max');
  clearHolidayCache();
  return { ok: true, targets, results } as const;
}
