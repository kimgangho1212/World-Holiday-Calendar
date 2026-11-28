/**
 * 국가 검색 — 다국어 이름·약칭·ISO 코드, 자동완성, 오타 허용 유사 검색
 * 클라이언트·서버 공용 (순수 함수)
 */
export interface SearchEntry {
  code: string;
  alpha3: string;
  name: Record<string, string>;
  continent: string;
  supported: boolean;
  /** 정규화된 검색어 목록 */
  terms: string[];
}

export function normalize(s: string): string {
  return s
    .normalize('NFKC')
    .toLowerCase()
    .replace(/[\s.,'’·\-_()]/g, '')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '');
}

export function levenshtein(a: string, b: string, max = 3): number {
  if (Math.abs(a.length - b.length) > max) return max + 1;
  const prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    let cur = [i];
    let rowMin = i;
    for (let j = 1; j <= b.length; j++) {
      const v = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      cur.push(v);
      rowMin = Math.min(rowMin, v);
    }
    if (rowMin > max) return max + 1;
    prev.splice(0, prev.length, ...cur);
    cur = [];
  }
  return prev[b.length];
}

export interface SearchHit {
  entry: SearchEntry;
  score: number;
  fuzzy: boolean;
}

export function searchCountries(index: SearchEntry[], query: string, limit = 8): SearchHit[] {
  const q = normalize(query);
  if (!q) return [];
  const hits: SearchHit[] = [];
  for (const e of index) {
    let best = 0;
    let fuzzy = false;
    const codeMatch = q.length <= 3 && (q === e.code.toLowerCase() || q === e.alpha3.toLowerCase());
    if (codeMatch) best = 120;
    for (const t of e.terms) {
      if (t === q) best = Math.max(best, 100);
      else if (t.startsWith(q)) best = Math.max(best, 80 - Math.min(20, t.length - q.length));
      else if (q.length >= 2 && t.includes(q)) best = Math.max(best, 50);
    }
    if (best === 0 && q.length >= 3) {
      const maxDist = q.length >= 7 ? 2 : 1;
      for (const t of e.terms) {
        const cmp = t.length > q.length + 2 ? t.slice(0, q.length) : t;
        const d = levenshtein(q, cmp, maxDist);
        if (d <= maxDist) {
          best = Math.max(best, 30 - d * 5);
          fuzzy = true;
        }
      }
    }
    if (best > 0) hits.push({ entry: e, score: best + (e.supported ? 1 : 0), fuzzy });
  }
  return hits.sort((a, b) => b.score - a.score).slice(0, limit);
}
