'use client';
import { useTranslations } from 'next-intl';
import { DropdownMenu } from 'radix-ui';
import { ChevronDown } from 'lucide-react';
import { Link } from '@/i18n/navigation';
import { navItems, PRIMARY_KEYS } from './nav-items';

export function MoreMenu({ year }: { year: number }) {
  const t = useTranslations('nav');
  const items = navItems(year).filter((i) => !(PRIMARY_KEYS as readonly string[]).includes(i.key));
  return (
    <DropdownMenu.Root>
      <DropdownMenu.Trigger className="inline-flex items-center gap-1 whitespace-nowrap rounded-full px-2.5 py-2 text-sm font-medium text-muted-foreground transition-colors duration-200 hover:bg-primary-soft hover:text-primary">
        {t('more')} <ChevronDown className="size-4" />
      </DropdownMenu.Trigger>
      <DropdownMenu.Portal>
        <DropdownMenu.Content align="end" sideOffset={6} className="z-50 min-w-48 rounded-lg border border-border bg-card p-1 shadow-lg">
          {items.map(({ key, href, icon: Icon }) => (
            <DropdownMenu.Item key={key} asChild>
              <Link href={href} className="flex items-center gap-2 rounded-md px-2 py-2 text-sm outline-none hover:bg-muted focus:bg-muted">
                <Icon className="size-4 text-muted-foreground" /> {t(key)}
              </Link>
            </DropdownMenu.Item>
          ))}
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  );
}
