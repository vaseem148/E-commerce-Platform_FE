import type { HTMLAttributes } from 'react';
import { cn } from '@/lib/utils';

export type BadgeVariant =
  | 'default'
  | 'brand'
  | 'success'
  | 'danger'
  | 'warning'
  | 'accent'
  | 'outline';

export type BadgeSize = 'sm' | 'md';

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant;
  size?: BadgeSize;
}

const variants: Record<BadgeVariant, string> = {
  default: 'bg-surface-2 text-muted ring-1 ring-inset ring-border',
  brand: 'bg-brand/12 text-brand ring-1 ring-inset ring-brand/25',
  success: 'bg-success/12 text-success ring-1 ring-inset ring-success/25',
  danger: 'bg-danger/12 text-danger ring-1 ring-inset ring-danger/25',
  warning: 'bg-warning/14 text-warning ring-1 ring-inset ring-warning/25',
  accent: 'bg-accent/16 text-accent ring-1 ring-inset ring-accent/30',
  outline: 'bg-transparent text-text ring-1 ring-inset ring-border',
};

const sizes: Record<BadgeSize, string> = {
  sm: 'h-5 px-2 text-[0.6875rem]',
  md: 'h-6 px-2.5 text-xs',
};

export function Badge({
  variant = 'default',
  size = 'sm',
  className,
  children,
  ...props
}: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-full font-semibold uppercase tracking-wide',
        '[&_svg]:h-3 [&_svg]:w-3',
        variants[variant],
        sizes[size],
        className,
      )}
      {...props}
    >
      {children}
    </span>
  );
}

export default Badge;
