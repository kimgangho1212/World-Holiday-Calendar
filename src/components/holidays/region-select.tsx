'use client';
import { useTranslations } from 'next-intl';
import { useRouter } from '@/i18n/navigation';

export function RegionSelect({ code, year, region, regions }: { code: string; year: number; region: string | null; regions: { code: string; name: string }[] }) {
  const t = useTranslations('country');
  const router = useRouter();
  return (
    <label className="no-print flex items-center gap-2 text-sm">
      <span className="font-medium">{t('region')}</span>
      <select
        className="h-8 max-w-64 rounded-md border border-border bg-card px-2"
        value={region ?? ''}
        onChange={(e) => router.push(`/holidays/${code.toLowerCase()}/${year}${e.target.value ? `/${e.target.value.toLowerCase()}` : ''}`)}
      >
        <option value="">{t('allRegions')}</option>
        {regions.map((r) => (
          <option key={r.code} value={r.code}>{r.name} ({r.code})</option>
        ))}
      </select>
    </label>
  );
}
