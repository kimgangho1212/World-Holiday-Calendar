'use client';
import { useTranslations } from 'next-intl';
import { Badge } from '@/components/ui/badge';
import type { HolidayStatus, HolidayType } from '@/lib/holidays/types';

const STATUS_VARIANT: Record<HolidayStatus, 'official' | 'expected' | 'warning' | 'muted'> = {
  official: 'official', expected: 'expected', variable: 'warning', unconfirmed: 'muted', out_of_range: 'muted', no_data: 'muted',
};
const TYPE_VARIANT: Record<HolidayType, 'holiday' | 'substitute' | 'temporary' | 'observance' | 'workday' | 'muted' | 'outline'> = {
  public: 'holiday', substitute: 'substitute', temporary: 'temporary', bridge: 'holiday', workday: 'workday', bank: 'outline', school: 'outline', optional: 'muted', observance: 'observance',
};

export function StatusBadge({ status }: { status: HolidayStatus }) {
  const t = useTranslations('status');
  return (
    <Badge variant={STATUS_VARIANT[status]} title={t(`${status}Desc`)}>
      {t(status)}
    </Badge>
  );
}

export function TypeBadge({ type }: { type: HolidayType }) {
  const t = useTranslations('type');
  return <Badge variant={TYPE_VARIANT[type]}>{t(type)}</Badge>;
}
