'use client';

import { useActionState } from 'react';
import { changePasswordAction } from '@/app/admin/actions';
import { Card, Field, Notice, SubmitButton, inputCls } from './ui';

export function AccountForm({ username }: { username: string }) {
  const [state, action, pending] = useActionState(changePasswordAction, null);
  return (
    <Card title="아이디·비밀번호 바꾸기" desc="바꾸면 다른 기기에서 로그인된 관리자 화면은 자동으로 로그아웃됩니다.">
      <form action={action} className="grid max-w-md gap-3">
        <Field label="지금 비밀번호"><input name="current" type="password" autoComplete="current-password" required className={inputCls} /></Field>
        <Field label="아이디" hint="영문·숫자·. _ - 4~32자"><input name="username" defaultValue={username} required autoCapitalize="none" autoComplete="username" className={inputCls} /></Field>
        <Field label="새 비밀번호" hint="10자 이상"><input name="next" type="password" autoComplete="new-password" required minLength={10} className={inputCls} /></Field>
        <Field label="새 비밀번호 확인"><input name="confirm" type="password" autoComplete="new-password" required minLength={10} className={inputCls} /></Field>
        <Notice state={state} />
        <SubmitButton pending={pending}>바꾸기</SubmitButton>
      </form>
    </Card>
  );
}
