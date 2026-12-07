'use client';

import { cn } from '@/lib/utils/cn';

/** 관리자 화면 공통 입력 요소 (손가락으로 누르기 쉽게 높이 44px 이상) */
export const inputCls =
  'block w-full min-h-11 rounded-lg border border-border bg-background px-3 py-2 text-base sm:text-sm focus:outline-none focus:ring-2 focus:ring-primary/40';

export function Field({ label, hint, children, className }: { label: string; hint?: string; children: React.ReactNode; className?: string }) {
  return (
    <label className={cn('block space-y-1', className)}>
      <span className="text-sm font-medium">{label}</span>
      {children}
      {hint && <span className="block text-xs text-muted-foreground">{hint}</span>}
    </label>
  );
}

export function SubmitButton({ pending, children, className, variant = 'primary', ...rest }: { pending?: boolean; variant?: 'primary' | 'outline' | 'danger' } & React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      type="submit"
      disabled={pending}
      className={cn(btnCls(variant), className)}
      {...rest}
    >
      {pending ? '처리 중…' : children}
    </button>
  );
}

export function btnCls(variant: 'primary' | 'outline' | 'danger' = 'primary') {
  return cn(
    'inline-flex min-h-11 items-center justify-center gap-1.5 rounded-lg px-4 text-sm font-semibold transition-colors disabled:opacity-60',
    variant === 'primary' && 'bg-primary text-primary-foreground hover:bg-primary/90',
    variant === 'outline' && 'border border-border bg-card hover:bg-muted',
    variant === 'danger' && 'border border-red-300 bg-card text-red-600 hover:bg-red-50',
  );
}

export function Notice({ state }: { state: { ok: boolean; message: string } | null }) {
  if (!state) return null;
  return (
    <p role="status" className={cn('rounded-lg px-3 py-2 text-sm', state.ok ? 'bg-emerald-50 text-emerald-800' : 'bg-red-50 text-red-700')}>
      {state.message}
    </p>
  );
}

export function Card({ title, desc, children, className, actions }: { title?: string; desc?: React.ReactNode; children: React.ReactNode; className?: string; actions?: React.ReactNode }) {
  return (
    <section className={cn('rounded-2xl border border-border bg-card p-4 sm:p-5', className)}>
      {(title || actions) && (
        <div className="mb-3 flex flex-wrap items-start justify-between gap-2">
          <div>
            {title && <h2 className="text-base font-bold sm:text-lg">{title}</h2>}
            {desc && <p className="mt-0.5 text-sm text-muted-foreground">{desc}</p>}
          </div>
          {actions}
        </div>
      )}
      {children}
    </section>
  );
}

export function Toggle({ name, defaultChecked, label }: { name: string; defaultChecked?: boolean; label: string }) {
  return (
    <label className="flex min-h-11 cursor-pointer items-center gap-3">
      <input type="checkbox" name={name} defaultChecked={defaultChecked} className="peer sr-only" />
      <span className="relative h-6 w-11 shrink-0 rounded-full bg-border transition-colors after:absolute after:start-0.5 after:top-0.5 after:size-5 after:rounded-full after:bg-white after:shadow after:transition-transform peer-checked:bg-primary peer-checked:after:translate-x-5 peer-focus-visible:ring-2 peer-focus-visible:ring-primary/40" />
      <span className="text-sm font-medium">{label}</span>
    </label>
  );
}
