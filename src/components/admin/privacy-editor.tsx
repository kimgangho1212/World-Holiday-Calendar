'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { savePrivacyAction, type ActionResult } from '@/app/admin/actions';
import { Card, Notice, btnCls, inputCls } from './ui';

export function PrivacyEditor({ lang, text, defaultText, edited }: { lang: 'ko' | 'en'; text: string; defaultText: string; edited: boolean }) {
  const router = useRouter();
  const [value, setValue] = useState(text);
  const [state, setState] = useState<ActionResult | null>(null);
  const [pending, start] = useTransition();
  const run = (v: string | null) =>
    start(async () => {
      const r = await savePrivacyAction(lang, v);
      setState(r);
      if (r.ok) {
        if (v === null) setValue(defaultText);
        router.refresh();
      }
    });
  return (
    <Card title={lang === 'ko' ? '한국어' : 'English (그 밖의 언어 공통)'} desc={edited ? '고친 내용이 사이트에 나오고 있습니다.' : '처음 내용 그대로입니다.'}>
      <textarea value={value} onChange={(e) => setValue(e.target.value)} rows={18} className={inputCls + ' font-mono text-xs leading-relaxed'} aria-label={`개인정보처리방침 ${lang}`} />
      <div className="mt-3 flex flex-wrap gap-2">
        <button type="button" disabled={pending} onClick={() => run(value)} className={btnCls('primary')}>{pending ? '저장 중…' : '저장'}</button>
        {edited && <button type="button" disabled={pending} onClick={() => confirm('처음 내용으로 되돌릴까요?') && run(null)} className={btnCls('outline')}>원래대로</button>}
        <a href={lang === 'ko' ? '/privacy' : '/en/privacy'} target="_blank" className={btnCls('outline')}>사이트에서 보기</a>
      </div>
      <div className="mt-3"><Notice state={state} /></div>
    </Card>
  );
}
