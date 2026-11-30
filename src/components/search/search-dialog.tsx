'use client';
import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { Search } from 'lucide-react';
import { Dialog, DialogContent, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { CountrySearch } from './country-search';

export function SearchDialog() {
  const t = useTranslations();
  const [open, setOpen] = useState(false);
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger className="inline-flex h-9 items-center gap-2 whitespace-nowrap rounded-full border border-border bg-muted px-3 text-sm text-muted-foreground transition-colors hover:border-primary hover:text-primary" aria-label={t('search.open')}>
        <Search className="size-4" />
        <span className="hidden xl:inline">{t('search.open')}</span>
      </DialogTrigger>
      <DialogContent side="top" closeLabel={t('nav.close')} aria-describedby={undefined} className="min-h-[420px]">
        <DialogTitle className="mb-3 text-base">{t('search.open')}</DialogTitle>
        <CountrySearch autoFocus onNavigate={() => setOpen(false)} />
        <p className="mt-3 text-xs text-muted-foreground">{t('search.hint')}</p>
      </DialogContent>
    </Dialog>
  );
}
