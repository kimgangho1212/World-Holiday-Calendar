import type { HolidayType } from '@/lib/holidays/types';

export interface OfficialEntry {
  date: string;
  /** 규칙 파일의 rule id (명칭·설명 연결) */
  ruleId: string;
  type: HolidayType;
  /** 대체공휴일·조정휴무·근무일 여부 표시용 */
  note?: string;
}

export interface OfficialRange {
  ruleId: string;
  from: string;
  to: string;
}

export interface OfficialYear {
  countryCode: string;
  year: number;
  /** true: 해당 연도 휴무일 목록이 공식 자료로 완결됨(계산치를 대체) */
  complete: boolean;
  source: { id: string; name: string; url: string; publishedAt: string; type: 'government' | 'public-data' };
  entries?: OfficialEntry[];
  /** 공식 연휴 기간 (중국 放假调休 등) — 법정일은 public, 나머지는 bridge 로 분류 */
  ranges?: OfficialRange[];
  /** 공식 대체근무일 (주말이어도 근무) */
  workdays?: { date: string; ruleId: string }[];
}
