import type { OfficialYear } from './types';

/**
 * 중국 국무원 판공청 공식 放假调休 일정
 * - 2026: 国务院办公厅关于2026年部分节假日安排的通知 (2025-11-04 新华社 발표)
 * - 2027: 国务院办公厅关于2027年部分节假日安排的通知 (国办发明电〔2026〕10号, 2026-11-05 新华社 발표)
 */
export const CN_OFFICIAL: OfficialYear[] = [
  {
    countryCode: 'CN',
    year: 2026,
    complete: true,
    source: {
      id: 'cn-official-2026',
      name: '国务院办公厅关于2026年部分节假日安排的通知',
      url: 'https://www.news.cn/politics/20251104/88bcffd88ae249e58c699b8772548e3d/c.html',
      publishedAt: '2025-11-04',
      type: 'government',
    },
    ranges: [
      { ruleId: 'cn-new-year', from: '2026-01-01', to: '2026-01-03' },
      { ruleId: 'cn-spring-festival', from: '2026-02-15', to: '2026-02-23' },
      { ruleId: 'cn-qingming', from: '2026-04-04', to: '2026-04-06' },
      { ruleId: 'cn-labour-day', from: '2026-05-01', to: '2026-05-05' },
      { ruleId: 'cn-dragon-boat', from: '2026-06-19', to: '2026-06-21' },
      { ruleId: 'cn-mid-autumn', from: '2026-09-25', to: '2026-09-27' },
      { ruleId: 'cn-national-day', from: '2026-10-01', to: '2026-10-07' },
    ],
    workdays: [
      { date: '2026-01-04', ruleId: 'cn-new-year' },
      { date: '2026-02-14', ruleId: 'cn-spring-festival' },
      { date: '2026-02-28', ruleId: 'cn-spring-festival' },
      { date: '2026-05-09', ruleId: 'cn-labour-day' },
      { date: '2026-09-20', ruleId: 'cn-national-day' },
      { date: '2026-10-10', ruleId: 'cn-national-day' },
    ],
  },
  {
    countryCode: 'CN',
    year: 2027,
    complete: true,
    source: {
      id: 'cn-official-2027',
      name: '国务院办公厅关于2027年部分节假日安排的通知 (国办发明电〔2026〕10号)',
      url: 'https://www.news.cn/politics/20261105/f90cd6ad4df94ab4833b141e52ccfc13/c.html',
      publishedAt: '2026-11-05',
      type: 'government',
    },
    ranges: [
      { ruleId: 'cn-new-year', from: '2027-01-01', to: '2027-01-03' },
      { ruleId: 'cn-spring-festival', from: '2027-02-05', to: '2027-02-13' },
      { ruleId: 'cn-qingming', from: '2027-04-03', to: '2027-04-05' },
      { ruleId: 'cn-labour-day', from: '2027-05-01', to: '2027-05-05' },
      { ruleId: 'cn-dragon-boat', from: '2027-06-09', to: '2027-06-09' },
      { ruleId: 'cn-mid-autumn', from: '2027-09-15', to: '2027-09-15' },
      { ruleId: 'cn-national-day', from: '2027-10-01', to: '2027-10-07' },
    ],
    workdays: [
      { date: '2027-01-31', ruleId: 'cn-spring-festival' },
      { date: '2027-02-14', ruleId: 'cn-spring-festival' },
      { date: '2027-05-08', ruleId: 'cn-labour-day' },
      { date: '2027-09-26', ruleId: 'cn-national-day' },
      { date: '2027-10-09', ruleId: 'cn-national-day' },
    ],
  },
];
