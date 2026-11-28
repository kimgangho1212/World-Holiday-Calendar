import { getTranslations } from 'next-intl/server';
import { Badge } from '@/components/ui/badge';
import type { HolidayStatus } from '@/lib/holidays/types';

export async function StatusBadgeServer({ status }: { status: HolidayStatus }) {
  const t = await getTranslations('status');
  const v = status === 'official' ? 'official' : status === 'expected' ? 'expected' : status === 'variable' ? 'warning' : 'muted';
  return <Badge variant={v} title={t(`${status}Desc`)}>{t(status)}</Badge>;
}
