/**
 * 달력 알고리즘별 검증(지원) 범위 — 그레고리력 연도 기준
 * 범위를 벗어나면 날짜를 생성하지 않고 '계산 범위 초과(out_of_range)'로 표시한다.
 * 근거는 docs/DATA_SOURCES.md 참조.
 */
export type CalendarSystem =
  | 'gregorian'
  | 'korean-lunar'
  | 'chinese-lunar'
  | 'solar-term'
  | 'easter'
  | 'orthodox-easter'
  | 'islamic'
  | 'hebrew'
  | 'other-religious';

export interface SupportRange {
  start: number;
  end: number;
  library: string;
  note: string;
}

export const CALENDAR_SUPPORT: Record<CalendarSystem, SupportRange> = {
  gregorian: { start: 1, end: 9999, library: '자체 구현 (src/lib/calendar/gregorian.ts)', note: '정수 연산 기반, 윤년 규칙 적용' },
  easter: { start: 1583, end: 9999, library: '자체 구현 (Meeus/Jones/Butcher 알고리즘)', note: '그레고리력 부활절 계산식은 1583년 이후 모든 연도에 대해 정확' },
  'orthodox-easter': { start: 1583, end: 4099, library: '자체 구현 (Meeus 율리우스력 부활절 + 율리우스→그레고리 보정)', note: '율리우스·그레고리 차이 보정식 검증 범위 1583~4099' },
  'korean-lunar': { start: 1000, end: 2050, library: 'korean-lunar-calendar (한국천문연구원 KASI 기준 데이터)', note: '라이브러리 데이터 범위: 양력 1000-02-13 ~ 2050-12-31' },
  'chinese-lunar': { start: 1900, end: 2100, library: 'date-chinese (천문 계산)', note: '천문 계산 자체는 범위 제한이 없으나, 공개 대조표로 검증 가능한 1900~2100년만 지원으로 설정' },
  'solar-term': { start: 1900, end: 2100, library: 'date-chinese (천문 계산)', note: '청명 등 24절기. 중국 음력과 동일한 검증 범위 적용' },
  islamic: { start: 1937, end: 2076, library: 'ICU Intl islamic-umalqura / date-holidays 히즈라력 표(1969~2077)', note: '움 알쿠라 공식 표 범위 내만 계산. 실제 날짜는 국가별 초승달 관측에 따라 달라질 수 있음' },
  hebrew: { start: 1583, end: 9999, library: 'ICU Intl hebrew 달력 (산술 규칙)', note: '히브리력은 고정 산술 규칙이므로 장기 계산 가능' },
  'other-religious': { start: 1969, end: 2100, library: 'date-holidays (힌두·불교·티베트력 등)', note: '라이브러리 제공 범위 내에서만 사용' },
};

export function isCalendarSupported(system: CalendarSystem, year: number): boolean {
  const r = CALENDAR_SUPPORT[system];
  return year >= r.start && year <= r.end;
}
