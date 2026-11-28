import { getCountry, primaryTimeZone } from '@/lib/countries';
import { todayInTimeZone } from '@/lib/calendar/gregorian';
import { isYearInRange } from '@/lib/calendar/year-range';
import { getHolidayYear } from '@/lib/holidays/service';
import { compareCountries } from '@/lib/tools/compare';
import { toCSV } from '@/lib/export';
import { clientKey, rateLimit } from '@/lib/utils/rate-limit';

export async function GET(req: Request) {
  if (!rateLimit(`cmp:${clientKey(req)}`, 30).ok) return new Response('Too Many Requests', { status: 429 });
  const url = new URL(req.url);
  const y = Number(url.searchParams.get('y'));
  const m = Number(url.searchParams.get('m')) || undefined;
  const lang = url.searchParams.get('lang') ?? 'ko';
  const countries = (url.searchParams.get('c') ?? '').split(',').map((c) => getCountry(c)).filter((c) => !!c && c.holidayData !== 'none').slice(0, 5) as NonNullable<ReturnType<typeof getCountry>>[];
  if (countries.length < 2 || !isYearInRange(y)) return new Response('Bad request', { status: 400 });
  const inputs = await Promise.all(countries.map(async (c) => ({ code: c.code, weekend: c.weekend, result: await getHolidayYear(c.code, y) })));
  const cmp = compareCountries(inputs, y, todayInTimeZone(primaryTimeZone(countries[0])), m);
  const rows = countries.map((c, i) => {
    const s = cmp.stats[c.code];
    return [c.code, c.names[lang] ?? c.names.en, s.totalHolidayDays, s.weekdayHolidays, s.substituteDays, s.weekendHolidays, cmp.longest[c.code], ...s.monthly, inputs[i].result.hasOfficialData ? 'official' : 'projection'];
  });
  const headers = ['code', 'country', 'holidays', 'weekday_holidays', 'substitute', 'weekend_overlap', 'longest_break', ...Array.from({ length: 12 }, (_, i) => `m${i + 1}`), 'status'];
  const meta = [`World Holiday Calendar — comparison ${y}${m ? `-${m}` : ''}`, `common_holidays: ${cmp.commonHolidays.join(' ')}`, `all_working_days: ${cmp.allWorking.length}`];
  return new Response(toCSV(headers, rows, meta), { headers: { 'Content-Type': 'text/csv; charset=utf-8', 'Content-Disposition': `attachment; filename="whc-compare-${y}.csv"` } });
}
