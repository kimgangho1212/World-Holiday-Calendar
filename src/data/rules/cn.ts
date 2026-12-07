import type { CountryRuleSet } from '@/lib/holidays/rules/types';

/**
 * 중화인민공화국 법정 공휴일 규칙 — 「全国年节及纪念日放假办法」(2024년 11월 개정, 2025년 시행)
 * 전체 국민 휴무일 13일: 元旦 1, 春节 4(除夕~正月初三), 清明 1, 劳动节 2, 端午 1, 中秋 1, 国庆 3
 * 실제 연휴(放假调休)와 대체근무일(调休上班)은 매년 국무원 판공청이 발표 → src/data/official/cn.ts
 */
const LAW = 'cn-measures';

export const CN_RULES: CountryRuleSet = {
  countryCode: 'CN',
  version: '2026.11',
  sources: {
    [LAW]: { name: '全国年节及纪念日放假办法 (中国政府网)', url: 'https://www.gov.cn/zhengce/', type: 'government' },
  },
  periodName: (base) => ({
    local: `${base.local}假期`, en: `${base.en} holiday`,
    ...(base.ko ? { ko: `${base.ko} 연휴` } : {}),
    ...(base['zh-CN'] ? { 'zh-CN': `${base['zh-CN']}假期` } : {}),
    ...(base['zh-TW'] ? { 'zh-TW': `${base['zh-TW']}假期` } : {}),
  }),
  rules: [
    { id: 'cn-new-year', countryCode: 'CN', names: { local: '元旦', en: "New Year's Day", ko: '원단(신정)', 'zh-CN': '元旦', 'zh-TW': '元旦' }, type: 'public', dayOff: true, calc: { type: 'fixed', month: 1, day: 1 }, ruleVersion: '2026.11', sourceId: LAW },
    { id: 'cn-spring-festival', countryCode: 'CN', names: { local: '春节', en: 'Spring Festival', ko: '춘절', 'zh-CN': '春节', 'zh-TW': '春節' }, type: 'public', dayOff: true, calc: { type: 'lunar', calendar: 'chinese', month: 1, day: 1, offsets: [-1, 0, 1, 2] }, effectiveFrom: 2025,
      offsetNames: { [-1]: { local: '除夕', en: "Chinese New Year's Eve", ko: '제야(춘절 전날)', 'zh-CN': '除夕', 'zh-TW': '除夕' } }, ruleVersion: '2026.11', sourceId: LAW,
      detail: { origin: '농력 정월 초하루', meaning: '중국 최대 명절', scope: '법정 휴일 4일(除夕~初三). 실제 연휴는 국무원 발표로 확정', law: '全国年节及纪念日放假办法 第二条' } },
    { id: 'cn-qingming', countryCode: 'CN', names: { local: '清明节', en: 'Qingming Festival', ko: '청명절', 'zh-CN': '清明节', 'zh-TW': '清明節' }, type: 'public', dayOff: true, calc: { type: 'solar-term', term: 'qingming' }, ruleVersion: '2026.11', sourceId: LAW },
    { id: 'cn-labour-day', countryCode: 'CN', names: { local: '劳动节', en: 'Labour Day', ko: '노동절', 'zh-CN': '劳动节', 'zh-TW': '勞動節' }, type: 'public', dayOff: true, calc: { type: 'fixed', month: 5, day: 1, span: 2 }, effectiveFrom: 2025, ruleVersion: '2026.11', sourceId: LAW },
    { id: 'cn-dragon-boat', countryCode: 'CN', names: { local: '端午节', en: 'Dragon Boat Festival', ko: '단오절', 'zh-CN': '端午节', 'zh-TW': '端午節' }, type: 'public', dayOff: true, calc: { type: 'lunar', calendar: 'chinese', month: 5, day: 5 }, ruleVersion: '2026.11', sourceId: LAW },
    { id: 'cn-mid-autumn', countryCode: 'CN', names: { local: '中秋节', en: 'Mid-Autumn Festival', ko: '중추절', 'zh-CN': '中秋节', 'zh-TW': '中秋節' }, type: 'public', dayOff: true, calc: { type: 'lunar', calendar: 'chinese', month: 8, day: 15 }, ruleVersion: '2026.11', sourceId: LAW },
    { id: 'cn-national-day', countryCode: 'CN', names: { local: '国庆节', en: 'National Day', ko: '국경절', 'zh-CN': '国庆节', 'zh-TW': '國慶節' }, type: 'public', dayOff: true, calc: { type: 'fixed', month: 10, day: 1, span: 3 }, ruleVersion: '2026.11', sourceId: LAW },
    // 일부 국민 대상 휴일 (전체 휴무 아님)
    { id: 'cn-womens-day', countryCode: 'CN', names: { local: '妇女节', en: "International Women's Day", 'zh-CN': '妇女节', 'zh-TW': '婦女節' }, type: 'optional', dayOff: false, calc: { type: 'fixed', month: 3, day: 8 }, ruleVersion: '2026.11', sourceId: LAW, note: '여성 반일 휴무 (일부 국민 대상)' },
    { id: 'cn-youth-day', countryCode: 'CN', names: { local: '青年节', en: 'Youth Day', 'zh-CN': '青年节', 'zh-TW': '青年節' }, type: 'optional', dayOff: false, calc: { type: 'fixed', month: 5, day: 4 }, ruleVersion: '2026.11', sourceId: LAW, note: '만 14세 이상 청년 반일 휴무 (일부 국민 대상)' },
    { id: 'cn-childrens-day', countryCode: 'CN', names: { local: '儿童节', en: "Children's Day", 'zh-CN': '儿童节', 'zh-TW': '兒童節' }, type: 'optional', dayOff: false, calc: { type: 'fixed', month: 6, day: 1 }, ruleVersion: '2026.11', sourceId: LAW, note: '만 14세 미만 어린이 휴무 (일부 국민 대상)' },
    { id: 'cn-army-day', countryCode: 'CN', names: { local: '建军节', en: 'Army Day', 'zh-CN': '建军节', 'zh-TW': '建軍節' }, type: 'optional', dayOff: false, calc: { type: 'fixed', month: 8, day: 1 }, ruleVersion: '2026.11', sourceId: LAW, note: '현역 군인 반일 휴무 (일부 국민 대상)' },
  ],
  unconfirmedNotes: [
    { names: { local: '放假调休安排', en: 'Holiday schedule & adjusted working days', ko: '연휴 조정 일정·대체근무일(调休)' }, note: '실제 연휴 기간과 대체근무일은 국무원 판공청이 매년 발표하므로 해당 연도 발표 전까지 미확정입니다.' },
  ],
};
