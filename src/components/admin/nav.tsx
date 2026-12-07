'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils/cn';

const ITEMS = [
  ['/admin', '대시보드'],
  ['/admin/holidays', '공휴일'],
  ['/admin/texts', '화면 문구'],
  ['/admin/travel', '여행지'],
  ['/admin/ads', '광고'],
  ['/admin/pages', '개인정보처리방침'],
  ['/admin/account', '계정'],
] as const;

/** 휴대폰: 위쪽 가로 스크롤 탭 · 컴퓨터: 왼쪽 세로 메뉴 */
export function AdminNav() {
  const path = usePathname();
  return (
    <nav aria-label="관리자 메뉴" className="flex gap-1 overflow-x-auto px-3 pb-2 [scrollbar-width:none] md:flex-col md:overflow-visible md:pb-4">
      {ITEMS.map(([href, label]) => {
        const active = href === '/admin' ? path === '/admin' : path.startsWith(href);
        return (
          <Link
            key={href}
            href={href}
            aria-current={active ? 'page' : undefined}
            className={cn(
              'shrink-0 whitespace-nowrap rounded-full px-3.5 py-2 text-sm font-medium transition-colors md:rounded-lg',
              active ? 'bg-primary text-primary-foreground' : 'text-foreground/80 hover:bg-muted',
            )}
          >
            {label}
          </Link>
        );
      })}
    </nav>
  );
}
