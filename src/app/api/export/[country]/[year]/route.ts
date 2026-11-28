import { getCountry } from '@/lib/countries';
import { isYearInRange } from '@/lib/calendar/year-range';
import { getHolidayYear } from '@/lib/holidays/service';
import { EXPORT_HEADERS, exportRows, toCSV, toICS, toXLSX } from '@/lib/export';
import { clientKey, rateLimit } from '@/lib/utils/rate-limit';
import { isAppLocale } from '@/i18n/locales';

export async function GET(req: Request, ctx: RouteContext<'/api/export/[country]/[year]'>) {
  if (!rateLimit(`export:${clientKey(req)}`, 60).ok) return new Response('Too Many Requests', { status: 429 });
  const { country, year } = await ctx.params;
  const c = getCountry(country);
  const y = Number(year);
  if (!c || !isYearInRange(y)) return new Response('Not found', { status: 404 });
  const url = new URL(req.url);
  const format = url.searchParams.get('format') ?? 'csv';
  const lang = url.searchParams.get('lang') ?? 'ko';
  const locale = isAppLocale(lang) ? lang : 'ko';
  const regionParam = url.searchParams.get('region')?.toUpperCase() ?? null;
  const region = regionParam && c.subdivisions.some((s) => s.code === regionParam) ? regionParam : null;
  const result = await getHolidayYear(c.code, y, region);
  const name = `${c.names[locale] ?? c.names.en} ${y}${region ? ` (${region})` : ''}`;
  const base = `whc-${c.code.toLowerCase()}-${y}${region ? `-${region.toLowerCase()}` : ''}`;
  const meta = [
    `World Holiday Calendar — ${name}`,
    result.hasOfficialData ? 'Official data included' : 'PROJECTION: calculated from current rules; may change',
    `Sources: ${result.sources.map((s) => `${s.providerName}${s.url ? ` <${s.url}>` : ''}`).join(' | ')}`,
    `Generated: ${result.generatedAt}`,
  ];
  const cache = { 'Cache-Control': 'public, max-age=3600, s-maxage=21600' };
  if (format === 'ics') {
    return new Response(toICS(result, locale, `${name} — WHC`), { headers: { ...cache, 'Content-Type': 'text/calendar; charset=utf-8', 'Content-Disposition': `inline; filename="${base}.ics"` } });
  }
  if (format === 'xlsx') {
    const buf = await toXLSX(`${c.code} ${y}`, EXPORT_HEADERS, exportRows(result, locale), meta);
    return new Response(new Uint8Array(buf), { headers: { ...cache, 'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', 'Content-Disposition': `attachment; filename="${base}.xlsx"` } });
  }
  if (format === 'json') return Response.json(result, { headers: cache });
  return new Response(toCSV(EXPORT_HEADERS, exportRows(result, locale), meta), { headers: { ...cache, 'Content-Type': 'text/csv; charset=utf-8', 'Content-Disposition': `attachment; filename="${base}.csv"` } });
}
