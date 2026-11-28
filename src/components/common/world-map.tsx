import map from '@/data/continent-map.json';
import { Link } from '@/i18n/navigation';
import { cn } from '@/lib/utils/cn';

const FILL: Record<string, string> = {
  asia: '#2563EB', europe: '#7C3AED', 'north-america': '#DC2626', 'south-america': '#F59E0B', africa: '#16A34A', oceania: '#0891B2', antarctica: '#94A3B8',
};

/** 클릭 가능한 SVG 세계 지도 (대륙 단위). 각 대륙은 링크라서 키보드로도 이동 가능 */
export function WorldMap({ active, labels, ariaLabel }: { active?: string; labels: Record<string, string>; ariaLabel: string }) {
  const m = map as { width: number; height: number; paths: Record<string, string> };
  return (
    <svg viewBox={`0 0 ${m.width} ${m.height}`} className="h-auto w-full" role="group" aria-label={ariaLabel}>
      {Object.entries(m.paths).map(([cont, d]) => (
        <Link key={cont} href={`/continents/${cont}`} aria-label={labels[cont]} className="group outline-none">
          <path
            d={d}
            fill={FILL[cont]}
            className={cn('stroke-white transition-opacity dark:stroke-slate-900', active && active !== cont ? 'opacity-25 group-hover:opacity-60 group-focus:opacity-60' : 'opacity-85 group-hover:opacity-100 group-focus:opacity-100')}
            strokeWidth={0.4}
          >
            <title>{labels[cont]}</title>
          </path>
        </Link>
      ))}
    </svg>
  );
}
