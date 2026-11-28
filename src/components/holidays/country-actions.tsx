'use client';
import { useState } from 'react';
import { useIsClient } from '@/lib/utils/use-is-client';
import { useLocale, useTranslations } from 'next-intl';
import { DropdownMenu } from 'radix-ui';
import { CalendarPlus, Check, Copy, Download, FileSpreadsheet, FileText, Printer, Share2, Star } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useFavorites } from '@/components/common/favorites-store';

export function CountryActions({ code, year, region, title, kakaoKey }: { code: string; year: number; region?: string | null; title: string; kakaoKey?: string }) {
  const t = useTranslations('actions');
  const locale = useLocale();
  const { has, toggle } = useFavorites();
  const [copied, setCopied] = useState(false);
  const isClient = useIsClient();
  const origin = isClient ? window.location.origin : '';
  const fav = has(code);
  const qs = new URLSearchParams({ lang: locale, ...(region ? { region } : {}) });
  const exportUrl = (format: string) => `/api/export/${code.toLowerCase()}/${year}?format=${format}&${qs}`;
  const icsAbs = `${origin}${exportUrl('ics')}`;
  const webcal = icsAbs.replace(/^https?:/, 'webcal:');

  const share = async () => {
    const url = window.location.href;
    if (navigator.share) {
      try { await navigator.share({ title, url }); return; } catch { /* 취소 */ }
    }
    await copy();
  };
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {}
  };
  const kakao = () => {
    // 카카오 JavaScript 키가 설정된 경우에만 표시 (NEXT_PUBLIC_KAKAO_JS_KEY)
    const w = window as unknown as { Kakao?: { isInitialized(): boolean; init(k: string): void; Share: { sendScrap(o: { requestUrl: string }): void } } };
    const run = () => {
      if (!w.Kakao) return;
      if (!w.Kakao.isInitialized()) w.Kakao.init(kakaoKey!);
      w.Kakao.Share.sendScrap({ requestUrl: window.location.href });
    };
    if (w.Kakao) return run();
    const s = document.createElement('script');
    s.src = 'https://t1.kakaocdn.net/kakao_js_sdk/2.7.4/kakao.min.js';
    s.onload = run;
    document.head.appendChild(s);
  };

  const item = 'flex items-center gap-2 rounded-md px-2 py-2 text-sm outline-none hover:bg-muted focus:bg-muted';
  return (
    <div className="no-print flex flex-wrap items-center gap-2">
      <Button variant={fav ? 'default' : 'outline'} size="sm" onClick={() => toggle(code)} aria-pressed={fav}>
        <Star className={fav ? 'fill-current' : ''} /> {fav ? t('unfavorite') : t('favorite')}
      </Button>
      <Button variant="outline" size="sm" onClick={share}><Share2 /> {t('share')}</Button>
      <Button variant="outline" size="sm" onClick={copy}>{copied ? <Check /> : <Copy />} {copied ? t('copied') : t('copyUrl')}</Button>
      {kakaoKey && <Button variant="outline" size="sm" onClick={kakao}>{t('kakao')}</Button>}
      <DropdownMenu.Root>
        <DropdownMenu.Trigger asChild>
          <Button variant="outline" size="sm"><Download /> {t('download')}</Button>
        </DropdownMenu.Trigger>
        <DropdownMenu.Portal>
          <DropdownMenu.Content align="end" sideOffset={6} className="z-50 w-64 rounded-lg border border-border bg-card p-1 shadow-lg">
            <DropdownMenu.Item asChild><a className={item} href={exportUrl('csv')}><FileText className="size-4" /> {t('csv')}</a></DropdownMenu.Item>
            <DropdownMenu.Item asChild><a className={item} href={exportUrl('xlsx')}><FileSpreadsheet className="size-4" /> {t('excel')}</a></DropdownMenu.Item>
            <DropdownMenu.Item asChild><a className={item} href={exportUrl('ics')}><CalendarPlus className="size-4" /> {t('ics')}</a></DropdownMenu.Item>
            <DropdownMenu.Item className={item} onSelect={() => window.print()}><Printer className="size-4" /> {t('print')}</DropdownMenu.Item>
            <DropdownMenu.Separator className="my-1 h-px bg-border" />
            <DropdownMenu.Item asChild><a className={item} target="_blank" rel="noopener noreferrer" href={`https://calendar.google.com/calendar/r?cid=${encodeURIComponent(webcal)}`}>{t('google')}</a></DropdownMenu.Item>
            <DropdownMenu.Item asChild><a className={item} href={webcal}>{t('apple')}</a></DropdownMenu.Item>
            <DropdownMenu.Item asChild><a className={item} target="_blank" rel="noopener noreferrer" href={`https://outlook.live.com/calendar/0/addfromweb?url=${encodeURIComponent(icsAbs)}&name=${encodeURIComponent(title)}`}>{t('outlook')}</a></DropdownMenu.Item>
            <p className="px-2 py-1.5 text-[11px] text-muted-foreground">{t('printHint')} {t('subscribeHint')}</p>
          </DropdownMenu.Content>
        </DropdownMenu.Portal>
      </DropdownMenu.Root>
    </div>
  );
}
