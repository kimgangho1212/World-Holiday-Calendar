import type { CountryRuleSet } from '@/lib/holidays/rules/types';

/**
 * 대한민국 공휴일 계산 규칙 (rule_version 2026.11)
 * 근거: 「관공서의 공휴일에 관한 규정」(대통령령) 및 2026-04-28 국무회의 의결 개정(노동절·제헌절 공휴일 지정)
 * 검증: 우주항공청 「2027년 월력요항」(2026-06-29 발표) 공휴일 목록과 tests/unit/kr-rules.test.ts 에서 대조
 *
 * ※ 국경일(「국경일에 관한 법률」)과 공휴일은 다르다. 국경일이어도 공휴일이 아닐 수 있다.
 * ※ 2026년 이전 제헌절은 국경일이지만 공휴일이 아니었다(2008~2025).
 */
const LAW = 'kr-regulation';

export const KR_RULES: CountryRuleSet = {
  countryCode: 'KR',
  version: '2026.11',
  sources: {
    [LAW]: {
      name: '관공서의 공휴일에 관한 규정 (국가법령정보센터)',
      url: 'https://www.law.go.kr/법령/관공서의공휴일에관한규정',
      type: 'government',
    },
    'kr-2026-amendment': {
      name: '「관공서의 공휴일에 관한 규정」 개정령안 국무회의 의결(2026-04-28) — 노동절·제헌절 공휴일 지정 (뉴시스 보도)',
      url: 'https://mobile.newsis.com/view/NISX20260428_0003608893',
      type: 'government',
    },
    'kr-election-law': {
      name: '공직선거법 제34조 (선거일)',
      url: 'https://www.law.go.kr/법령/공직선거법',
      type: 'government',
    },
  },
  substituteName: (base) => ({ local: `대체공휴일(${base.local})`, en: `Substitute Holiday (${base.en})`, ko: `대체공휴일(${base.local})` }),
  periodName: (base) => ({ local: `${base.local} 연휴`, en: `${base.en.replace(/ \(.*\)$/, '')} holiday`, ko: `${base.ko ?? base.local} 연휴` }),
  rules: [
    {
      id: 'kr-new-year', countryCode: 'KR', names: { local: '신정', en: "New Year's Day", ko: '신정' },
      type: 'public', dayOff: true, calc: { type: 'fixed', month: 1, day: 1 }, ruleVersion: '2026.11', sourceId: LAW,
      detail: { origin: '양력 새해 첫날', meaning: '새해의 시작을 기념', scope: '관공서 휴무, 대체공휴일 미적용', law: '관공서의 공휴일에 관한 규정 제2조제2호' },
    },
    {
      id: 'kr-seollal', countryCode: 'KR', names: { local: '설날', en: 'Seollal (Korean New Year)', ko: '설날' },
      type: 'public', dayOff: true, calc: { type: 'lunar', calendar: 'korean', month: 1, day: 1, offsets: [-1, 0, 1] },
      substitute: { policy: 'sunday-or-holiday', since: 2014 }, ruleVersion: '2026.11', sourceId: LAW,
      detail: { origin: '음력 1월 1일, 전날과 다음날을 포함한 3일 연휴', meaning: '음력 새해를 맞아 차례를 지내고 세배를 하는 명절', scope: '연휴가 일요일·다른 공휴일과 겹치면 대체공휴일', law: '관공서의 공휴일에 관한 규정 제2조제4호, 제3조' },
    },
    {
      id: 'kr-samiljeol', countryCode: 'KR', names: { local: '3·1절', en: 'Independence Movement Day', ko: '3·1절' },
      type: 'public', dayOff: true, calc: { type: 'fixed', month: 3, day: 1 },
      substitute: { policy: 'weekend-or-holiday', since: 2021 }, ruleVersion: '2026.11', sourceId: LAW,
      detail: { origin: '1919년 3·1 독립운동', meaning: '3·1 운동 정신을 기리는 국경일', scope: '국경일·공휴일, 대체공휴일 적용', law: '국경일에 관한 법률, 관공서의 공휴일에 관한 규정 제2조제1호' },
    },
    {
      id: 'kr-labor-day', countryCode: 'KR', names: { local: '노동절', en: 'Labor Day', ko: '노동절' },
      type: 'public', dayOff: true, calc: { type: 'fixed', month: 5, day: 1 }, effectiveFrom: 2026,
      substitute: { policy: 'weekend-or-holiday', since: 2026 }, ruleVersion: '2026.11', sourceId: 'kr-2026-amendment',
      detail: { origin: '1963년 근로자의 날 제정, 2025년 노동절로 명칭 변경', meaning: '노동의 가치를 기리는 날', scope: '2026년부터 관공서 공휴일, 대체공휴일 적용(근로기준법상 휴일 대체는 불가 — 고용노동부 안내)', law: '관공서의 공휴일에 관한 규정(2026 개정)' },
    },
    {
      id: 'kr-childrens-day', countryCode: 'KR', names: { local: '어린이날', en: "Children's Day", ko: '어린이날' },
      type: 'public', dayOff: true, calc: { type: 'fixed', month: 5, day: 5 },
      substitute: { policy: 'weekend-or-holiday', since: 2014 }, ruleVersion: '2026.11', sourceId: LAW,
      detail: { origin: '1923년 방정환 등 색동회 어린이날 제정', meaning: '어린이의 인격을 존중하고 행복을 도모', scope: '토·일요일 또는 다른 공휴일과 겹치면 대체공휴일', law: '관공서의 공휴일에 관한 규정 제2조제5호의2, 제3조' },
    },
    {
      id: 'kr-buddhas-birthday', countryCode: 'KR', names: { local: '부처님오신날', en: "Buddha's Birthday", ko: '부처님오신날' },
      type: 'public', dayOff: true, calc: { type: 'lunar', calendar: 'korean', month: 4, day: 8 },
      substitute: { policy: 'weekend-or-holiday', since: 2023 }, ruleVersion: '2026.11', sourceId: LAW,
      detail: { origin: '음력 4월 8일, 석가모니 탄신일', meaning: '불교 기념일', scope: '2023년 5월부터 대체공휴일 적용', law: '관공서의 공휴일에 관한 규정 제2조제5호, 제3조' },
    },
    {
      id: 'kr-memorial-day', countryCode: 'KR', names: { local: '현충일', en: 'Memorial Day', ko: '현충일' },
      type: 'public', dayOff: true, calc: { type: 'fixed', month: 6, day: 6 }, ruleVersion: '2026.11', sourceId: LAW,
      detail: { origin: '1956년 제정', meaning: '나라를 위해 희생한 분들을 추모', scope: '공휴일, 대체공휴일 미적용', law: '관공서의 공휴일에 관한 규정 제2조제7호' },
    },
    {
      id: 'kr-constitution-day', countryCode: 'KR', names: { local: '제헌절', en: 'Constitution Day', ko: '제헌절' },
      type: 'public', dayOff: true, calc: { type: 'fixed', month: 7, day: 17 }, effectiveFrom: 2026,
      substitute: { policy: 'weekend-or-holiday', since: 2026 }, ruleVersion: '2026.11', sourceId: 'kr-2026-amendment',
      detail: { origin: '1948년 7월 17일 헌법 공포', meaning: '헌법 제정을 기념하는 국경일', scope: '2008~2025년에는 국경일이지만 공휴일 아님. 2026년부터 다시 공휴일, 대체공휴일 적용', law: '관공서의 공휴일에 관한 규정(2026 개정)' },
    },
    {
      id: 'kr-liberation-day', countryCode: 'KR', names: { local: '광복절', en: 'Liberation Day', ko: '광복절' },
      type: 'public', dayOff: true, calc: { type: 'fixed', month: 8, day: 15 },
      substitute: { policy: 'weekend-or-holiday', since: 2021 }, ruleVersion: '2026.11', sourceId: LAW,
      detail: { origin: '1945년 8월 15일 광복, 1948년 정부 수립', meaning: '광복을 기념하는 국경일', scope: '대체공휴일 적용(2021년~)', law: '관공서의 공휴일에 관한 규정 제2조제1호, 제3조' },
    },
    {
      id: 'kr-chuseok', countryCode: 'KR', names: { local: '추석', en: 'Chuseok', ko: '추석' },
      type: 'public', dayOff: true, calc: { type: 'lunar', calendar: 'korean', month: 8, day: 15, offsets: [-1, 0, 1] },
      substitute: { policy: 'sunday-or-holiday', since: 2014 }, ruleVersion: '2026.11', sourceId: LAW,
      detail: { origin: '음력 8월 15일, 전날과 다음날을 포함한 3일 연휴', meaning: '한 해 수확에 감사하는 명절', scope: '연휴가 일요일·다른 공휴일과 겹치면 대체공휴일', law: '관공서의 공휴일에 관한 규정 제2조제6호, 제3조' },
    },
    {
      id: 'kr-national-foundation-day', countryCode: 'KR', names: { local: '개천절', en: 'National Foundation Day', ko: '개천절' },
      type: 'public', dayOff: true, calc: { type: 'fixed', month: 10, day: 3 },
      substitute: { policy: 'weekend-or-holiday', since: 2021 }, ruleVersion: '2026.11', sourceId: LAW,
      detail: { origin: '단군의 고조선 건국', meaning: '건국을 기념하는 국경일', scope: '대체공휴일 적용(2021년~)', law: '관공서의 공휴일에 관한 규정 제2조제1호, 제3조' },
    },
    {
      id: 'kr-hangeul-day', countryCode: 'KR', names: { local: '한글날', en: 'Hangeul Day', ko: '한글날' },
      type: 'public', dayOff: true, calc: { type: 'fixed', month: 10, day: 9 },
      substitute: { policy: 'weekend-or-holiday', since: 2021 }, ruleVersion: '2026.11', sourceId: LAW,
      detail: { origin: '1446년 훈민정음 반포', meaning: '한글 창제를 기념하는 국경일', scope: '2013년 공휴일 재지정, 대체공휴일 적용(2021년~)', law: '관공서의 공휴일에 관한 규정 제2조제1호, 제3조' },
    },
    {
      id: 'kr-christmas', countryCode: 'KR', names: { local: '기독탄신일', en: 'Christmas Day', ko: '기독탄신일' },
      type: 'public', dayOff: true, calc: { type: 'fixed', month: 12, day: 25 },
      substitute: { policy: 'weekend-or-holiday', since: 2023 }, ruleVersion: '2026.11', sourceId: LAW,
      detail: { origin: '예수 그리스도 탄생 기념', meaning: '기독교 기념일', scope: '2023년 5월부터 대체공휴일 적용', law: '관공서의 공휴일에 관한 규정 제2조제8호, 제3조' },
    },
    {
      id: 'kr-local-election', countryCode: 'KR', names: { local: '전국동시지방선거일', en: 'Local Elections Day', ko: '전국동시지방선거일' },
      type: 'temporary', dayOff: true, calc: { type: 'kr-election', kind: 'local' }, maxYearsAhead: 12,
      ruleVersion: '2026.11', sourceId: 'kr-election-law',
      detail: { origin: '공직선거법 제34조에 따른 임기만료 선거일', meaning: '투표권 행사를 위한 공휴일', scope: '관공서 공휴일. 법 개정 시 변경 가능', law: '관공서의 공휴일에 관한 규정 제2조제9호' },
      note: '공직선거법상 산식으로 계산한 날짜입니다. 법률 개정 시 달라질 수 있습니다.',
    },
    {
      id: 'kr-national-assembly-election', countryCode: 'KR', names: { local: '국회의원선거일', en: 'National Assembly Election Day', ko: '국회의원선거일' },
      type: 'temporary', dayOff: true, calc: { type: 'kr-election', kind: 'national-assembly' }, maxYearsAhead: 12,
      ruleVersion: '2026.11', sourceId: 'kr-election-law',
      detail: { origin: '공직선거법 제34조에 따른 임기만료 선거일', meaning: '투표권 행사를 위한 공휴일', scope: '관공서 공휴일. 법 개정 시 변경 가능', law: '관공서의 공휴일에 관한 규정 제2조제9호' },
      note: '공직선거법상 산식으로 계산한 날짜입니다. 법률 개정 시 달라질 수 있습니다.',
    },
    // ── 공휴일이 아닌 기념일(휴무 아님) ──
    {
      id: 'kr-armed-forces-day', countryCode: 'KR', names: { local: '국군의 날', en: 'Armed Forces Day', ko: '국군의 날' },
      type: 'observance', dayOff: false, calc: { type: 'fixed', month: 10, day: 1 }, ruleVersion: '2026.11', sourceId: LAW,
      detail: { meaning: '국군의 위상과 역할을 기념하는 법정기념일', scope: '공휴일 아님(정부가 임시공휴일로 지정한 해 제외)' },
    },
  ],
  unconfirmedNotes: [
    { names: { local: '임시공휴일', en: 'Temporary holidays', ko: '임시공휴일' }, note: '임시공휴일은 정부가 해마다 별도로 지정하므로 미래 연도에는 미확정입니다.' },
  ],
};
