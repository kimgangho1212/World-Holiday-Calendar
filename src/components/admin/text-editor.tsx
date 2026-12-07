'use client';

import { useMemo, useState, useTransition } from 'react';
import { saveMessagesAction, type ActionResult } from '@/app/admin/actions';
import { Notice, btnCls, inputCls } from './ui';

const GROUPS: Record<string, string> = {
  site: '사이트 이름·소개', nav: '메뉴', search: '검색', home: '첫 화면', year: '연도 이동', stats: '통계', calendar: '달력', table: '공휴일 표',
  type: '공휴일 종류', status: '확정 상태', notice: '안내문', country: '나라 페이지', actions: '버튼', detail: '공휴일 상세', calendarSystem: '달력 종류',
  continent: '대륙', world: '세계 공휴일', compare: '나라 비교', golden: '황금연휴', business: '영업일 계산', today: '오늘의 공휴일', favorites: '즐겨찾기',
  auth: '로그인', account: '내 계정', about: '소개 페이지', admin: '관리', common: '공통', travel: '추천 여행지',
};

export function TextEditor({ lang, base, reference, overrides }: { lang: string; base: Record<string, string>; reference: Record<string, string> | null; overrides: Record<string, string> }) {
  const [q, setQ] = useState('');
  const [group, setGroup] = useState('');
  const [onlyChanged, setOnlyChanged] = useState(false);
  const [saved, setSaved] = useState(overrides);
  const [draft, setDraft] = useState<Record<string, string | null>>({});
  const [state, setState] = useState<ActionResult | null>(null);
  const [pending, start] = useTransition();

  const keys = useMemo(() => Object.keys(base), [base]);
  const groups = useMemo(() => [...new Set(keys.map((k) => k.split('.')[0]))], [keys]);
  const value = (k: string) => (k in draft ? (draft[k] ?? base[k]) : (saved[k] ?? base[k]));
  const isChanged = (k: string) => (k in draft ? draft[k] !== null : k in saved);
  const needle = q.trim().toLowerCase();
  const shown = keys.filter((k) => {
    if (group && !k.startsWith(group + '.')) return false;
    if (onlyChanged && !isChanged(k)) return false;
    if (!needle) return true;
    return k.toLowerCase().includes(needle) || value(k).toLowerCase().includes(needle) || (reference?.[k] ?? '').toLowerCase().includes(needle);
  });
  const LIMIT = 80;
  const nDraft = Object.keys(draft).length;

  const save = () =>
    start(async () => {
      const r = await saveMessagesAction(lang, draft);
      setState(r);
      if (r.ok) {
        const next = { ...saved };
        for (const [k, v] of Object.entries(draft)) {
          if (v === null) delete next[k];
          else next[k] = v;
        }
        setSaved(next);
        setDraft({});
      }
    });

  return (
    <div className="space-y-3">
      <div className="grid gap-2 rounded-2xl border border-border bg-card p-3 sm:grid-cols-[1fr_12rem_auto] sm:items-center">
        <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="찾을 글자 (예: 황금연휴)" className={inputCls} aria-label="문구 검색" />
        <select value={group} onChange={(e) => setGroup(e.target.value)} className={inputCls} aria-label="구역">
          <option value="">모든 구역</option>
          {groups.map((g) => <option key={g} value={g}>{GROUPS[g] ?? g}</option>)}
        </select>
        <label className="flex min-h-11 items-center gap-2 text-sm"><input type="checkbox" checked={onlyChanged} onChange={(e) => setOnlyChanged(e.target.checked)} className="size-5" /> 바꾼 것만</label>
      </div>
      <Notice state={state} />
      <p className="text-xs text-muted-foreground">{shown.length}개{shown.length > LIMIT ? ` 중 ${LIMIT}개 표시 — 검색으로 좁혀 주세요` : ''}</p>
      <ul className="space-y-2">
        {shown.slice(0, LIMIT).map((k) => {
          const v = value(k);
          return (
            <li key={k} className={'rounded-xl border bg-card p-3 ' + (isChanged(k) ? 'border-amber-300' : 'border-border')}>
              <div className="mb-1 flex items-center justify-between gap-2">
                <span className="truncate text-xs text-muted-foreground">{GROUPS[k.split('.')[0]] ?? ''} · <code>{k}</code></span>
                {isChanged(k) && (
                  <button type="button" className="shrink-0 text-xs text-primary underline" onClick={() => setDraft({ ...draft, [k]: null })}>원래대로</button>
                )}
              </div>
              {reference?.[k] && <p className="mb-1 text-xs text-muted-foreground">한국어: {reference[k]}</p>}
              <textarea
                value={v}
                rows={v.length > 60 ? 3 : 1}
                onChange={(e) => {
                  const next = { ...draft };
                  if (e.target.value === (saved[k] ?? base[k])) delete next[k];
                  else next[k] = e.target.value === base[k] ? null : e.target.value;
                  setDraft(next);
                }}
                className={inputCls + ' resize-y'}
                aria-label={k}
              />
              {isChanged(k) && <p className="mt-1 text-xs text-muted-foreground">원래: {base[k]}</p>}
            </li>
          );
        })}
      </ul>
      <div className="sticky bottom-0 -mx-4 border-t border-border bg-card/95 p-3 backdrop-blur md:mx-0 md:rounded-xl md:border">
        <button type="button" disabled={pending || nDraft === 0} onClick={save} className={btnCls('primary') + ' w-full'}>
          {pending ? '저장 중…' : nDraft ? `바꾼 ${nDraft}개 저장` : '바꾼 내용 없음'}
        </button>
      </div>
    </div>
  );
}
