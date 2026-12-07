'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { deleteAdUnitAction, saveAdSettingsAction, saveAdUnitAction, uploadAdImageAction, type ActionResult } from '@/app/admin/actions';
import { AD_PLACEMENTS, AD_PLACEMENT_LABELS, type AdUnitConfig, type SiteContent } from '@/lib/content/types';
import { Card, Field, Notice, SubmitButton, Toggle, btnCls, inputCls } from './ui';

const KIND_LABEL = { image: '그림 광고 (그림 + 링크)', html: '광고 코드 붙여넣기 (HTML)', adsense: '구글 애드센스 광고 단위' } as const;

export function AdsEditor({ ads }: { ads: SiteContent['ads'] }) {
  const router = useRouter();
  const [state, setState] = useState<ActionResult | null>(null);
  const [open, setOpen] = useState<string | null>(null);
  const [pending, start] = useTransition();
  const run = (fn: () => Promise<ActionResult>) =>
    start(async () => {
      const r = await fn();
      setState(r);
      if (r.ok) {
        setOpen(null);
        router.refresh();
      }
    });

  return (
    <div className="space-y-4">
      <Notice state={state} />
      <Card
        title="광고 전체 켜기·끄기"
        desc={ads.enabled ? '지금 광고가 사이트에 나오고 있습니다.' : '지금은 광고가 꺼져 있어 사이트에 아무 광고도 나오지 않습니다.'}
      >
        <form action={(fd) => run(() => saveAdSettingsAction(fd))} className="space-y-3">
          <Toggle name="enabled" defaultChecked={ads.enabled} label="광고 전체 켜기" />
          <p className="rounded-lg bg-amber-50 p-3 text-xs leading-relaxed text-amber-900">
            지금 쓰는 Vercel 무료(Hobby) 요금제는 개인·비상업용만 허용합니다. 광고를 켜기 전에 Vercel Pro로 바꾸거나 다른 호스팅으로 옮겨야 합니다.
          </p>
          <Field label="구글 애드센스 게시자 ID (선택)" hint="애드센스 > 계정 > 계정 정보의 ca-pub-로 시작하는 값. 넣으면 ads.txt가 자동으로 만들어집니다.">
            <input name="adsenseClientId" defaultValue={ads.adsenseClientId} placeholder="ca-pub-0000000000000000" className={inputCls} autoCapitalize="none" />
          </Field>
          <SubmitButton pending={pending}>설정 저장</SubmitButton>
        </form>
      </Card>

      <Card title="광고 목록" desc="위치마다 켜져 있고 기간 안에 있는 첫 번째 광고 하나가 나옵니다." actions={<button type="button" className={btnCls('primary')} onClick={() => setOpen('new')}>+ 새 광고</button>}>
        {open === 'new' && <AdForm pending={pending} onSave={(fd) => run(() => saveAdUnitAction(fd))} onCancel={() => setOpen(null)} />}
        <ul className="space-y-2">
          {ads.units.map((u) => (
            <li key={u.id} className="rounded-xl border border-border p-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="min-w-0">
                  <p className="font-semibold">{u.name}</p>
                  <p className="text-xs text-muted-foreground">
                    {AD_PLACEMENT_LABELS[u.placement]} · {KIND_LABEL[u.kind].split(' (')[0]}
                    {(u.startDate || u.endDate) && ` · ${u.startDate || '처음'} ~ ${u.endDate || '계속'}`}
                  </p>
                </div>
                <span className={'rounded-full px-2 py-0.5 text-[11px] font-semibold ' + (u.enabled ? 'bg-emerald-100 text-emerald-800' : 'bg-muted')}>{u.enabled ? '켜짐' : '꺼짐'}</span>
              </div>
              <div className="mt-2 flex flex-wrap gap-2">
                <button type="button" className={btnCls('outline')} onClick={() => setOpen(open === u.id ? null : u.id)}>{open === u.id ? '닫기' : '고치기'}</button>
                <button type="button" disabled={pending} className={btnCls('danger')} onClick={() => confirm('이 광고를 지울까요?') && run(() => deleteAdUnitAction(u.id))}>삭제</button>
              </div>
              {open === u.id && <AdForm unit={u} pending={pending} onSave={(fd) => run(() => saveAdUnitAction(fd))} onCancel={() => setOpen(null)} />}
            </li>
          ))}
          {ads.units.length === 0 && open !== 'new' && <li className="text-sm text-muted-foreground">아직 만든 광고가 없습니다.</li>}
        </ul>
      </Card>
    </div>
  );
}

