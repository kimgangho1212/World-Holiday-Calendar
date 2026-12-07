import { getTranslations } from 'next-intl/server';
import { getSiteContent } from '@/lib/content/store';
import { pickAd, seoulToday } from '@/lib/content/apply';
import type { AdPlacement } from '@/lib/content/types';
import { cn } from '@/lib/utils/cn';
import { AdSlot } from './ad-slot';

/**
 * 광고 한 칸 — 관리자 페이지 '광고 관리'에서 정한 광고를 보여 준다.
 * 전체 광고 스위치가 꺼져 있거나 이 위치에 켜진 광고가 없으면 아무것도 출력하지 않는다(빈 자리도 없음).
 */
export async function AdUnit({ placement, className }: { placement: AdPlacement; className?: string }) {
  const content = await getSiteContent();
  const ad = pickAd(content, placement, seoulToday());
  if (!ad) return null;
  const t = await getTranslations('common');
  const label = t('advertisement');

  if (ad.kind === 'adsense') {
    return <AdSlot client={content.ads.adsenseClientId} slot={ad.adsenseSlot!} label={label} className={className} />;
  }
  return (
    <aside aria-label={label} className={cn('mx-auto w-full overflow-hidden', className)} data-ad-placement={placement}>
      <p className="mb-1 text-center text-[10px] uppercase tracking-wider text-muted-foreground">{label}</p>
      {ad.kind === 'image' ? (
        ad.linkUrl ? (
          <a href={ad.linkUrl} target="_blank" rel="sponsored noopener noreferrer" className="block">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={ad.imageUrl} alt={ad.alt || ad.name} loading="lazy" className="mx-auto h-auto max-h-[400px] w-auto max-w-full rounded-lg" />
          </a>
        ) : (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={ad.imageUrl} alt={ad.alt || ad.name} loading="lazy" className="mx-auto h-auto max-h-[400px] w-auto max-w-full rounded-lg" />
        )
      ) : (
        // 직접 넣은 광고 코드는 사이트와 분리된 틀(iframe) 안에서만 실행한다
        <iframe
          title={ad.name}
          srcDoc={ad.html}
          sandbox="allow-scripts allow-popups allow-popups-to-escape-sandbox"
          referrerPolicy="no-referrer"
          loading="lazy"
          className="mx-auto block w-full border-0"
          style={{ height: ad.height ?? 250 }}
        />
      )}
    </aside>
  );
}
