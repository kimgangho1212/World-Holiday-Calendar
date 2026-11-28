import { getCountry, primaryTimeZone } from '@/lib/countries';
import { todayInTimeZone } from '@/lib/calendar/gregorian';
import { isYearInRange } from '@/lib/calendar/year-range';
import { getHolidayYear } from '@/lib/holidays/service';
import { clientKey, rateLimit } from '@/lib/utils/rate-limit';

/** 공개 공휴일 JSON API (요청 제한 적용). 향후 기업용 API 의 기반 */
export async function GET(req: Request, ctx: RouteContext<'/api/holidays/[country]/[year]'>) {
  const rl = rateLimit(`api:${clientKey(req)}`);
  if (!rl.ok) return Response.json({ error: 'rate_limited' }, { status: 429 });
  const { country, year } = await ctx.params;
  const c = getCountry(country);
  const y = Number(year);
  if (!c) return Response.json({ error: 'unknown_country' }, { status: 404 });
  if (!isYearInRange(y)) return Response.json({ error: 'year_out_of_range' }, { status: 400 });
  const url = new URL(req.url);
  const region = url.searchParams.get('region')?.toUpperCase() ?? null;
  const lang = url.searchParams.get('lang') ?? 'en';
  const result = await getHolidayYear(c.code, y, region && c.subdivisions.some((s) => s.code === region) ? region : null);
  const headers = { 'Cache-Control': 'public, max-age=600, s-maxage=3600', 'X-RateLimit-Remaining': String(rl.remaining) };
  if (url.searchParams.get('upcoming')) {
    const today = todayInTimeZone(primaryTimeZone(c));
    let upcoming = result.holidays.filter((h) => h.isDayOff && h.date! >= today);
    if (upcoming.length < 5 && isYearInRange(y + 1)) upcoming = [...upcoming, ...(await getHolidayYear(c.code, y + 1)).holidays.filter((h) => h.isDayOff)];
    return Response.json({ countryCode: c.code, countryName: c.names[lang] ?? c.names.en, upcoming: upcoming.slice(0, 8) }, { headers });
  }
  return Response.json(result, { headers });
}
