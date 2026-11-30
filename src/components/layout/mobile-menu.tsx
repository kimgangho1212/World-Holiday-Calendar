'use client';
import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { Menu } from 'lucide-react';
import { Link } from '@/i18n/navigation';
import { Dialog, DialogContent, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { navItems } from './nav-items';
import { LanguageSwitcher, ThemeToggle } from './header-controls';

export function MobileMenu({ year, authLink }: { year: number; authLink: { href: string; label: string } }) {
  const t = useTranslations('nav');
  const [open, setOpen] = useState(false);
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger className="inline-flex size-10 items-center justify-center rounded-lg border border-border bg-card lg:hidden" aria-label={t('menu')}>
        <Menu className="size-5" />
      </DialogTrigger>
      <DialogContent side="right" closeLabel={t('close')} aria-describedby={undefined}>
        <DialogTitle>{t('menu')}</DialogTitle>
        <nav className="mt-4 flex flex-col gap-1" aria-label={t('mainNav')}>
          {navItems(year).map(({ key, href, icon: Icon }) => (
            <Link key={key} href={href} onClick={() => setOpen(false)} className="flex min-h-11 items-center gap-3 rounded-lg px-3 py-2 hover:bg-muted">
              <Icon className="size-4 text-muted-foreground" />
              {t(key)}
            </Link>
          ))}
          <Link href={authLink.href} onClick={() => setOpen(false)} className="mt-2 rounded-md px-2 py-2 hover:bg-muted">
            {authLink.label}
          </Link>
        </nav>
        <div className="mt-6 flex items-center gap-2">
          <LanguageSwitcher />
          <ThemeToggle />
        </div>
      </DialogContent>
    </Dialog>
  );
}
