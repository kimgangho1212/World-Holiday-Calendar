/**
 * 국가/지역 기본 데이터 생성 스크립트
 * 출처: world-countries (mledoze/countries, ODbL-1.0), countries-and-timezones (MIT),
 *       Unicode CLDR (Node.js ICU 내장 Intl.DisplayNames / Intl.Locale weekInfo)
 * 실행: npm run data:countries
 */
import { writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const world = require('world-countries');
const ct = require('countries-and-timezones');
const Holidays = require('date-holidays');

const LOCALES = { ko: 'ko', en: 'en', 'zh-CN': 'zh-Hans', 'zh-TW': 'zh-Hant', ja: 'ja', fr: 'fr', de: 'de', es: 'es', vi: 'vi', th: 'th', ar: 'ar' };
const display = Object.fromEntries(Object.entries(LOCALES).map(([k, v]) => [k, new Intl.DisplayNames([v], { type: 'region', fallback: 'none' })]));

// 분류 기준: UN M49 지리적 지역(world-countries region/subregion) 기반.
// 아메리카는 남아메리카(subregion "South America")와 그 외(북·중앙아메리카, 카리브해)로 나눔.
function continentOf(c) {
  if (c.region === 'Americas') return c.subregion === 'South America' ? 'south-america' : 'north-america';
  return { Asia: 'asia', Europe: 'europe', Africa: 'africa', Oceania: 'oceania', Antarctic: 'antarctica' }[c.region] ?? 'other';
}

// 사용자 검색 편의를 위한 추가 별칭(공식 명칭 판단이 아닌 검색어 매핑)
const EXTRA_ALIASES = {
  KR: ['한국', '남한', '대한민국', 'Korea', 'South Korea', 'Republic of Korea', '韩国', '韓國', '韓国', 'ROK'],
  KP: ['북한', '조선', 'North Korea', 'DPRK', '朝鲜', '北朝鮮'],
  US: ['미국', 'USA', 'America', 'United States of America', '美国', '美國', 'アメリカ'],
  GB: ['영국', 'UK', 'Britain', 'Great Britain', 'England', '英国', '英國', 'イギリス'],
  CN: ['중국', 'China', 'PRC', '中国', '中國'],
  JP: ['일본', 'Japan', '日本', 'にほん', 'にっぽん'],
  TW: ['대만', 'Taiwan', '台湾', '臺灣', '台灣'],
  HK: ['홍콩', 'Hong Kong', '香港'],
  MO: ['마카오', 'Macau', 'Macao', '澳门', '澳門'],
  VN: ['베트남', '월남', 'Vietnam', 'Viet Nam', '越南'],
  DE: ['독일', 'Germany', 'Deutschland', '德国', 'ドイツ'],
  FR: ['프랑스', 'France', '法国', 'フランス'],
  AE: ['아랍에미리트', 'UAE', 'Emirates', '阿联酋'],
  RU: ['러시아', 'Russia', '俄罗斯', 'ロシア'],
  TH: ['태국', 'Thailand', '泰国', 'タイ'],
};

const hd = new Holidays();
const dhCountries = hd.getCountries('en');
const OWN_RULE_COUNTRIES = ['KR', 'CN'];

const out = world
  .filter((c) => /^[A-Z]{2}$/.test(c.cca2))
  .map((c) => {
    const code = c.cca2;
    const names = {};
    for (const [loc, dn] of Object.entries(display)) {
      let n;
      try { n = dn.of(code); } catch { n = undefined; }
      names[loc] = n && n !== code ? n : c.name.common;
    }
    const nativeNames = Object.values(c.name.native ?? {}).map((n) => n.common);
    const weekInfo = (() => {
      try { const l = new Intl.Locale(`und-${code}`); return l.weekInfo ?? l.getWeekInfo?.(); } catch { return undefined; }
    })();
    const weekend = (weekInfo?.weekend ?? [6, 7]).map((d) => d % 7); // CLDR 1=Mon..7=Sun → 0=Sun..6=Sat
    const tz = ct.getCountry(code)?.timezones ?? [];
    const aliases = new Set([
      c.name.common, c.name.official, c.cca2, c.cca3, ...(c.altSpellings ?? []), ...nativeNames,
      ...Object.values(c.name.native ?? {}).map((n) => n.official),
      c.translations?.kor?.common, c.translations?.kor?.official,
      c.translations?.jpn?.common, c.translations?.jpn?.official,
      c.translations?.zho?.common, c.translations?.zho?.official,
      ...Object.values(names), ...(EXTRA_ALIASES[code] ?? []),
    ].filter(Boolean));
    let subdivisions = [];
    if (dhCountries[code]) {
      const states = hd.getStates(code, 'en') ?? {};
      subdivisions = Object.entries(states).map(([sc, name]) => ({ code: sc, name }));
    }
    return {
      code,
      alpha3: c.cca3,
      numeric: c.ccn3 || null,
      names,
      nativeName: nativeNames[0] ?? c.name.common,
      officialNameEn: c.name.official,
      continent: continentOf(c),
      subregion: c.subregion || null,
      capital: c.capital ?? [],
      timezones: tz,
      weekend: [...new Set(weekend)].sort(),
      weekStart: (weekInfo?.firstDay ?? 7) % 7,
      aliases: [...aliases],
      unMember: !!c.unMember,
      isoStatus: c.status,
      holidayData: OWN_RULE_COUNTRIES.includes(code) ? 'rules' : dhCountries[code] ? 'library' : 'none',
      subdivisions,
    };
  })
  .sort((a, b) => a.code.localeCompare(b.code));

writeFileSync(new URL('../src/data/countries.generated.json', import.meta.url), JSON.stringify(out));
console.log(`countries: ${out.length}, with holiday data: ${out.filter((c) => c.holidayData !== 'none').length}`);
