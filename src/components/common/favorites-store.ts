'use client';
import { useCallback, useEffect, useState } from 'react';

const KEY = 'whc:favorites';
const EVT = 'whc:favorites-changed';

export function readFavorites(): string[] {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? '[]');
  } catch {
    return [];
  }
}

function write(list: string[]) {
  try {
    localStorage.setItem(KEY, JSON.stringify(list));
    window.dispatchEvent(new Event(EVT));
  } catch {}
}

/** 즐겨찾기: 브라우저 저장 + (로그인·Supabase 연결 시) 서버 동기화 */
export function useFavorites() {
  const [list, setList] = useState<string[]>([]);
  useEffect(() => {
    const sync = () => setList(readFavorites());
    sync();
    window.addEventListener(EVT, sync);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener(EVT, sync);
      window.removeEventListener('storage', sync);
    };
  }, []);
  const toggle = useCallback((code: string) => {
    const cur = readFavorites();
    const on = !cur.includes(code);
    const next = on ? [...cur, code] : cur.filter((c) => c !== code);
    write(next);
    fetch('/api/favorites', { method: on ? 'POST' : 'DELETE', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ countryCode: code }) }).catch(() => {});
  }, []);
  return { list, toggle, has: (c: string) => list.includes(c) };
}
