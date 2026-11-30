import map from '@/data/continent-map.json';
import points from '@/data/country-points.json';

/**
 * 히어로 장식용 세계 지도. 모든 나라를 작은 점으로 찍고,
 * 오늘 공휴일인 나라는 빛나는 점(맥박 애니메이션)으로 표시한다.
 * 장식 요소라 스크린리더에는 숨기고, 같은 정보는 아래 '오늘 공휴일' 목록이 제공한다.
 */
export function HolidayGlobe({ active }: { active: string[] }) {
  const m = map as { width: number; height: number; paths: Record<string, string> };
  const pts = Object.fromEntries(Object.entries(points as unknown as Record<string, [number, number]>).filter(([c]) => c !== 'AQ'));
  const on = new Set(active);
  return (
    <svg viewBox={`0 0 ${m.width} ${Math.round(m.height * 0.86)}`} className="h-auto w-full" aria-hidden="true" focusable="false">
      <defs>
        <radialGradient id="glow" r="0.5">
          <stop offset="0" stopColor="#5eead4" stopOpacity="0.9" />
          <stop offset="1" stopColor="#5eead4" stopOpacity="0" />
        </radialGradient>
      </defs>
      <g fill="#ffffff" fillOpacity="0.09" stroke="#ffffff" strokeOpacity="0.16" strokeWidth="0.5">
        {Object.entries(m.paths).filter(([k]) => k !== 'antarctica').map(([k, d]) => <path key={k} d={d} />)}
      </g>
      <g fill="#ffffff" fillOpacity="0.35">
        {Object.entries(pts).filter(([c]) => !on.has(c)).map(([c, [x, y]]) => <circle key={c} cx={x} cy={y} r="1.6" />)}
      </g>
      {Object.entries(pts).filter(([c]) => on.has(c)).map(([c, [x, y]]) => (
        <g key={c}>
          <circle cx={x} cy={y} r="14" fill="url(#glow)" opacity="0.55" />
          <circle cx={x} cy={y} r="6" fill="none" stroke="#5eead4" strokeWidth="1.5" className="pulse-dot" />
          <circle cx={x} cy={y} r="3.6" fill="#5eead4" stroke="#042f2e" strokeWidth="1" />
        </g>
      ))}
    </svg>
  );
}
