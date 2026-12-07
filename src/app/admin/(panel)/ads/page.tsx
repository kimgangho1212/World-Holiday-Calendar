import { readSiteContentFresh } from '@/lib/content/store';
import { AdsEditor } from '@/components/admin/ads-editor';

export default async function AdminAdsPage() {
  const c = await readSiteContentFresh();
  return (
    <>
      <h1 className="text-xl font-bold">광고 관리</h1>
      <AdsEditor ads={c.ads} />
    </>
  );
}
