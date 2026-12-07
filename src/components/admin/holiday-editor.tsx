'use client';

import { useCallback, useEffect, useState, useTransition } from 'react';
import {
  addHolidayAction,
  deleteAddedHolidayAction,
  loadHolidaysAction,
  resetHolidayOverrideAction,
  saveHolidayOverrideAction,
  type ActionResult,
  type AdminHolidayRow,
} from '@/app/admin/actions';
import type { HolidayAdd, HolidayOverride } from '@/lib/content/types';
import { Card, Field, Notice, SubmitButton, btnCls, inputCls } from './ui';

const TYPE_LABEL: Record<string, string> = {
  public: '법정공휴일', substitute: '대체공휴일', temporary: '임시공휴일', bridge: '연휴 조정 휴무', workday: '대체근무일',
  bank: '은행 휴일', school: '학교 휴일', optional: '선택 휴일', observance: '기념일(쉬지 않음)',
};

type Loaded = Awaited<ReturnType<typeof loadHolidaysAction>>;

export function HolidayEditor({ countries, initialYear }: { countries: { code: string; name: string }[]; initialYear: number }) {
  const [country, setCountry] = useState('KR');
  const [year, setYear] = useState(initialYear);
  const [data, setData] = useState<Loaded | null>(null);
  const [state, setState] = useState<ActionResult | null>(null);
  const [editing, setEditing] = useState<string | null>(null);
  const [loading, startLoading] = useTransition();
  const [saving, startSaving] = useTransition();

  const load = useCallback(() => {
    startLoading(async () => setData(await loadHolidaysAction(country, year)));
  }, [country, year]);
  useEffect(load, [load]);

  const run = (fn: () => Promise<ActionResult>) =>
    startSaving(async () => {
      const r = await fn();
      setState(r);
      if (r.ok) {
        setEditing(null);
        setData(await loadHolidaysAction(country, year));
      }
    });

  const overrides = data?.content?.overrides ?? [];
  const added = data?.content?.added ?? [];
  const ov = (r: AdminHolidayRow) => overrides.find((o) => o.date === r.date && o.match === r.nameLocal);

  return (
    <div className="space-y-4">
      <Card>
        <div className="grid grid-cols-[1fr_auto] gap-3 sm:grid-cols-[1fr_9rem]">
          <Field label="나라">
            <select value={country} onChange={(e) => setCountry(e.target.value)} className={inputCls} aria-label="나라">
              {countries.map((c) => <option key={c.code} value={c.code}>{c.name} ({c.code})</option>)}
            </select>
          </Field>
          <div className="space-y-1">
            <span className="block text-sm font-medium">연도</span>
            <div className="flex items-center gap-1">
              <button type="button" className={btnCls('outline') + ' px-3'} onClick={() => setYear(year - 1)} aria-label="이전 연도">‹</button>
              <input type="number" value={year} min={1900} max={2100} onChange={(e) => setYear(Number(e.target.value) || year)} className={inputCls + ' w-20 text-center'} aria-label="연도" />
              <button type="button" className={btnCls('outline') + ' px-3'} onClick={() => setYear(year + 1)} aria-label="다음 연도">›</button>
            </div>
          </div>
        </div>
      </Card>

      <Notice state={state} />

      <Card title={`${countries.find((c) => c.code === country)?.name ?? country} ${year}년 공휴일`} desc={loading ? '불러오는 중…' : `${data?.rows.length ?? 0}개 · 줄을 누르면 고칠 수 있어요`}>
        <ul className="divide-y divide-border">
          {(data?.rows ?? []).map((r) => {
            const key = `${r.date}|${r.nameLocal}`;
            const o = ov(r);
            const open = editing === key;
            return (
              <li key={key} className="py-2">
                <button type="button" onClick={() => setEditing(open ? null : key)} className="flex w-full items-start gap-3 rounded-lg px-1 py-1.5 text-start hover:bg-muted/60">
                  <span className="w-[4.5rem] shrink-0 font-mono text-sm tabular-nums text-muted-foreground">{r.date.slice(5)}</span>
                  <span className="min-w-0 flex-1">
                    <span className={'block text-sm font-medium ' + (o?.hidden ? 'line-through opacity-50' : '')}>
                      {o?.nameKo || r.nameKo || o?.nameLocal || r.nameLocal}
                    </span>
                    <span className="block truncate text-xs text-muted-foreground">
                      {TYPE_LABEL[r.type] ?? r.type}{r.isMainDay ? ' · 당일' : ''} · {r.nameLocal}
                    </span>
                  </span>
                  {o && <span className="shrink-0 rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-semibold text-amber-800">{o.hidden ? '숨김' : '고침'}</span>}
                </button>
                {open && <OverrideForm row={r} country={country} current={o} saving={saving} onSave={(fd) => run(() => saveHolidayOverrideAction(fd))} onReset={() => run(() => resetHolidayOverrideAction(country, r.date, r.nameLocal))} />}
              </li>
            );
          })}
          {!loading && data && data.rows.length === 0 && <li className="py-3 text-sm text-muted-foreground">이 연도에 계산된 공휴일이 없습니다.</li>}
        </ul>
      </Card>

      <Card title="직접 추가한 공휴일" desc="임시공휴일·대체공휴일·대체근무일 등 계산에 없는 날을 추가합니다.">
        {added.length > 0 && (
          <ul className="mb-4 divide-y divide-border rounded-xl border border-border">
            {added.map((a: HolidayAdd) => (
              <li key={a.id} className="flex items-center gap-3 p-3 text-sm">
                <span className="w-[4.5rem] shrink-0 font-mono tabular-nums text-muted-foreground">{a.date.slice(5)}</span>
                <span className="min-w-0 flex-1">
                  <span className="block font-medium">{a.nameKo || a.nameLocal}</span>
                  <span className="block text-xs text-muted-foreground">{TYPE_LABEL[a.type]}{a.note ? ` · ${a.note}` : ''}</span>
                </span>
                <button type="button" disabled={saving} className={btnCls('danger') + ' px-3'} onClick={() => confirm('이 공휴일을 지울까요?') && run(() => deleteAddedHolidayAction(a.id))}>삭제</button>
              </li>
            ))}
          </ul>
        )}
        <form
          key={`${country}-${year}-${added.length}`}
          action={(fd) => run(() => addHolidayAction(fd))}
          className="grid gap-3 sm:grid-cols-2"
        >
          <input type="hidden" name="country" value={country} />
          <Field label="날짜"><input type="date" name="date" required defaultValue={`${year}-01-01`} min={`${year}-01-01`} max={`${year}-12-31`} className={inputCls} /></Field>
          <Field label="종류">
            <select name="type" defaultValue="temporary" className={inputCls}>
              {['temporary', 'public', 'substitute', 'bridge', 'workday', 'observance'].map((t) => <option key={t} value={t}>{TYPE_LABEL[t]}</option>)}
            </select>
          </Field>
          <Field label="이름 (현지어)"><input name="nameLocal" required placeholder="예: 임시공휴일" className={inputCls} /></Field>
          <Field label="이름 (한국어)" hint="비우면 현지어 이름으로 보입니다"><input name="nameKo" className={inputCls} /></Field>
          <Field label="이름 (영어)"><input name="nameEn" className={inputCls} /></Field>
          <Field label="메모 (선택)" hint="예: 2027년 6월 국무회의 의결"><input name="note" className={inputCls} /></Field>
          <div className="sm:col-span-2"><SubmitButton pending={saving} className="w-full sm:w-auto">공휴일 추가</SubmitButton></div>
        </form>
      </Card>
    </div>
  );
}

