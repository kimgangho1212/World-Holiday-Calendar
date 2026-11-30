/**
 * 홈 히어로 지도용 국가 위치 점 생성 (대륙 지도와 같은 투영)
 * 데이터: world-countries latlng · world-atlas 110m · 투영: d3-geo Natural Earth
 */
import { writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { geoNaturalEarth1 } from 'd3-geo';
import { feature } from 'topojson-client';
const require = createRequire(import.meta.url);
const topo = require('world-atlas/countries-110m.json');
const world = require('world-countries/countries.json');
const fc = feature(topo, topo.objects.countries);
const W = 960, H = 470;
const projection = geoNaturalEarth1().fitSize([W, H], fc);
const out = {};
for (const c of world) {
  if (!c.latlng || c.latlng.length !== 2) continue;
  const p = projection([c.latlng[1], c.latlng[0]]);
  if (!p) continue;
  out[c.cca2] = [Math.round(p[0] * 10) / 10, Math.round(p[1] * 10) / 10];
}
writeFileSync(new URL('../src/data/country-points.json', import.meta.url), JSON.stringify(out));
console.log(Object.keys(out).length, 'points');
