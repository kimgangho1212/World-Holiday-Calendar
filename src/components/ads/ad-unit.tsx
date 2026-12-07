import { getTranslations } from 'next-intl/server';
import { ADS_ENABLED, ADSENSE_CLIENT_ID, ADSENSE_SLOTS } from '@/lib/site';
import { AdSlot } from './ad-slot';

/** 서버에서 환경변수를 읽어 광고 칸을 넣는다. 설정이 없으면 아무것도 출력하지 않는다. */
export async function AdUnit({ placement, className }: { placement: keyof typeof ADSENSE_SLOTS; className?: string }) {
  const slot = ADSENSE_SLOTS[placement];
  if (!ADS_ENABLED || !slot) return null;
  const t = await getTranslations('common');
  return <AdSlot client={ADSENSE_CLIENT_ID} slot={slot} label={t('advertisement')} className={className} />;
}