function OverrideForm({ row, country, current, saving, onSave, onReset }: { row: AdminHolidayRow; country: string; current?: HolidayOverride; saving: boolean; onSave: (fd: FormData) => void; onReset: () => void }) {
  return (
    <form action={onSave} className="mt-2 grid gap-3 rounded-xl bg-muted/50 p-3 sm:grid-cols-2">
      <input type="hidden" name="country" value={country} />
      <input type="hidden" name="date" value={row.date} />
      <input type="hidden" name="match" value={row.nameLocal} />
      <Field label="이름 (한국어)"><input name="nameKo" defaultValue={current?.nameKo ?? row.nameKo ?? ''} className={inputCls} /></Field>
      <Field label="이름 (현지어)"><input name="nameLocal" defaultValue={current?.nameLocal ?? row.nameLocal} className={inputCls} /></Field>
      <Field label="이름 (영어)"><input name="nameEn" defaultValue={current?.nameEn ?? row.nameEn} className={inputCls} /></Field>
      <Field label="메모"><input name="note" defaultValue={current?.note ?? ''} className={inputCls} /></Field>
      <label className="flex min-h-11 items-center gap-2 text-sm sm:col-span-2">
        <input type="checkbox" name="hidden" defaultChecked={current?.hidden} className="size-5" /> 사이트에서 이 공휴일 숨기기
      </label>
      <div className="flex flex-wrap gap-2 sm:col-span-2">
        <SubmitButton pending={saving}>저장</SubmitButton>
        {current && <button type="button" disabled={saving} onClick={onReset} className={btnCls('outline')}>원래대로</button>}
      </div>
    </form>
  );
}
