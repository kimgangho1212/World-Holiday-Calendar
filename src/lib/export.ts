import type { CellValue } from 'exceljs';
import { addDays, weekday, type ISODate } from '@/lib/calendar/gregorian';
import { holidayName } from '@/lib/format';
import type { Holiday, HolidayYearResult } from '@/lib/holidays/types';

const STATUS_LABEL: Record<string, { ko: string; en: string }> = {
  official: { ko: '공식 확정', en: 'Official' },
  expected: { ko: '규칙 기반 예상', en: 'Projected (rule-based)' },
  variable: { ko: '날짜 변동 가능', en: 'Date may vary' },
  unconfirmed: { ko: '미확정', en: 'Unconfirmed' },
  out_of_range: { ko: '계산 범위 초과', en: 'Out of range' },
  no_data: { ko: '데이터 없음', en: 'No data' },
};
const st = (s: string, locale: string) => (locale === 'ko' ? STATUS_LABEL[s]?.ko : STATUS_LABEL[s]?.en) ?? s;
const WD = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export const EXPORT_HEADERS = ['date', 'weekday', 'name', 'name_local', 'name_en', 'type', 'day_off', 'substitute', 'workday_override', 'national', 'subdivisions', 'status', 'source', 'source_url'];

export function exportRows(result: HolidayYearResult, locale: string): (string | number | boolean)[][] {
  return result.holidays.map((h) => [
    h.date!, WD[weekday(h.date!)], holidayName(h, locale), h.nameLocal, h.nameEn, h.type, h.isDayOff, h.isSubstitute, h.isWorkdayOverride, h.isNational,
    (h.subdivisions ?? []).join(' '), st(h.status, locale), h.source.providerName, h.source.url ?? '',
  ]);
}

function csvCell(v: unknown): string {
  let s = String(v ?? '');
  // CSV 수식 주입 방지
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
  return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

export function toCSV(headers: string[], rows: unknown[][], meta: string[] = []): string {
  const lines = [...meta.map((m) => `# ${m}`), headers.join(','), ...rows.map((r) => r.map(csvCell).join(','))];
  return '\uFEFF' + lines.join('\r\n') + '\r\n';
}

function icsEscape(s: string) {
  return s.replace(/\\/g, '\\\\').replace(/;/g, '\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n');
}
function fold(line: string): string {
  const bytes = new TextEncoder().encode(line);
  if (bytes.length <= 75) return line;
  const out: string[] = [];
  let cur = '';
  let len = 0;
  for (const ch of line) {
    const l = new TextEncoder().encode(ch).length;
    if (len + l > (out.length ? 74 : 75)) {
      out.push(cur);
      cur = '';
      len = 0;
    }
    cur += ch;
    len += l;
  }
  out.push(cur);
  return out.join('\r\n ');
}
const ymd = (d: ISODate) => d.replace(/-/g, '');

/**
 * ICS (RFC 5545) — 종일 일정(VALUE=DATE)으로 등록하므로 시간대 변환으로 날짜가 바뀌지 않는다.
 */
export function toICS(result: HolidayYearResult, locale: string, calName: string, now = new Date()): string {
  const stamp = now.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
  const lines = [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//World Holiday Calendar//WHC//EN', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH',
    `X-WR-CALNAME:${icsEscape(calName)}`, 'X-PUBLISHED-TTL:P1D',
  ];
  const list: Holiday[] = result.holidays.filter((h) => h.isDayOff || h.isWorkdayOverride);
  for (const h of list) {
    const status = st(h.status, locale);
    lines.push(
      'BEGIN:VEVENT',
      `UID:${ymd(h.date!)}-${encodeURIComponent(h.id).slice(0, 80)}@whc`,
      `DTSTAMP:${stamp}`,
      `DTSTART;VALUE=DATE:${ymd(h.date!)}`,
      `DTEND;VALUE=DATE:${ymd(addDays(h.date!, 1))}`,
      `SUMMARY:${icsEscape(`${holidayName(h, locale)}${h.status !== 'official' ? ` (${status})` : ''}`)}`,
      `DESCRIPTION:${icsEscape(`${h.nameLocal} / ${h.nameEn}\n${status}\n${h.source.providerName}${h.source.url ? ` ${h.source.url}` : ''}`)}`,
      `CATEGORIES:${h.type.toUpperCase()}`,
      'TRANSP:TRANSPARENT',
      'END:VEVENT',
    );
  }
  lines.push('END:VCALENDAR');
  return lines.map(fold).join('\r\n') + '\r\n';
}

export async function toXLSX(sheetName: string, headers: string[], rows: unknown[][], meta: string[] = []): Promise<Buffer> {
  const ExcelJS = (await import('exceljs')).default;
  const wb = new ExcelJS.Workbook();
  wb.creator = 'World Holiday Calendar';
  const ws = wb.addWorksheet(sheetName.slice(0, 31));
  for (const m of meta) ws.addRow([m]);
  if (meta.length) ws.addRow([]);
  const hr = ws.addRow(headers);
  hr.font = { bold: true };
  for (const r of rows) ws.addRow(r as CellValue[]);
  ws.columns.forEach((c) => (c.width = 18));
  return Buffer.from(await wb.xlsx.writeBuffer());
}
