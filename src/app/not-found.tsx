/** 언어 라우트 밖의 404 (예: 정적 파일 경로) — 루트 레이아웃이 없으므로 html 을 직접 렌더링 */
export default function RootNotFound() {
  return (
    <html lang="ko">
      <body style={{ fontFamily: 'system-ui, sans-serif', textAlign: 'center', padding: '4rem 1rem', background: '#F8FAFC', color: '#0F172A' }}>
        <h1>404 · 페이지를 찾을 수 없습니다</h1>
        <p>Page not found.</p>
        {/* eslint-disable-next-line @next/next/no-html-link-for-pages -- 루트 404는 라우터 밖 */}
        <a href="/" style={{ color: '#2563EB' }}>홈으로 / Home</a>
      </body>
    </html>
  );
}