function AdForm({ unit, pending, onSave, onCancel }: { unit?: AdUnitConfig; pending: boolean; onSave: (fd: FormData) => void; onCancel: () => void }) {
  const [kind, setKind] = useState<AdUnitConfig['kind']>(unit?.kind ?? 'image');
  const [imageUrl, setImageUrl] = useState(unit?.imageUrl ?? '');
  const [upload, setUpload] = useState<ActionResult | null>(null);
  const [uploading, startUpload] = useTransition();

  const onFile = (file: File | undefined) => {
    if (!file) return;
    const fd = new FormData();
    fd.set('file', file);
    startUpload(async () => {
      const r = await uploadAdImageAction(fd);
      setUpload(r);
      if (r.ok && r.url) setImageUrl(r.url);
    });
  };

  return (
    <form action={onSave} className="my-3 grid gap-3 rounded-xl bg-muted/50 p-3 sm:grid-cols-2">
      <input type="hidden" name="id" value={unit?.id ?? ''} />
      <Field label="광고 이름 (관리용)"><input name="name" required defaultValue={unit?.name} placeholder="예: 여행사 12월 배너" className={inputCls} /></Field>
      <Field label="위치">
        <select name="placement" defaultValue={unit?.placement ?? 'footer'} className={inputCls}>
          {AD_PLACEMENTS.map((p) => <option key={p} value={p}>{AD_PLACEMENT_LABELS[p]}</option>)}
        </select>
      </Field>
      <Field label="종류" className="sm:col-span-2">
        <select name="kind" value={kind} onChange={(e) => setKind(e.target.value as AdUnitConfig['kind'])} className={inputCls}>
          {(Object.keys(KIND_LABEL) as AdUnitConfig['kind'][]).map((k) => <option key={k} value={k}>{KIND_LABEL[k]}</option>)}
        </select>
      </Field>

      {kind === 'image' && (
        <>
          <Field label="그림 올리기" hint="PNG·JPG·GIF·WEBP, 2MB 이하. 가로로 긴 배너(예: 728×90, 휴대폰 320×100)를 권장합니다.">
            <input type="file" accept="image/png,image/jpeg,image/gif,image/webp" onChange={(e) => onFile(e.target.files?.[0])} className={inputCls} />
          </Field>
          <Field label="또는 그림 주소" hint="https:// 로 시작">
            <input name="imageUrl" value={imageUrl} onChange={(e) => setImageUrl(e.target.value)} className={inputCls} />
          </Field>
          {uploading && <p className="text-sm sm:col-span-2">올리는 중…</p>}
          {upload && <div className="sm:col-span-2"><Notice state={upload} /></div>}
          {imageUrl && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={imageUrl} alt="미리보기" className="max-h-40 w-auto max-w-full rounded-lg border border-border sm:col-span-2" />
          )}
          <Field label="누르면 갈 주소" hint="https:// 로 시작"><input name="linkUrl" defaultValue={unit?.linkUrl} className={inputCls} /></Field>
          <Field label="그림 설명 (대체 글)"><input name="alt" defaultValue={unit?.alt} className={inputCls} /></Field>
        </>
      )}
      {kind === 'html' && (
        <>
          <Field label="광고 코드" hint="광고 회사에서 받은 코드를 그대로 붙여 넣으세요. 사이트와 분리된 틀 안에서만 실행됩니다." className="sm:col-span-2">
            <textarea name="html" rows={6} defaultValue={unit?.html} className={inputCls + ' font-mono text-xs'} />
          </Field>
          <Field label="높이 (px)"><input name="height" type="number" min={50} max={1000} defaultValue={unit?.height ?? 250} className={inputCls} /></Field>
        </>
      )}
      {kind === 'adsense' && (
        <Field label="애드센스 광고 단위 ID (숫자)" hint="애드센스 > 광고 > 광고 단위별에서 만든 디스플레이 광고의 data-ad-slot 숫자" className="sm:col-span-2">
          <input name="adsenseSlot" inputMode="numeric" defaultValue={unit?.adsenseSlot} className={inputCls} />
        </Field>
      )}

      <Field label="시작일 (선택)"><input name="startDate" type="date" defaultValue={unit?.startDate} className={inputCls} /></Field>
      <Field label="종료일 (선택)"><input name="endDate" type="date" defaultValue={unit?.endDate} className={inputCls} /></Field>
      <div className="sm:col-span-2"><Toggle name="enabled" defaultChecked={unit?.enabled ?? true} label="이 광고 켜기" /></div>
      <div className="flex flex-wrap gap-2 sm:col-span-2">
        <SubmitButton pending={pending}>저장</SubmitButton>
        <button type="button" className={btnCls('outline')} onClick={onCancel}>취소</button>
      </div>
    </form>
  );
}
