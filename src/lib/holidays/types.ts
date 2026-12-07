import type { ISODate } from '@/lib/calendar/gregorian';
import type { CalendarSystem } from '@/lib/calendar/support-ranges';

/**
 * 데이터 확정 상태
 * - official: 공식 확정 (정부 또는 공식 자료로 확인)
 * - expected: 규칙 기반 예상 (현행 규칙 유지 전제)
 * - variable: 날짜 변동 가능 (음력·종교력·관측 방식 등)
 * - unconfirmed: 미확정 (정부 발표 필요)
 * - out_of_range: 계산 범위 초과 (알고리즘 검증 범위 밖 → 날짜 미생성)
 * - no_data: 데이터 없음
 */
export type HolidayStatus = 'official' | 'expected' | 'variable' | 'unconfirmed' | 'out_of_range' | 'no_data';

/**
 * 휴일 종류
 * - public: 법정공휴일(전국/지역 휴무)
 * - substitute: 대체공휴일
 * - temporary: 임시공휴일·선거일 등 정부 지정 휴일
 * - bridge: 공식 연휴 조정으로 쉬는 날(중국 调休 휴무일 등)
 * - workday: 공식 대체근무일(주말이라도 근무)
 * - bank: 은행 휴일
 * - school: 학교 휴일
 * - optional: 선택적/일부 대상 휴일
 * - observance: 기념일(휴무 아님)
 */
export type HolidayType = 'public' | 'substitute' | 'temporary' | 'bridge' | 'workday' | 'bank' | 'school' | 'optional' | 'observance';

export type SourceType = 'government' | 'public-data' | 'api' | 'library' | 'rules' | 'manual';

export interface HolidaySource {
  id: string;
  providerName: string;
  sourceType: SourceType;
  url?: string;
  license?: string;
  retrievedAt?: string; // ISO datetime
}

export interface HolidayDetail {
  origin?: string;
  meaning?: string;
  scope?: string;
  law?: string;
}

export interface Holiday {
  id: string;
  countryCode: string;
  /** null = 전국. 값이 있으면 해당 행정구역 코드에만 적용 */
  subdivisions: string[] | null;
  date: ISODate | null;
  year: number;
  nameLocal: string;
  nameEn: string;
  /** 검증된 번역만. 없으면 표시 시 현지명/영문명으로 대체 */
  names?: Partial<Record<string, string>>;
  type: HolidayType;
  isNational: boolean;
  isSubstitute: boolean;
  isWorkdayOverride: boolean;
  /** 실제로 쉬는 날인지 (공휴일·대체·임시·조정휴무) */
  isDayOff: boolean;
  /** 연휴 중 실제 명절·기념일 당일 (예: 음력 1/1 설날, 10/1 국경절) */
  isMainDay?: boolean;
  status: HolidayStatus;
  calendar: CalendarSystem;
  ruleId?: string;
  source: HolidaySource;
  note?: string;
  detail?: HolidayDetail;
}

export interface HolidayYearResult {
  countryCode: string;
  year: number;
  subdivision: string | null;
  /** 날짜가 있는 항목 (날짜순) */
  holidays: Holiday[];
  /** 날짜를 산출할 수 없는 항목 (계산 범위 초과·미확정) */
  unresolved: Holiday[];
  sources: HolidaySource[];
  /** 해당 연도에 공식 확정 자료가 반영되었는지 */
  hasOfficialData: boolean;
  /** 공식 자료 없이 예상치만 있는지 → 안내문구/noindex 판단 */
  isProjection: boolean;
  coverage: 'full' | 'partial' | 'none';
  warnings: string[];
  generatedAt: string;
}

export interface ProviderContext {
  countryCode: string;
  year: number;
  subdivision?: string | null;
  now: Date;
}

export interface HolidayProvider {
  id: string;
  name: string;
  /** 1(최우선) ~ 5 — 사양의 데이터 적용 우선순위 */
  priority: 1 | 2 | 3 | 4 | 5;
  sourceType: SourceType;
  isEnabled(): boolean;
  supports(countryCode: string, year: number, now: Date): boolean;
  /** null = 이 공급자는 해당 국가·연도 자료를 제공하지 못함 (실패 포함) */
  getHolidays(ctx: ProviderContext): Promise<ProviderResult | null>;
}

export interface ProviderResult {
  holidays: Holiday[];
  unresolved?: Holiday[];
  /** true면 해당 연도 목록 전체가 완결된 자료(그 외 계산치를 대체) */
  complete?: boolean;
  source: HolidaySource;
  warnings?: string[];
}
