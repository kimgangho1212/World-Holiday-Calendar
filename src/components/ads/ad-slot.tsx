'use client';

import { useEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils/cn';

declare global {
  interface Window { adsbygoogle?: unknown[] }
}

type Props = {
  client: string;
  slot: string;
  label: string;
  className?: string;
};

/**
 * 반응형 디스플레이 광고 한 칸.
 * - 게시자 ID·슬롯 ID가 없으면 아무것도 그리지 않는다(빈 자리도 남기지 않음).
 * - 광고가 늦게 떠도 화면이 밀리지 않게 최소 높이를 미리 잡아 둔다.
 * - 페이지 이동(클라이언트 라우팅) 때마다 새 광고를 요청한다.
 */
export function AdSlot({ client, slot, label, className }: Props) {
  const ref = useRef<HTMLModElement>(null);
  const pathname = usePathname();

  useEffect(() => {
    const el = ref.current;
    if (!el || el.getAttribute('data-adsbygoogle-status')) return;
    try {
      (window.adsbygoogle = window.adsbygoogle || []).push({});
    } catch {
      /* 광고 차단기 등으로 실패해도 페이지는 그대로 둔다 */
    }
  }, [pathname]);

  if (!client || !slot) return null;
  return (
    <aside aria-label={label} className={cn('mx-auto w-full overflow-hidden', className)}>
      <p className="mb-1 text-center text-[10px] uppercase tracking-wider text-muted-foreground">{label}</p>
      <ins
        key={pathname}
        ref={ref}
        className="adsbygoogle block min-h-[100px]"
        style={{ display: 'block' }}
        data-ad-client={client}
        data-ad-slot={slot}
        data-ad-format="auto"
        data-full-width-responsive="true"
      />
    </aside>
  );
}
