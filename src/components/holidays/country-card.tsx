import { Link } from '@/i18n/navigation';
import { Flag } from '@/components/common/flag';
import { Badge } from '@/components/ui/badge';

export function CountryCard({ code, name, nameEn, continentLabel, year, holidayCount, todayHoliday, coverageLabel, supported, todayLabel, countLabel }: {
  code: string; name: string; nameEn: string; continentLabel: string; year: number; holidayCount: number | null; todayHoliday: string | null; coverageLabel: string; supported: boolean; todayLabel: string; countLabel: string | null;
}) {
  return (
    <Link href={`/holidays/${code.toLowerCase()}/${year}`} className="flex items-start gap-3 rounded-xl border border-border bg-card p-3 hover:border-primary">
      <Flag code={code} className="mt-0.5 text-2xl" />
      <span className="min-w-0 flex-1">
        <span className="block truncate font-semibold">{name}</span>
        <span className="block truncate text-xs text-muted-foreground">{nameEn} · {continentLabel}</span>
        <span className="mt-1 flex flex-wrap gap-1">
          {countLabel && <Badge variant="holiday">{countLabel}</Badge>}
          {todayHoliday && <Badge variant="temporary" title={todayHoliday}>{todayLabel}</Badge>}
          <Badge variant={supported ? 'outline' : 'muted'}>{coverageLabel}</Badge>
        </span>
      </span>
      <span className="font-mono text-xs text-muted-foreground">{code}</span>
      <span className="sr-only">{holidayCount}</span>
    </Link>
  );
}
