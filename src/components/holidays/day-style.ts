import { weekday, type ISODate, type Weekday } from '@/lib/calendar/gregorian';
import type { Holiday } from '@/lib/holidays/types';

/** 달력 칸 색상 규칙 */
export function dayCellClass(date: ISODate, list: Holiday[], weekend: Weekday[]): { cell: string; text: string; dashed: boolean; marker?: string; main?: boolean } {
  const wd = weekday(date);
  const dayOff = list.filter((h) => h.isDayOff);
  const work = list.find((h) => h.isWorkdayOverride);
  const dashed = [...dayOff, ...(work ? [work] : [])].some((h) => h.status !== 'official');
  if (work) return { cell: 'bg-workday-bg', text: 'text-workday font-semibold', dashed, marker: '班' };
  if (dayOff.length) {
    const types = new Set(dayOff.map((h) => h.type));
    if (dayOff.some((h) => h.isMainDay)) return { cell: 'bg-holiday text-white shadow-sm', text: 'text-white font-bold', dashed, main: true };
    if (types.has('public')) return { cell: 'bg-holiday-bg', text: 'text-holiday font-semibold', dashed };
    if (types.has('substitute')) return { cell: 'bg-substitute-bg', text: 'text-substitute font-semibold', dashed };
    if (types.has('temporary')) return { cell: 'bg-temporary-bg', text: 'text-temporary font-semibold', dashed };
    return { cell: 'bg-holiday-bg/60', text: 'text-holiday', dashed }; // bridge
  }
  const observance = list.some((h) => !h.isDayOff);
  const isWeekend = weekend.includes(wd);
  const text = isWeekend ? (wd === 6 ? 'text-saturday' : 'text-sunday') : observance ? 'text-observance' : '';
  return { cell: observance ? 'underline decoration-observance decoration-2 underline-offset-2' : '', text, dashed: false };
}
