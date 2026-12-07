import Link from 'next/link';
import { readSiteContentFresh, storageBackend } from '@/lib/content/store';
import { getAdminCredential } from '@/lib/admin/session';

export default async function AdminDashboard() {
  const c = await readSiteContentFresh();
  const cred = await getAdminCredential();
  const nMessages = Object.values(c.messages).reduce((n, m) => n + Object.keys(m).length, 0);
  const stats: [string, string | number, string][] = [
    ['공휴일 고침·숨김', c.holidays.overrides.length, '/admin/holidays'],
    ['추가한 공휴일', c.holidays.added.length, '/admin/holidays'],
    ['바꾼 화면 문구', nMessages, '/admin/texts'],
    ['여행지 고침·추가', Object.keys(c.travel.edited).length + c.travel.added.length + c.travel.hidden.length, '/admin/travel'],
    ['광고', c.ads.enabled ? `켜짐 (${c.ads.units.filter((u) => u.enabled).length}개)` : '꺼짐', '/admin/ads'],
  ];
  const fmt = (v?: string) => (v ? new Date(v).toLocaleString('ko-KR', { timeZone: 'Asia/Seoul' }) : '아직 없음');
  return (
    <>
      <h1 className="text-xl font-bold">대시보드</h1>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {stats.map(([k, v, href]) => (
          <Link key={k} href={href} className="rounded-2xl border border-border bg-card p-4 hover:border-primary">
            <p className="text-xs text-muted-foreground">{k}</p>
            <p className="mt-1 text-xl font-bold">{v}</p>
          </Link>
        ))}
      </div>
      <section className="rounded-2xl border border-border bg-card p-4 text-sm sm:p-5">
        <h2 className="font-bold">상태</h2>
        <ul className="mt-2 space-y-1.5">
          <li>마지막 저장: {fmt(c.updatedAt)}</li>
          <li>저장 위치: {storageBackend() === 'blob' ? 'Vercel Blob (비공개)' : storageBackend() === 'local' ? '내 컴퓨터 .data 폴더 (개발용)' : '연결 안 됨'}</li>
          <li>관리자 계정: {cred?.source === 'stored' ? '관리자 화면에서 바꾼 아이디·비밀번호 사용 중' : '처음 설정된 아이디·비밀번호 사용 중'} — <Link href="/admin/account" className="text-primary underline">바꾸기</Link></li>
        </ul>
      </section>
      <section className="rounded-2xl border border-border bg-card p-4 text-sm sm:p-5">
        <h2 className="font-bold">무엇을 할 수 있나요?</h2>
        <ul className="mt-2 list-disc space-y-1.5 ps-5">
          <li><b>공휴일</b>: 나라·연도를 골라 공휴일 이름을 고치거나 숨기고, 임시공휴일 같은 날을 새로 추가합니다.</li>
          <li><b>화면 문구</b>: 사이트에 보이는 모든 글자(제목·버튼·안내문)를 언어별로 바꿉니다.</li>
          <li><b>여행지</b>: 나라별 추천 여행지를 고치거나 숨기고 새로 추가합니다.</li>
          <li><b>광고</b>: 광고를 만들고 위치·기간을 정합니다. 맨 위 &lsquo;광고 전체 켜기&rsquo;를 켜야 사이트에 나옵니다.</li>
          <li><b>개인정보처리방침</b>: 방침 본문을 고칩니다.</li>
        </ul>
        <p className="mt-2 text-xs text-muted-foreground">저장하면 사이트에 바로 반영됩니다. 고친 내용은 언제든 &lsquo;원래대로&rsquo;로 되돌릴 수 있습니다.</p>
      </section>
    </>
  );
}
