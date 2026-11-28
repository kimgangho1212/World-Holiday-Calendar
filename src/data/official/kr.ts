import type { OfficialYear } from './types';

/**
 * 대한민국 공식 확정 공휴일
 * - 2027: 우주항공청 「2027년 월력요항」(2026-06-29 발표, 관보 게재) — 공휴일 72일(일요일 포함), 일요일 외 공휴일 24일
 * - 2026: 「관공서의 공휴일에 관한 규정」 및 2026-04-28 국무회의 의결 개정(노동절·제헌절), 제9회 전국동시지방선거(2026-06-03)
 * 임시공휴일이 새로 지정되면 이 파일 또는 관리자 페이지(Supabase holidays 테이블)에 추가한다.
 */
const sub = (date: string, ruleId: string) => ({ date, ruleId, type: 'substitute' as const });
const pub = (date: string, ruleId: string) => ({ date, ruleId, type: 'public' as const });

export const KR_OFFICIAL: OfficialYear[] = [
  {
    countryCode: 'KR',
    year: 2026,
    complete: true,
    source: {
      id: 'kr-official-2026',
      name: '관공서의 공휴일에 관한 규정(2026-04-28 개정 의결 반영) · 제9회 전국동시지방선거',
      url: 'https://mobile.newsis.com/view/NISX20260428_0003608893',
      publishedAt: '2026-04-28',
      type: 'government',
    },
    entries: [
      pub('2026-01-01', 'kr-new-year'),
      pub('2026-02-16', 'kr-seollal'), pub('2026-02-17', 'kr-seollal'), pub('2026-02-18', 'kr-seollal'),
      pub('2026-03-01', 'kr-samiljeol'), sub('2026-03-02', 'kr-samiljeol'),
      pub('2026-05-01', 'kr-labor-day'),
      pub('2026-05-05', 'kr-childrens-day'),
      pub('2026-05-24', 'kr-buddhas-birthday'), sub('2026-05-25', 'kr-buddhas-birthday'),
      { date: '2026-06-03', ruleId: 'kr-local-election', type: 'temporary' },
      pub('2026-06-06', 'kr-memorial-day'),
      pub('2026-07-17', 'kr-constitution-day'),
      pub('2026-08-15', 'kr-liberation-day'), sub('2026-08-17', 'kr-liberation-day'),
      pub('2026-09-24', 'kr-chuseok'), pub('2026-09-25', 'kr-chuseok'), pub('2026-09-26', 'kr-chuseok'),
      pub('2026-10-03', 'kr-national-foundation-day'), sub('2026-10-05', 'kr-national-foundation-day'),
      pub('2026-10-09', 'kr-hangeul-day'),
      pub('2026-12-25', 'kr-christmas'),
    ],
  },
  {
    countryCode: 'KR',
    year: 2027,
    complete: true,
    source: {
      id: 'kr-official-2027',
      name: '우주항공청 「2027년 월력요항」 (2026-06-29 발표)',
      url: 'https://www.korea.kr/briefing/pressReleaseView.do?newsId=156768474',
      publishedAt: '2026-06-29',
      type: 'government',
    },
    entries: [
      pub('2027-01-01', 'kr-new-year'),
      pub('2027-02-06', 'kr-seollal'), pub('2027-02-07', 'kr-seollal'), pub('2027-02-08', 'kr-seollal'), sub('2027-02-09', 'kr-seollal'),
      pub('2027-03-01', 'kr-samiljeol'),
      pub('2027-05-01', 'kr-labor-day'), sub('2027-05-03', 'kr-labor-day'),
      pub('2027-05-05', 'kr-childrens-day'),
      pub('2027-05-13', 'kr-buddhas-birthday'),
      pub('2027-06-06', 'kr-memorial-day'),
      pub('2027-07-17', 'kr-constitution-day'), sub('2027-07-19', 'kr-constitution-day'),
      pub('2027-08-15', 'kr-liberation-day'), sub('2027-08-16', 'kr-liberation-day'),
      pub('2027-09-14', 'kr-chuseok'), pub('2027-09-15', 'kr-chuseok'), pub('2027-09-16', 'kr-chuseok'),
      pub('2027-10-03', 'kr-national-foundation-day'), sub('2027-10-04', 'kr-national-foundation-day'),
      pub('2027-10-09', 'kr-hangeul-day'), sub('2027-10-11', 'kr-hangeul-day'),
      pub('2027-12-25', 'kr-christmas'), sub('2027-12-27', 'kr-christmas'),
    ],
  },
];
