// 국가 대표 좌표(국토 중심점) — 추천 여행지의 거리·예상 비행시간 계산용
// 출처: mledoze/countries (world-countries, ODbL 1.0)
import { writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const world = require('world-countries');
const out = {};
for (const c of world) if (Array.isArray(c.latlng) && c.latlng.length === 2) out[c.cca2] = c.latlng.map((n) => Math.round(n * 100) / 100);
writeFileSync(new URL('../src/data/country-latlng.json', import.meta.url), JSON.stringify(out) + '\n');
console.log(Object.keys(out).length, 'countries');
