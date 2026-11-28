import type { Metadata } from 'next';
import { setRequestLocale, getTranslations } from 'next-intl/server';
import { getAdminContext } from '@/lib/auth';
import { createServerSupabase } from '@/lib/supabase/server';
import { isServiceRoleConfigured } from '@/lib/supabase/config';
import { COUNTRIES, countryName } from '@/lib/countries';
import { Link } from '@/i18n/navigation';
import { CsvForm, HolidayForm, SiteSettingsForm, SourceForm, SyncForm, TranslationForm } from './forms';
import { deleteHoliday, reviewReport, setHolidayStatus } from './actions';

export const metadata: Metadata = { robots: { index: false, follow: false } };
export const dynamic = 'force-dynamic';

function Section({ id, title, children, desc }: { id: string; title: string; desc?: string; children: React.ReactNode }) {
  return (
    <section id={id} className="scroll-mt-20 rounded-xl border border-border bg-card p-5">
      <h2 className="text-lg font-semibold">{title}</h2>
      {desc && <p className="mt-1 text-sm text-muted-foreground">{desc}</p>}
      <div className="mt-4">{children}</div>
    </section>
  );
}

const fmt = (v: string | null | undefined) => (v ? new Date(v).toLocaleString('ko-KR', { timeZone: 'Asia/Seoul' }) : '-');

