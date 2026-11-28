'use client';
import { useCallback, useEffect, useState } from 'react';
import type { SearchEntry } from '@/lib/search';

let promise: Promise<SearchEntry[]> | null = null;
let loaded: SearchEntry[] | null = null;

export function loadSearchIndex() {
  promise ??= fetch('/api/search-index').then((r) => r.json()).then((d) => (loaded = d));
  return promise;
}

export function useSearchIndex(eager = false) {
  const [index, setIndex] = useState<SearchEntry[] | null>(loaded);
  const ensure = useCallback(() => {
    if (!loaded) loadSearchIndex().then(setIndex).catch(() => { promise = null; });
  }, []);
  useEffect(() => {
    if (eager) ensure();
  }, [eager, ensure]);
  return { index, ensure };
}

const RECENT_KEY = 'whc:recent-countries';
export function getRecent(): string[] {
  try {
    return JSON.parse(localStorage.getItem(RECENT_KEY) ?? '[]');
  } catch {
    return [];
  }
}
export function pushRecent(code: string) {
  try {
    const list = [code, ...getRecent().filter((c) => c !== code)].slice(0, 8);
    localStorage.setItem(RECENT_KEY, JSON.stringify(list));
  } catch {}
}
export function clearRecent() {
  try { localStorage.removeItem(RECENT_KEY); } catch {}
}
