import { cn } from '@/lib/utils/cn';

/** 국기 (flag-icons SVG, MIT) */
export function Flag({ code, className, title }: { code: string; className?: string; title?: string }) {
  return <span className={cn(`fi fi-${code.toLowerCase()} rounded-[2px] shadow-[0_0_0_1px_rgba(0,0,0,0.08)]`, className)} role={title ? 'img' : undefined} aria-label={title} aria-hidden={title ? undefined : true} />;
}
