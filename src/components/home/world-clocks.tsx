'use client';
import { useSyncExternalStore } from 'react';
import { useLocale } from 'next-intl';

export interface ClockCity { code: string; name: string; timeZone: string }

// 30초마다 갱신되는 현재 시각 스토어 (분 단위 표시라 30초면 충분)
let snapshot = 0;
function subscribe(cb: () => void) {
  snapshot = Math.floor(Date.now() / 30_000);
  const id = setInterval(() => { snapshot = Math.floor(Date.now() / 30_000); cb(); }, 30_000);
  return () => clearInterval(id);
}
const getSnapshot = () => snapshot || Math.floor(Date.now() / 30_000);
const getServerSnapshot = () => 0;

/** 세계 주요 도시 현재 시각 (마운트 후에만 시각을 그려 하이드레이션 불일치를 피함) */
export function WorldClocks({ cities }: { cities: ClockCity[] }) {
  const locale = useLocale();
  const tick = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const now = tick ? new Date() : null;
  return (
    <ul className="grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-white/10 bg-white/10 sm:grid-cols-3 lg:grid-cols-6">
      {cities.map((c) => {
        const time = now ? new Intl.DateTimeFormat(locale, { hour: '2-digit', minute: '2-digit', hourCycle: 'h23', timeZone: c.timeZone }).format(now) : '--:--';
        const day = now ? new Intl.DateTimeFormat(locale, { month: 'short', day: 'numeric', weekday: 'short', timeZone: c.timeZone }).format(now) : ' ';
        return (
          <li key={c.code} className="flex items-center gap-3 bg-ink/60 px-4 py-3 backdrop-blur">
            <span className={`fi fi-${c.code.toLowerCase()} shrink-0 rounded-[3px] text-xl`} aria-hidden />
            <span className="min-w-0">
              <span className="block truncate text-xs text-white/70">{c.name}</span>
              <time className="block text-lg font-semibold leading-tight tabular-nums text-white">{time}</time>
              <span className="block truncate text-[11px] text-white/60">{day}</span>
            </span>
          </li>
        );
      })}
    </ul>
  );
}
