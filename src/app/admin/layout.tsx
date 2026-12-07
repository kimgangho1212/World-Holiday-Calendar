import type { Metadata, Viewport } from 'next';
import '../globals.css';

export const metadata: Metadata = {
  title: '관리자 | World Holiday Calendar',
  robots: { index: false, follow: false, nocache: true },
};

export const viewport: Viewport = { width: 'device-width', initialScale: 1, themeColor: '#2563EB' };

/** 관리자 페이지 전용 바탕 (사이트 머리글·바닥글 없이, 한국어) */
export default function AdminRootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko">
      <body className="min-h-dvh bg-muted/40 antialiased">{children}</body>
    </html>
  );
}
