'use client';
import * as React from 'react';
import { Dialog as D } from 'radix-ui';
import { X } from 'lucide-react';
import { cn } from '@/lib/utils/cn';

export const Dialog = D.Root;
export const DialogTrigger = D.Trigger;
export const DialogClose = D.Close;
export const DialogTitle = ({ className, ...p }: React.ComponentProps<typeof D.Title>) => <D.Title className={cn('text-lg font-semibold', className)} {...p} />;
export const DialogDescription = ({ className, ...p }: React.ComponentProps<typeof D.Description>) => <D.Description className={cn('text-sm text-muted-foreground', className)} {...p} />;

export function DialogContent({ className, children, side, closeLabel = 'Close', ...props }: React.ComponentProps<typeof D.Content> & { side?: 'center' | 'right' | 'top'; closeLabel?: string }) {
  return (
    <D.Portal>
      <D.Overlay className="fixed inset-0 z-50 bg-black/40" />
      <D.Content
        className={cn(
          'fixed z-50 border border-border bg-card p-5 text-card-foreground shadow-lg focus:outline-none',
          side === 'right'
            ? 'inset-y-0 end-0 w-80 max-w-[90vw] overflow-y-auto'
            : side === 'top'
              ? 'inset-x-0 top-0 mx-auto mt-4 w-[min(640px,calc(100vw-2rem))] rounded-xl'
              : 'left-1/2 top-1/2 max-h-[85vh] w-[min(560px,calc(100vw-2rem))] -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-xl',
          className,
        )}
        {...props}
      >
        {children}
        <D.Close className="absolute end-3 top-3 rounded-md p-1 hover:bg-muted" aria-label={closeLabel}>
          <X className="size-4" />
        </D.Close>
      </D.Content>
    </D.Portal>
  );
}
