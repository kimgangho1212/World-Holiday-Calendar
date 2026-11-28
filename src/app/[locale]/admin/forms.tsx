'use client';
import { useActionState } from 'react';
import { useFormStatus } from 'react-dom';
import type { ActionState } from './actions';
import { createHoliday, importCsv, saveSiteSettings, saveSource, saveTranslation, triggerSync } from './actions';

const input = 'h-9 rounded-md border border-border bg-card px-2 text-sm';

function SubmitBtn({ children }: { children: React.ReactNode }) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending} className="h-9 rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground disabled:opacity-60">
      {pending ? '처리 중…' : children}
    </button>
  );
}

function Result({ state }: { state: ActionState }) {
  if (!state) return null;
  return <p role="status" className={state.ok ? 'text-sm text-emerald-700 dark:text-emerald-400' : 'text-sm text-holiday'}>{state.message}</p>;
}

function F({ label, children }: { label: string; children: React.ReactNode }) {
  return <label className="flex flex-col gap-1 text-sm"><span className="font-medium">{label}</span>{children}</label>;
}

export function HolidayForm({ countries }: { countries: { code: string; name: string }[] }) {
  const [state, action] = useActionState(createHoliday, null);
  return (
    <form action={action} className="grid gap-3 sm:grid-cols-2">
      <F label="국가">
        <select name="country" className={input} defaultValue="KR" required>
          {countries.map((c) => <option key={c.code} value={c.code}>{c.name} ({c.code})</option>)}
        </select>
      </F>
      <F label="날짜"><input type="date" name="date" required className={input} /></F>
      <F label="현지 명칭 *"><input name="name_local" required maxLength={200} className={input} /></F>
      <F label="영문 명칭"><input name="name_en" maxLength={200} className={input} /></F>
      <F label="한국어 명칭"><input name="name_ko" maxLength={200} className={input} /></F>
      <F label="유형">
        <select name="holiday_type" className={input} defaultValue="temporary">
          <option value="temporary">임시공휴일</option>
          <option value="substitute">대체공휴일</option>
          <option value="workday">대체근무일(보충 근무)</option>
          <option value="public">법정공휴일</option>
          <option value="bridge">징검다리 휴일</option>
          <option value="bank">은행 휴무일</option>
          <option value="school">학교 휴일</option>
          <option value="optional">선택 공휴일</option>
          <option value="observance">기념일</option>
        </select>
      </F>
      <F label="상태">
        <select name="status" className={input} defaultValue="official">
          <option value="official">공식 확정</option>
          <option value="expected">규칙 기반 예상</option>
          <option value="variable">변동 가능</option>
          <option value="unconfirmed">미확정</option>
        </select>
      </F>
      <F label="공식 출처 URL"><input type="url" name="source_url" placeholder="https://" className={input} /></F>
      <F label="비고"><input name="note" maxLength={1000} className={input} /></F>
      <div className="flex items-end gap-3 sm:col-span-2"><SubmitBtn>등록</SubmitBtn><Result state={state} /></div>
    </form>
  );
}

export function CsvForm() {
  const [state, action] = useActionState(importCsv, null);
  return (
    <form action={action} className="space-y-3">
      <p className="text-xs text-muted-foreground">
        열: <code>country,date,name_local,name_en,name_ko,holiday_type,status,source_url,note</code> (필수: country, date, name_local, holiday_type).
        한 행이라도 검증에 실패하면 전체를 저장하지 않습니다. 이미 있는 (국가·날짜·명칭·유형) 행은 건너뜁니다.
      </p>
      <input type="file" name="file" accept=".csv,text/csv" required className="block text-sm" />
      <div className="flex items-center gap-3"><SubmitBtn>업로드</SubmitBtn><Result state={state} /></div>
    </form>
  );
}

export function SyncForm({ disabledReason }: { disabledReason?: string }) {
  const [state, action] = useActionState(triggerSync, null);
  return (
    <form action={action} className="flex flex-wrap items-center gap-3">
      {disabledReason ? <p className="text-sm text-muted-foreground">{disabledReason}</p> : <SubmitBtn>지금 동기화 실행</SubmitBtn>}
      <Result state={state} />
    </form>
  );
}

export function TranslationForm() {
  const [state, action] = useActionState(saveTranslation, null);
  return (
    <form action={action} className="grid gap-3 sm:grid-cols-2">
      <F label="대상 유형">
        <select name="resource_type" className={input}>
          <option value="holiday">공휴일</option><option value="country">국가</option><option value="holiday_rule">규칙</option><option value="ui">UI</option>
        </select>
      </F>
      <F label="대상 ID (예: KR:chuseok, 국가코드)"><input name="resource_id" required className={input} /></F>
      <F label="언어 코드 (ko, en, zh-CN …)"><input name="language" required className={input} /></F>
      <F label="번역문"><input name="translated_text" required className={input} /></F>
      <label className="inline-flex items-center gap-2 text-sm"><input type="checkbox" name="is_verified" value="1" /> 검수 완료</label>
      <div className="flex items-end gap-3"><SubmitBtn>저장</SubmitBtn><Result state={state} /></div>
    </form>
  );
}

export function SourceForm() {
  const [state, action] = useActionState(saveSource, null);
  return (
    <form action={action} className="grid gap-3 sm:grid-cols-2">
      <F label="제공처 이름"><input name="provider_name" required className={input} /></F>
      <F label="URL"><input type="url" name="source_url" required className={input} /></F>
      <F label="유형">
        <select name="source_type" className={input}>
          <option value="government">정부 공식</option><option value="public-data">공공데이터</option><option value="api">외부 API</option>
          <option value="library">라이브러리</option><option value="rules">자체 규칙</option><option value="manual">수동</option>
        </select>
      </F>
      <F label="라이선스"><input name="license" className={input} /></F>
      <div className="flex items-end gap-3 sm:col-span-2"><SubmitBtn>저장</SubmitBtn><Result state={state} /></div>
    </form>
  );
}

export function SiteSettingsForm({ nameKo, nameEn, adsEnabled, adsAvailable }: { nameKo: string; nameEn: string; adsEnabled: boolean; adsAvailable: boolean }) {
  const [state, action] = useActionState(saveSiteSettings, null);
  return (
    <form action={action} className="grid gap-3 sm:grid-cols-2">
      <F label="사이트명 (한국어)"><input name="name_ko" defaultValue={nameKo} required className={input} /></F>
      <F label="사이트명 (영어)"><input name="name_en" defaultValue={nameEn} required className={input} /></F>
      <label className="inline-flex items-center gap-2 text-sm sm:col-span-2">
        <input type="checkbox" name="ads_enabled" value="1" defaultChecked={adsEnabled} disabled={!adsAvailable} />
        광고 영역 사용 {adsAvailable ? '' : '(광고 서비스 미연결 — NEXT_PUBLIC_ADSENSE_CLIENT_ID 설정 후 사용 가능)'}
      </label>
      <div className="flex items-end gap-3 sm:col-span-2"><SubmitBtn>저장</SubmitBtn><Result state={state} /></div>
    </form>
  );
}
