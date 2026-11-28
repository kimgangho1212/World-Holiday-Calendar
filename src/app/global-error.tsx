'use client';

/** 루트 레이아웃까지 실패한 경우의 최후 오류 화면 */
export default function GlobalError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <html lang="ko">
      <body style={{ fontFamily: 'system-ui, sans-serif', textAlign: 'center', padding: '4rem 1rem', background: '#F8FAFC', color: '#0F172A' }}>
        <h1>일시적인 오류가 발생했습니다 / Something went wrong</h1>
        <p>잠시 후 다시 시도해 주세요. Please try again shortly.</p>
        <button onClick={reset} style={{ marginTop: 16, padding: '8px 16px', background: '#2563EB', color: '#fff', border: 0, borderRadius: 6 }}>다시 시도 / Retry</button>
      </body>
    </html>
  );
}
