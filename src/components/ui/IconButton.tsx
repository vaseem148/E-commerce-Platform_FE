import { forwardRef, type ButtonHTMLAttributes } from 'react';
import { cn } from '@/lib/utils';

export type IconButtonSize = 'sm' | 'md' | 'lg';
export type IconButtonVariant = 'ghost' | 'outline' | 'solid';

export interface IconButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  /** Required: becomes the aria-label for screen readers. */
  label: string;
  size?: IconButtonSize;
  variant?: IconButtonVariant;
}

const sizes: Record<IconButtonSize, string> = {
  sm: 'h-8 w-8 [&_svg]:h-4 [&_svg]:w-4',
  md: 'h-10 w-10 [&_svg]:h-[1.15rem] [&_svg]:w-[1.15rem]',
  lg: 'h-12 w-12 [&_svg]:h-5 [&_svg]:w-5',
};

const variants: Record<IconButtonVariant, string> = {
  ghost: 'text-muted hover:bg-surface-2 hover:text-text',
  outline: 'border border-border text-text hover:border-brand/60 hover:bg-brand/5 hover:text-brand',
  solid: 'bg-brand-gradient text-white shadow-soft hover:shadow-lift hover:brightness-110',
};

export const IconButton = forwardRef<HTMLButtonElement, IconButtonProps>(function IconButton(
  { label, size = 'md', variant = 'ghost', className, children, type = 'button', ...props },
  ref,
) {
  return (
    <button
      ref={ref}
      type={type}
      aria-label={label}
      title={label}
      className={cn(
        'inline-flex shrink-0 items-center justify-center rounded-xl transition-all duration-200 ease-spring',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2',
        'focus-visible:ring-offset-bg active:scale-95 disabled:pointer-events-none disabled:opacity-50',
        sizes[size],
        variants[variant],
        className,
      )}
      {...props}
    >
      {children}
    </button>
  );
});

export default IconButton;
