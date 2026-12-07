'use client';

import { useActionState } from 'react';
import { loginAction } from '../actions';
import { Field, Notice, SubmitButton, inputCls } from '@/components/admin/ui';

export function LoginForm() {
  const [state, action, pending] = useActionState(loginAction, null);
  return (
    <form action={action} className="mt-5 space-y-4">
      <Field label="아이디">
        <input name="username" autoComplete="username" required autoCapitalize="none" className={inputCls} />
      </Field>
      <Field label="비밀번호">
        <input name="password" type="password" autoComplete="current-password" required className={inputCls} />
      </Field>
      {state && !state.ok && <Notice state={state} />}
      <SubmitButton pending={pending} className="w-full">로그인</SubmitButton>
    </form>
  );
}
