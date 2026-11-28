/**
 * 대륙 선택용 SVG 세계 지도 경로 생성
 * 데이터: world-atlas (Natural Earth 1:110m, 퍼블릭 도메인) · 투영: d3-geo Natural Earth
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { geoNaturalEarth1, geoPath } from 'd3-geo';
import { feature } from 'topojson-client';
const require = createRequire(import.meta.url);
const topo = require('world-atlas/countries-110m.json');
const countries = JSON.parse(readFileSync(new URL('../src/data/countries.generated.json', import.meta.url)));
const byNumeric = new Map(countries.filter((c) => c.numeric).map((c) => [String(Number(c.numeric)), c.continent]));
const fc = feature(topo, topo.objects.countries);
const W = 960, H = 470;
const projection = geoNaturalEarth1().fitSize([W, H], fc);
const path = geoPath(projection);
const out = {};
for (const f of fc.features) {
  const cont = byNumeric.get(String(Number(f.id))) ?? (f.properties?.name === 'Kosovo' ? 'europe' : f.properties?.name === 'N. Cyprus' ? 'asia' : f.properties?.name === 'Somaliland' ? 'africa' : null);
  if (!cont) continue;
  const d = path(f);
  if (!d) continue;
  // 좌표 소수점 1자리로 축소
  out[cont] = (out[cont] ?? '') + d.replace(/(\d+\.\d)\d+/g, '$1');
}
writeFileSync(new URL('../src/data/continent-map.json', import.meta.url), JSON.stringify({ width: W, height: H, paths: out }));
console.log(Object.fromEntries(Object.entries(out).map(([k, v]) => [k, v.length])));
