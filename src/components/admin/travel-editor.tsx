'use client';

import { useMemo, useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import type { TravelSpot } from '@/data/travel';
import {
  deleteTravelSpotAction,
  resetTravelSpotAction,
  saveTravelSpotAction,
  setTravelHiddenAction,
  type ActionResult,
} from '@/app/admin/actions';
import { Card, Field, Notice, SubmitButton, btnCls, inputCls } from './ui';

export type AdminSpot = { spot: TravelSpot; isBase: boolean; edited: boolean; hidden: boolean };

export function TravelEditor({ spots, countries }: { spots: AdminSpot[]; countries: { code: string; name: string }[] }) {
  const router = useRouter();
  const [country, setCountry] = useState('');
  const [q, setQ] = useState('');
  const [open, setOpen] = useState<string | null>(null);
  const [state, setState] = useState<ActionResult | null>(null);
  const [pending, start] = useTransition();
  const nameOf = useMemo(() => new Map(countries.map((c) => [c.code, c.name])), [countries]);
  const usedCountries = [...new Set(spots.map((s) => s.spot.country))].sort((a, b) => (nameOf.get(a) ?? a).localeCompare(nameOf.get(b) ?? b, 'ko'));

  const run = (fn: () => Promise<ActionResult>) =>
    start(async () => {
      const r = await fn();
      setState(r);
      if (r.ok) {
        setOpen(null);
        router.refresh();
      }
    });

  const needle = q.trim().toLowerCase();
  const shown = spots.filter(
    (s) => (!country || s.spot.country === country) && (!needle || `${s.spot.name.ko} ${s.spot.name.en} ${nameOf.get(s.spot.country)}`.toLowerCase().includes(needle)),
  );

  return (
    <div className="space-y-4">
      <div className="grid gap-2 rounded-2xl border border-border bg-card p-3 sm:grid-cols-2">
        <select value={country} onChange={(e) => setCountry(e.target.value)} className={inputCls} aria-label="나라 거르기">
          <option value="">모든 나라 ({spots.length}곳)</option>
          {usedCountries.map((c) => <option key={c} value={c}>{nameOf.get(c) ?? c}</option>)}
        </select>
        <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="여행지 이름 검색" className={inputCls} aria-label="여행지 검색" />
      </div>
      <Notice state={state} />
      <ul className="grid gap-3 lg:grid-cols-2">
        {shown.map(({ spot, isBase, edited, hidden }) => (
          <li key={spot.id} className={'rounded-2xl border bg-card p-4 ' + (hidden ? 'border-dashed opacity-60' : 'border-border')}>
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <p className="font-semibold">{spot.name.ko} <span className="text-xs font-normal text-muted-foreground">{nameOf.get(spot.country)}</span></p>
                <p className="mt-0.5 text-sm text-muted-foreground">{spot.blurb.ko}</p>
                <p className="mt-1 text-xs text-muted-foreground">가기 좋은 달: {spot.months.join(', ')}월</p>
              </div>
              <div className="flex shrink-0 flex-col items-end gap-1">
                {!isBase && <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[11px] font-semibold text-emerald-800">추가함</span>}
                {edited && <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-semibold text-amber-800">고침</span>}
                {hidden && <span className="rounded-full bg-muted px-2 py-0.5 text-[11px] font-semibold">숨김</span>}
              </div>
            </div>
            <div className="mt-3 flex flex-wrap gap-2">
              <button type="button" className={btnCls('outline')} onClick={() => setOpen(open === spot.id ? null : spot.id)}>{open === spot.id ? '닫기' : '고치기'}</button>
              <button type="button" disabled={pending} className={btnCls('outline')} onClick={() => run(() => setTravelHiddenAction(spot.id, !hidden))}>{hidden ? '다시 보이기' : '숨기기'}</button>
              {edited && <button type="button" disabled={pending} className={btnCls('outline')} onClick={() => run(() => resetTravelSpotAction(spot.id))}>원래대로</button>}
              {!isBase && <button type="button" disabled={pending} className={btnCls('danger')} onClick={() => confirm('이 여행지를 지울까요?') && run(() => deleteTravelSpotAction(spot.id))}>삭제</button>}
            </div>
            {open === spot.id && <SpotForm spot={spot} isBase={isBase} countries={countries} pending={pending} onSave={(fd) => run(() => saveTravelSpotAction(fd))} />}
          </li>
        ))}
      </ul>
      <Card title="새 여행지 추가">
        <SpotForm key={spots.length} countries={countries} pending={pending} onSave={(fd) => run(() => saveTravelSpotAction(fd))} defaultCountry={country || 'KR'} />
      </Card>
    </div>
  );
}

function SpotForm({ spot, isBase, countries, pending, onSave, defaultCountry }: { spot?: TravelSpot; isBase?: boolean; countries: { code: string; name: string }[]; pending: boolean; onSave: (fd: FormData) => void; defaultCountry?: string }) {
  return (
    <form action={onSave} className="mt-3 grid gap-3 sm:grid-cols-2">
      <input type="hidden" name="id" value={spot?.id ?? ''} />
      <input type="hidden" name="isBase" value={isBase ? '1' : '0'} />
      <Field label="나라">
        <select name="country" defaultValue={spot?.country ?? defaultCountry} className={inputCls} disabled={isBase}>
          {countries.map((c) => <option key={c.code} value={c.code}>{c.name}</option>)}
        </select>
        {isBase && <input type="hidden" name="country" value={spot!.country} />}
      </Field>
      <div className="grid grid-cols-2 gap-2">
        <Field label="위도"><input name="lat" type="number" step="0.0001" min={-90} max={90} required defaultValue={spot?.lat} className={inputCls} /></Field>
        <Field label="경도"><input name="lng" type="number" step="0.0001" min={-180} max={180} required defaultValue={spot?.lng} className={inputCls} /></Field>
      </div>
      <Field label="이름 (한국어)"><input name="nameKo" required defaultValue={spot?.name.ko} className={inputCls} /></Field>
      <Field label="이름 (영어)"><input name="nameEn" defaultValue={spot?.name.en} className={inputCls} /></Field>
      <Field label="소개 (한국어)"><textarea name="blurbKo" rows={2} defaultValue={spot?.blurb.ko} className={inputCls} /></Field>
      <Field label="소개 (영어)"><textarea name="blurbEn" rows={2} defaultValue={spot?.blurb.en} className={inputCls} /></Field>
      <fieldset className="sm:col-span-2">
        <legend className="text-sm font-medium">가기 좋은 달</legend>
        <div className="mt-1 grid grid-cols-6 gap-1.5 sm:grid-cols-12">
          {Array.from({ length: 12 }, (_, i) => i + 1).map((m) => (
            <label key={m} className="flex min-h-11 cursor-pointer items-center justify-center rounded-lg border border-border text-sm has-[:checked]:border-primary has-[:checked]:bg-primary/10 has-[:checked]:font-semibold">
              <input type="checkbox" name="months" value={m} defaultChecked={spot?.months.includes(m)} className="sr-only" />
              {m}월
            </label>
          ))}
        </div>
      </fieldset>
      <div className="sm:col-span-2"><SubmitButton pending={pending}>{spot ? '저장' : '여행지 추가'}</SubmitButton></div>
    </form>
  );
}
