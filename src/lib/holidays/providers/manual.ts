import 'server-only';
import { createPublicSupabase } from '@/lib/supabase/server';
import type { Holiday, HolidayType } from '../types';

/**
 * 관리자 수동 등록 자료 (Supabase holidays 테이블, source_type = 'manual' 또는 'government', status = 'official')
 * 임시공휴일·대체공휴일·대체근무일 등 정부 발표를 관리자가 검수 후 등록한 데이터.
 * Supabase 미연결 시 빈 배열.
 */
export async function getManualHolidays(countryCode: string, year: number): Promise<Holiday[]> {
  const sb = createPublicSupabase();
  if (!sb) return [];
  try {
    const { data, error } = await sb
      .from('holidays')
      .select('id, date, year, name_local, name_en, name_ko, holiday_type, is_national, is_substitute, is_workday_override, status, verified_at, note, subdivisions(subdivision_code), holiday_sources(provider_name, source_url, source_type), countries!inner(iso_alpha2)')
      .eq('countries.iso_alpha2', countryCode)
      .eq('year', year)
      .eq('status', 'official');
    if (error || !data) return [];
    return data.map((r: Record<string, unknown>) => {
      const src = (r.holiday_sources ?? {}) as { provider_name?: string; source_url?: string; source_type?: string };
      const type = r.holiday_type as HolidayType;
      return {
        id: `db-${r.id}`,
        countryCode,
        subdivisions: (r.subdivisions as { subdivision_code?: string } | null)?.subdivision_code ? [String((r.subdivisions as { subdivision_code: string }).subdivision_code)] : null,
        date: String(r.date),
        year,
        nameLocal: String(r.name_local),
        nameEn: String(r.name_en ?? r.name_local),
        names: r.name_ko ? { ko: String(r.name_ko) } : {},
        type,
        isNational: Boolean(r.is_national),
        isSubstitute: Boolean(r.is_substitute),
        isWorkdayOverride: Boolean(r.is_workday_override),
        isDayOff: !r.is_workday_override && ['public', 'substitute', 'temporary', 'bridge'].includes(type),
        status: 'official',
        calendar: 'gregorian',
        source: { id: 'manual', providerName: src.provider_name ?? '관리자 등록', sourceType: 'manual', url: src.source_url, retrievedAt: r.verified_at ? String(r.verified_at) : undefined },
        note: r.note ? String(r.note) : undefined,
      } satisfies Holiday;
    });
  } catch {
    return [];
  }
}
