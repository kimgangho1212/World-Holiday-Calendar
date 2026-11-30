'use client';
import { useIsClient } from '@/lib/utils/use-is-client';
import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { Search, X } from 'lucide-react';
import { useRouter } from '@/i18n/navigation';
import { searchCountries, type SearchEntry } from '@/lib/search';
import { currentYear } from '@/lib/calendar/year-range';
import { Flag } from '@/components/common/flag';
import { clearRecent, getRecent, loadSearchIndex, pushRecent, useSearchIndex } from './use-search-index';
import { cn } from '@/lib/utils/cn';

const POPULAR = ['KR', 'US', 'JP', 'CN', 'VN', 'TH', 'GB', 'DE', 'FR', 'AU'];

export function CountrySearch({ autoFocus = false, size = 'default', onNavigate, hrefFor }: { autoFocus?: boolean; size?: 'default' | 'lg'; onNavigate?: () => void; hrefFor?: (code: string) => string }) {
  const t = useTranslations();
  const locale = useLocale();
  const router = useRouter();
  const { index, ensure } = useSearchIndex(autoFocus);
  const [q, setQ] = useState('');
  const [debounced, setDebounced] = useState('');
  const [active, setActive] = useState(0);
  const [open, setOpen] = useState(false);
  const isClient = useIsClient();
  const [recentVersion, setRecentVersion] = useState(0);
  const listId = useId();
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const id = setTimeout(() => setDebounced(q), 150); // 검색어 입력 디바운스
    return () => clearTimeout(id);
  }, [q]);
  // eslint-disable-next-line react-hooks/exhaustive-deps -- open·recentVersion 변경 시 localStorage 재조회
  const recent = useMemo(() => (isClient ? getRecent() : []), [isClient, open, recentVersion]);

  const hits = useMemo(() => (index && debounced ? searchCountries(index, debounced) : []), [index, debounced]);
  const byCode = useMemo(() => new Map((index ?? []).map((e) => [e.code, e])), [index]);
  const suggestions: SearchEntry[] = debounced
    ? hits.map((h) => h.entry)
    : [...recent, ...POPULAR.filter((p) => !recent.includes(p))].map((c) => byCode.get(c)).filter(Boolean) as SearchEntry[];
  const fuzzyOnly = hits.length > 0 && hits.every((h) => h.fuzzy);

  const go = (code: string) => {
    pushRecent(code);
    setOpen(false);
    setQ('');
    onNavigate?.();
    router.push(hrefFor ? hrefFor(code) : `/holidays/${code.toLowerCase()}/${currentYear()}`);
  };

  return (
    <div className="relative w-full">
      <form
        role="search"
        onSubmit={async (e) => {
          e.preventDefault();
          // 디바운스 전이거나 색인 로딩 전에 Enter 를 눌러도 현재 입력값으로 바로 검색
          if (q.trim() && q !== debounced) {
            const idx = index ?? (await loadSearchIndex().catch(() => null));
            const first = idx ? searchCountries(idx, q)[0] : undefined;
            if (first) go(first.entry.code);
            return;
          }
          const target = suggestions[active] ?? hits[0]?.entry;
          if (target) go(target.code);
        }}
      >
        <label htmlFor={`${listId}-input`} className="sr-only">{t('search.open')}</label>
        <div className={cn('flex items-center gap-2 border border-border bg-card px-3 shadow-soft focus-within:ring-2 focus-within:ring-primary', size === 'lg' ? 'h-14 rounded-2xl ps-4 pe-2 shadow-[0_10px_40px_-10px_rgb(0_0_0/0.45)]' : 'h-10 rounded-xl')}>
          <Search className="size-5 shrink-0 text-muted-foreground" aria-hidden />
          <input
            id={`${listId}-input`}
            ref={inputRef}
            autoFocus={autoFocus}
            value={q}
            onChange={(e) => { setQ(e.target.value); setActive(0); setOpen(true); }}
            onFocus={() => { ensure(); setOpen(true); }}
            onBlur={() => setTimeout(() => setOpen(false), 150)}
            onKeyDown={(e) => {
              if (e.key === 'ArrowDown') { e.preventDefault(); setActive((a) => Math.min(a + 1, suggestions.length - 1)); }
              if (e.key === 'ArrowUp') { e.preventDefault(); setActive((a) => Math.max(a - 1, 0)); }
              if (e.key === 'Escape') setOpen(false);
            }}
            placeholder={t('search.placeholder')}
            className={cn('w-full bg-transparent outline-none placeholder:text-muted-foreground', size === 'lg' ? 'text-base' : 'text-sm')}
            role="combobox"
            aria-expanded={open}
            aria-controls={listId}
            aria-autocomplete="list"
            aria-activedescendant={open && suggestions[active] ? `${listId}-${suggestions[active].code}` : undefined}
            autoComplete="off"
          />
          {q && (
            <button type="button" onClick={() => { setQ(''); inputRef.current?.focus(); }} aria-label={t('actions.reset')} className="rounded p-1 hover:bg-muted">
              <X className="size-4" />
            </button>
          )}
          <button type="submit" className={cn('shrink-0 whitespace-nowrap bg-primary px-3 font-medium text-primary-foreground transition-colors hover:bg-primary/90', size === 'lg' ? 'h-10 rounded-xl px-5' : 'h-7 rounded-lg text-sm')}>
            {t('search.button')}
          </button>
        </div>
      </form>
      {open && (
        <div className="absolute inset-x-0 top-full z-50 mt-2 overflow-hidden rounded-2xl border border-border bg-card shadow-lift">
          {!index && <p className="p-3 text-sm text-muted-foreground">{t('common.loading')}</p>}
          {index && debounced && hits.length === 0 && <p className="p-3 text-sm text-muted-foreground">{t('search.noResults')}</p>}
          {index && (
            <>
              {!debounced && (
                <div className="flex items-center justify-between px-3 pt-2 text-xs font-semibold text-muted-foreground">
                  <span>{recent.length ? `${t('search.recent')} · ${t('search.popular')}` : t('search.popular')}</span>
                  {recent.length > 0 && (
                    <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => { clearRecent(); setRecentVersion((v) => v + 1); }} className="underline">
                      {t('search.clearRecent')}
                    </button>
                  )}
                </div>
              )}
              {fuzzyOnly && <p className="px-3 pt-2 text-xs text-muted-foreground">{t('search.didYouMean')}</p>}
              <ul id={listId} role="listbox" className="max-h-80 overflow-y-auto py-1">
                {suggestions.map((e, i) => (
                  <li
                    key={e.code}
                    id={`${listId}-${e.code}`}
                    role="option"
                    aria-selected={i === active}
                    onMouseDown={(ev) => ev.preventDefault()}
                    onClick={() => go(e.code)}
                    onMouseEnter={() => setActive(i)}
                    className={cn('flex cursor-pointer items-center gap-3 px-3 py-2 text-sm', i === active && 'bg-muted')}
                  >
                    <Flag code={e.code} className="text-lg" />
                    <span className="min-w-0 flex-1">
                      <span className="font-medium">{e.name[locale] ?? e.name.en}</span>
                      <span className="ms-2 text-muted-foreground">{e.name.en}</span>
                    </span>
                    <span className="text-xs text-muted-foreground">{t(`continent.${e.continent}`)}</span>
                    <span className="w-7 text-end font-mono text-xs text-muted-foreground">{e.code}</span>
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>
      )}
    </div>
  );
}
