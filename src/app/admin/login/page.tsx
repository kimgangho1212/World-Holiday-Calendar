import { redirect } from 'next/navigation';
import { currentAdmin, sessionSecret } from '@/lib/admin/session';
import { LoginForm } from './login-form';

export const dynamic = 'force-dynamic';

export default async function AdminLoginPage() {
  if (await currentAdmin()) redirect('/admin');
  return (
    <main className="flex min-h-dvh items-center justify-center p-4">
      <div className="w-full max-w-sm rounded-2xl border border-border bg-card p-6 shadow-sm">
        <h1 className="text-xl font-bold">관리자 로그인</h1>
        <p className="mt-1 text-sm text-muted-foreground">World Holiday Calendar 관리자만 들어올 수 있습니다.</p>
        {sessionSecret() ? <LoginForm /> : <p className="mt-4 rounded-lg bg-muted p-3 text-sm">관리자 기능이 아직 설정되지 않았습니다.</p>}
      </div>
    </main>
  );
}
