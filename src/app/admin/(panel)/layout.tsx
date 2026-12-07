import { requireAdmin } from '@/lib/admin/session';
import { storageBackend } from '@/lib/content/store';
import { AdminNav } from '@/components/admin/nav';
import { logoutAction } from '../actions';

export const dynamic = 'force-dynamic';

/** 로그인한 관리자만: 여기서 막히면 /admin/login 으로 이동 */
export default async function AdminPanelLayout({ children }: { children: React.ReactNode }) {
  const user = await requireAdmin();
  const backend = storageBackend();
  return (
    <div className="md:flex">
      <header className="sticky top-0 z-30 border-b border-border bg-card/95 backdrop-blur md:static md:h-dvh md:w-60 md:shrink-0 md:border-b-0 md:border-e">
        <div className="flex items-center justify-between gap-2 px-4 py-3">
          <div className="min-w-0">
            <p className="truncate text-sm font-bold">WHC 관리자</p>
            <p className="truncate text-xs text-muted-foreground">{user}</p>
          </div>
          <div className="flex items-center gap-1">
            <a href="/" target="_blank" className="rounded-lg px-2 py-2 text-xs text-muted-foreground hover:bg-muted">사이트 보기</a>
            <form action={logoutAction}>
              <button className="rounded-lg px-2 py-2 text-xs text-muted-foreground hover:bg-muted">로그아웃</button>
            </form>
          </div>
        </div>
        <AdminNav />
      </header>
      <main className="mx-auto w-full max-w-5xl space-y-4 p-4 pb-16 md:p-6">
        {backend === 'none' && (
          <p className="rounded-xl bg-amber-50 p-3 text-sm text-amber-900">저장소(Vercel Blob)가 연결되지 않아 지금은 보기만 할 수 있고 저장은 되지 않습니다.</p>
        )}
        {children}
      </main>
    </div>
  );
}
