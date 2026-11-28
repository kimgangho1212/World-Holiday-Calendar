import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils/cn';

export const badgeVariants = cva('inline-flex items-center gap-1 rounded-md border px-1.5 py-0.5 text-xs font-medium whitespace-nowrap', {
  variants: {
    variant: {
      default: 'border-transparent bg-primary text-primary-foreground',
      outline: 'border-border text-foreground',
      muted: 'border-transparent bg-muted text-muted-foreground',
      holiday: 'border-transparent bg-holiday-bg text-holiday',
      substitute: 'border-transparent bg-substitute-bg text-substitute',
      temporary: 'border-transparent bg-temporary-bg text-temporary',
      observance: 'border-transparent bg-observance-bg text-observance',
      workday: 'border-transparent bg-workday-bg text-workday',
      official: 'border-transparent bg-observance-bg text-observance',
      expected: 'border-dashed border-primary text-primary',
      warning: 'border-transparent bg-substitute-bg text-substitute',
    },
  },
  defaultVariants: { variant: 'default' },
});

export function Badge({ className, variant, ...props }: React.HTMLAttributes<HTMLSpanElement> & VariantProps<typeof badgeVariants>) {
  return <span className={cn(badgeVariants({ variant }), className)} {...props} />;
}
