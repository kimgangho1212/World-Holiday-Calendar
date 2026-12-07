import { describe, expect, it, vi } from 'vitest';
vi.mock('server-only', () => ({}));
import { getHolidayYear } from '@/lib/holidays/service';

const pick = (list: { date: string | null; nameLocal: string; names?: Partial<Record<string, string>>; isMainDay?: boolean; type: string }[], from: string, to: string) =>
  list.filter((h) => h.date! >= from && h.date! <= to && h.type !== 'workday').map((h) => `${h.date} ${h.names?.ko ?? h.nameLocal}${h.isMainDay ? ' *' : ''}`);

describe('명절 당일과 연휴 구분', () => {
  it('한국 2027 설날·추석 당일 표시', async () => {
    const r = await getHolidayYear('KR', 2027);
    expect(pick(r.holidays, '2027-02-06', '2027-02-09')).toEqual([
      '2027-02-06 설날 연휴', '2027-02-07 설날 *', '2027-02-08 설날 연휴', '2027-02-09 대체공휴일(설날)',
    ]);
    expect(pick(r.holidays, '2027-09-14', '2027-09-16')).toEqual(['2027-09-14 추석 연휴', '2027-09-15 추석 *', '2027-09-16 추석 연휴']);
  });
  it('한국 2030(규칙 계산)도 당일 표시', async () => {
    const r = await getHolidayYear('KR', 2030);
    expect(r.holidays.filter((h) => h.isMainDay).map((h) => h.ruleId)).toEqual(['kr-seollal', 'kr-chuseok']);
  });
  it('중국 2026 춘절·중추절·국경절 당일 표시', async () => {
    const r = await getHolidayYear('CN', 2026);
    const main = r.holidays.filter((h) => h.isMainDay).map((h) => `${h.date} ${h.nameLocal}`);
    expect(main).toEqual(expect.arrayContaining(['2026-02-17 春节', '2026-09-25 中秋节', '2026-10-01 国庆节']));
    expect(r.holidays.find((h) => h.date === '2026-02-16')?.nameLocal).toBe('除夕');
    expect(r.holidays.find((h) => h.date === '2026-10-02')?.nameLocal).toBe('国庆节假期');
    expect(r.holidays.some((h) => h.isWorkdayOverride && h.date === '2026-02-14')).toBe(true);
  });
});
