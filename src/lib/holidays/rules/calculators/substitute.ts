import { addDays, weekday, type ISODate, type Weekday } from '@/lib/calendar/gregorian';
import type { SubstitutePolicy } from '../types';

/**
 * 9. 대체공휴일 계산 모듈 (대한민국 「관공서의 공휴일에 관한 규정」 제3조 방식)
 * - 'sunday-or-holiday': 설날·추석 연휴가 일요일 또는 다른 공휴일과 겹치면 연휴 다음의 첫 번째 비공휴일
 * - 'weekend-or-holiday': 토요일·일요일 또는 다른 공휴일과 겹치면 그 다음의 첫 번째 비공휴일
 * 겹친 날 하나당 대체공휴일 하루를 부여하며, 먼저 부여된 대체공휴일도 '공휴일'로 취급한다.
 */
export interface SubstituteInput {
  groupId: string; // 같은 연휴 묶음 (예: 설날 3일)
  dates: ISODate[];
  policy: SubstitutePolicy | null;
}

export interface SubstituteOutput {
  groupId: string;
  date: ISODate;
  reason: ISODate; // 겹친 날짜
}

export function computeSubstitutes(groups: SubstituteInput[], weekend: Weekday[] = [0, 6]): SubstituteOutput[] {
  const holidayDates = new Map<ISODate, string[]>();
  for (const g of groups) for (const d of g.dates) holidayDates.set(d, [...(holidayDates.get(d) ?? []), g.groupId]);
  const taken = new Set<ISODate>(holidayDates.keys());
  const isWeekend = (d: ISODate) => weekend.includes(weekday(d));
  const out: SubstituteOutput[] = [];
  const counted = new Set<string>(); // 동일 날짜 중복 겹침은 한 번만 처리

  const sorted = [...groups].sort((a, b) => (a.dates[0] < b.dates[0] ? -1 : 1));
  for (const g of sorted) {
    if (!g.policy) continue;
    let lost = 0;
    let reason: ISODate | null = null;
    for (const d of g.dates) {
      const wd = weekday(d);
      const overlapsWeekend = g.policy === 'sunday-or-holiday' ? wd === 0 : wd === 0 || wd === 6;
      const others = (holidayDates.get(d) ?? []).filter((id) => id !== g.groupId);
      const overlapKey = `${d}`;
      if (overlapsWeekend) {
        lost++; reason ??= d;
      } else if (others.length > 0 && !counted.has(overlapKey)) {
        // 두 공휴일이 같은 날이면 그 날 하루를 잃은 것 → 대체 1일
        counted.add(overlapKey);
        lost++; reason ??= d;
      }
    }
    let cursor = g.dates[g.dates.length - 1];
    for (let i = 0; i < lost; i++) {
      do { cursor = addDays(cursor, 1); } while (taken.has(cursor) || isWeekend(cursor));
      taken.add(cursor);
      out.push({ groupId: g.groupId, date: cursor, reason: reason! });
    }
  }
  return out.sort((a, b) => (a.date < b.date ? -1 : 1));
}