export default async function AdminPage({ params }: PageProps<'/[locale]/admin'>) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('admin');
  const ctx = await getAdminContext();

  if (ctx.state === 'not-configured') return <p className="rounded-lg bg-muted p-4 text-sm">{t('notConfigured')}</p>;
  if (ctx.state === 'anonymous') {
    return (
      <p className="rounded-lg bg-muted p-4 text-sm">
        {t('forbidden')} <Link href="/login" className="text-primary underline">로그인</Link>
      </p>
    );
  }
  if (ctx.state === 'forbidden') return <p className="rounded-lg bg-muted p-4 text-sm">{t('forbidden')}</p>;

  const sb = (await createServerSupabase())!;
  const count = (table: string, f?: (q: any) => any) => { // eslint-disable-line @typescript-eslint/no-explicit-any
    let q = sb.from(table).select('*', { count: 'exact', head: true });
    if (f) q = f(q);
    return q.then((r: { count: number | null }) => r.count ?? 0);
  };
  const [nCountries, nHolidays, nOfficial, nPendingReports, logs, reports, recent, changes, settings, sources, topSearch] = await Promise.all([
    count('countries'),
    count('holidays'),
    count('holidays', (q) => q.eq('status', 'official')),
    count('holiday_reports', (q) => q.eq('review_status', 'pending')),
    sb.from('data_sync_logs').select('id, provider, year, status, error_message, changed_rows, synced_at, countries(iso_alpha2)').order('synced_at', { ascending: false }).limit(15),
    sb.from('holiday_reports').select('id, country_code, holiday_date, holiday_key, report_content, review_status, created_at').order('created_at', { ascending: false }).limit(30),
    sb.from('holidays').select('id, date, name_local, holiday_type, status, countries(iso_alpha2)').order('created_at', { ascending: false }).limit(20),
    sb.from('holiday_changes').select('id, holiday_id, action, changed_by, changed_at, new_data, old_data').order('changed_at', { ascending: false }).limit(20),
    sb.from('site_settings').select('key, value'),
    sb.from('holiday_sources').select('id, provider_name, source_url, source_type, license, last_checked_at').order('id', { ascending: false }).limit(20),
    sb.from('search_stats').select('count, countries(iso_alpha2, name_ko)').order('count', { ascending: false }).limit(10),
  ]);
  const settingMap = new Map((settings.data ?? []).map((s) => [s.key as string, s.value as Record<string, unknown>]));
  const site = settingMap.get('site') ?? {};
  const ads = settingMap.get('ads') ?? {};
  const countryList = [...COUNTRIES].map((c) => ({ code: c.code, name: countryName(c, 'ko') })).sort((a, b) => a.name.localeCompare(b.name, 'ko'));
  const lastSync = logs.data?.[0];
  type Rel = { iso_alpha2?: string; name_ko?: string } | null;
  const cc = (r: unknown) => (r as Rel)?.iso_alpha2 ?? '-';

  const nav = [['dash', '대시보드'], ['holiday', '공휴일 등록'], ['csv', 'CSV 일괄 등록'], ['recent', '최근 등록'], ['reports', '오류 제보'], ['sync', '데이터 동기화'], ['changes', '변경 이력'], ['translations', '번역'], ['sources', '출처'], ['settings', '사이트 설정'], ['rules', '계산 규칙']];

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-bold">{t('title')}</h1>
        <p className="text-sm text-muted-foreground">{ctx.email} · 모든 변경은 서버에서 관리자 권한을 다시 확인하고 변경 이력에 기록됩니다.</p>
        <nav className="mt-3 flex flex-wrap gap-2 text-sm">
          {nav.map(([id, label]) => <a key={id} href={`#${id}`} className="rounded-full border border-border px-3 py-1 hover:bg-muted">{label}</a>)}
        </nav>
      </header>

      <Section id="dash" title="대시보드">
        <dl className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {[['DB 등록 국가', nCountries], ['DB 공휴일 행', nHolidays], ['공식 확정 행', nOfficial], ['검토 대기 제보', nPendingReports]].map(([k, v]) => (
            <div key={k as string} className="rounded-lg bg-muted p-3"><dt className="text-xs text-muted-foreground">{k}</dt><dd className="text-xl font-bold">{(v as number).toLocaleString()}</dd></div>
          ))}
        </dl>
        <p className="mt-3 text-sm">마지막 동기화: {lastSync ? `${fmt(lastSync.synced_at)} (${lastSync.status})` : '기록 없음'}</p>
        {nCountries === 0 && <p className="mt-2 text-sm text-holiday">countries 테이블이 비어 있습니다. supabase/seed.generated.sql 을 실행해 주세요.</p>}
        {(topSearch.data?.length ?? 0) > 0 && (
          <div className="mt-3 text-sm">
            <p className="font-medium">인기 검색 국가</p>
            <ol className="mt-1 list-decimal ps-5">{topSearch.data!.map((s, i) => <li key={i}>{(s.countries as unknown as Rel)?.name_ko} ({cc(s.countries)}) — {s.count}</li>)}</ol>
          </div>
        )}
      </Section>

      <Section id="holiday" title="공휴일 등록 (임시공휴일 · 대체공휴일 · 대체근무일 등)" desc="정부 발표로 확정된 날짜를 등록합니다. '공식 확정' 상태는 출처 URL과 함께 등록해 주세요. 등록 즉시 해당 국가·연도 화면에 반영됩니다.">
        <HolidayForm countries={countryList} />
      </Section>

      <Section id="csv" title="CSV 일괄 등록"><CsvForm /></Section>

      <Section id="recent" title="최근 등록된 공휴일">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead><tr className="text-start text-muted-foreground"><th className="p-2 text-start">국가</th><th className="p-2 text-start">날짜</th><th className="p-2 text-start">명칭</th><th className="p-2 text-start">유형</th><th className="p-2 text-start">상태</th><th className="p-2" /></tr></thead>
            <tbody>
              {(recent.data ?? []).map((h) => (
                <tr key={h.id} className="border-t border-border">
                  <td className="p-2">{cc(h.countries)}</td><td className="p-2">{h.date}</td><td className="p-2">{h.name_local}</td><td className="p-2">{h.holiday_type}</td>
                  <td className="p-2">
                    <form action={setHolidayStatus} className="flex gap-1">
                      <input type="hidden" name="id" value={h.id} />
                      <select name="status" defaultValue={h.status} className="h-8 rounded border border-border bg-card px-1 text-xs">
                        <option value="official">공식 확정</option><option value="expected">예상</option><option value="variable">변동 가능</option><option value="unconfirmed">미확정</option>
                      </select>
                      <button className="rounded border border-border px-2 text-xs">변경</button>
                    </form>
                  </td>
                  <td className="p-2"><form action={deleteHoliday}><input type="hidden" name="id" value={h.id} /><button className="text-xs text-holiday underline">삭제</button></form></td>
                </tr>
              ))}
              {(recent.data?.length ?? 0) === 0 && <tr><td colSpan={6} className="p-3 text-muted-foreground">등록된 행이 없습니다.</td></tr>}
            </tbody>
          </table>
        </div>
      </Section>

      <Section id="reports" title="오류 제보 관리">
        <ul className="space-y-2">
          {(reports.data ?? []).map((r) => (
            <li key={r.id} className="rounded-lg border border-border p-3 text-sm">
              <div className="flex flex-wrap justify-between gap-2">
                <span className="font-medium">{r.country_code ?? '-'} · {r.holiday_date ?? '-'} {r.holiday_key ? `· ${r.holiday_key}` : ''}</span>
                <span className="text-xs text-muted-foreground">{fmt(r.created_at)} · {r.review_status}</span>
              </div>
              <p className="mt-1 whitespace-pre-wrap">{r.report_content}</p>
              <form action={reviewReport} className="mt-2 flex gap-2">
                <input type="hidden" name="id" value={r.id} />
                <button name="decision" value="accepted" className="rounded border border-border px-2 py-0.5 text-xs">반영</button>
                <button name="decision" value="rejected" className="rounded border border-border px-2 py-0.5 text-xs">기각</button>
                <button name="decision" value="pending" className="rounded border border-border px-2 py-0.5 text-xs">대기</button>
              </form>
            </li>
          ))}
          {(reports.data?.length ?? 0) === 0 && <li className="text-sm text-muted-foreground">제보가 없습니다.</li>}
        </ul>
      </Section>

      <Section id="sync" title="데이터 동기화 (Nager.Date)" desc="올해·내년 데이터만 배치 단위로 가져오며, 가져온 데이터는 '규칙 기반 예상(미검증)' 상태로 저장됩니다. 검수 후 공식 확정으로 변경해 주세요.">
        <SyncForm disabledReason={isServiceRoleConfigured() ? undefined : 'SUPABASE_SERVICE_ROLE_KEY 가 설정되지 않아 동기화를 실행할 수 없습니다.'} />
        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-sm">
            <thead><tr className="text-muted-foreground"><th className="p-2 text-start">시각</th><th className="p-2 text-start">제공처</th><th className="p-2 text-start">국가</th><th className="p-2 text-start">연도</th><th className="p-2 text-start">결과</th><th className="p-2 text-start">행</th><th className="p-2 text-start">오류</th></tr></thead>
            <tbody>
              {(logs.data ?? []).map((l) => (
                <tr key={l.id} className="border-t border-border"><td className="p-2">{fmt(l.synced_at)}</td><td className="p-2">{l.provider}</td><td className="p-2">{cc(l.countries)}</td><td className="p-2">{l.year ?? '-'}</td><td className="p-2">{l.status}</td><td className="p-2">{l.changed_rows}</td><td className="p-2 text-xs">{l.error_message ?? ''}</td></tr>
              ))}
              {(logs.data?.length ?? 0) === 0 && <tr><td colSpan={7} className="p-3 text-muted-foreground">동기화 기록이 없습니다.</td></tr>}
            </tbody>
          </table>
        </div>
      </Section>

      <Section id="changes" title="변경 이력">
        <ul className="space-y-1 text-sm">
          {(changes.data ?? []).map((c) => {
            const d = (c.new_data ?? c.old_data) as { date?: string; name_local?: string } | null;
            return <li key={c.id} className="border-t border-border py-1.5">{fmt(c.changed_at)} · <b>{c.action}</b> · #{c.holiday_id} {d?.date} {d?.name_local} <span className="text-xs text-muted-foreground">({c.changed_by ?? 'system'})</span></li>;
          })}
          {(changes.data?.length ?? 0) === 0 && <li className="text-muted-foreground">변경 이력이 없습니다.</li>}
        </ul>
      </Section>

      <Section id="translations" title="번역 관리" desc="DB 번역은 데이터 공급자에서 이름을 덮어쓸 때 사용됩니다. UI 문구 번역은 messages/*.json 파일에서 관리합니다.">
        <TranslationForm />
      </Section>

      <Section id="sources" title="출처 관리">
        <SourceForm />
        <ul className="mt-4 space-y-1 text-sm">
          {(sources.data ?? []).map((s) => (
            <li key={s.id} className="border-t border-border py-1.5">{s.provider_name} · {s.source_type} · {s.license ?? '-'} · <a href={s.source_url ?? '#'} target="_blank" rel="noopener noreferrer" className="text-primary underline break-all">{s.source_url}</a></li>
          ))}
        </ul>
      </Section>

      <Section id="settings" title="사이트 설정 · 광고 영역">
        <SiteSettingsForm nameKo={String(site.name_ko ?? '세계 공휴일 달력')} nameEn={String(site.name_en ?? 'World Holiday Calendar')} adsEnabled={!!ads.enabled} adsAvailable={!!process.env.NEXT_PUBLIC_ADSENSE_CLIENT_ID} />
      </Section>

      <Section id="rules" title="계산 규칙 관리" desc="계산 규칙(양력 고정일, 음력, 대체공휴일 정책 등)은 검증 가능한 코드로 관리합니다.">
        <p className="text-sm">
          규칙 파일: <code>src/data/rules/kr.ts</code>, <code>src/data/rules/cn.ts</code> (국가별 자체 규칙), 그 외 국가는 date-holidays 라이브러리 규칙을 사용합니다.
          규칙을 바꾸면 단위 테스트(<code>npm test</code>)로 공식 발표와 일치하는지 확인한 뒤 배포해 주세요. 화면에서 규칙을 직접 편집하는 기능은 제공하지 않습니다.
          개별 연도의 확정 날짜는 위 &lsquo;공휴일 등록&rsquo;으로 덮어쓸 수 있습니다.
        </p>
      </Section>
    </div>
  );
}
