import { COUNTRIES, countryName } from '@/lib/countries';
import { cn } from '@/lib/utils/cn';

export function CountrySelect({ name, value, locale, label, allowEmpty, emptyLabel, className, id }: { name: string; value?: string; locale: string; label: string; allowEmpty?: boolean; emptyLabel?: string; className?: string; id?: string }) {
  const list = COUNTRIES.filter((c) => c.holidayData !== 'none').map((c) => ({ code: c.code, name: countryName(c, locale) })).sort((a, b) => a.name.localeCompare(b.name, locale));
  return (
    <label className={cn('flex flex-col gap-1 text-sm', className)}>
      <span className="font-medium">{label}</span>
      <select id={id} name={name} defaultValue={value?.toUpperCase() ?? ''} className="h-9 rounded-md border border-border bg-card px-2">
        {allowEmpty && <option value="">{emptyLabel ?? '-'}</option>}
        {list.map((c) => (
          <option key={c.code} value={c.code}>{c.name} ({c.code})</option>
        ))}
      </select>
    </label>
  );
}

export function Field({ label, children, className }: { label: string; children: React.ReactNode; className?: string }) {
  return (
    <label className={cn('flex flex-col gap-1 text-sm', className)}>
      <span className="font-medium">{label}</span>
      {children}
    </label>
  );
}

export const inputCls = 'h-9 rounded-md border border-border bg-card px-2 text-sm';

export function Check({ name, label, defaultChecked, value = '1' }: { name: string; label: string; defaultChecked?: boolean; value?: string }) {
  return (
    <label className="inline-flex items-center gap-2 text-sm">
      <input type="checkbox" name={name} value={value} defaultChecked={defaultChecked} className="size-4 accent-[var(--primary)]" />
      {label}
    </label>
  );
}

export function WeekdayChecks({ name, selected, names }: { name: string; selected: number[]; names: string[] }) {
  return (
    <div className="flex flex-wrap gap-2">
      {names.map((n, i) => (
        <label key={i} className="inline-flex items-center gap-1 rounded-md border border-border px-2 py-1 text-sm has-[:checked]:border-primary has-[:checked]:bg-primary/10">
          <input type="checkbox" name={name} value={i} defaultChecked={selected.includes(i)} className="size-3.5" />
          {n}
        </label>
      ))}
    </div>
  );
}

export function Submit({ children }: { children: React.ReactNode }) {
  return <button type="submit" className="h-9 rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground hover:bg-primary/90">{children}</button>;
}
