import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from 'react';
import { cn } from '@/lib/utils';
import { Spinner } from './Spinner';

export type ButtonVariant =
  | 'primary'
  | 'secondary'
  | 'outline'
  | 'ghost'
  | 'danger'
  | 'accent';

export type ButtonSize = 'sm' | 'md' | 'lg' | 'icon';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  fullWidth?: boolean;
  leftIcon?: ReactNode;
  rightIcon?: ReactNode;
}

const base =
  'relative inline-flex select-none items-center justify-center gap-2 whitespace-nowrap rounded-xl font-medium ' +
  'transition-all duration-200 ease-spring focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand ' +
  'focus-visible:ring-offset-2 focus-visible:ring-offset-bg active:translate-y-px ' +
  'disabled:pointer-events-none disabled:opacity-50';

const variants: Record<ButtonVariant, string> = {
  primary:
    'bg-brand-gradient text-white shadow-soft hover:shadow-lift hover:brightness-110 ' +
    'disabled:shadow-none',
  secondary:
    'bg-surface-2 text-text border border-border hover:bg-surface-2/70 hover:border-brand/40',
  outline:
    'border border-border bg-transparent text-text hover:border-brand/60 hover:bg-brand/5 hover:text-brand',
  ghost: 'bg-transparent text-muted hover:bg-surface-2 hover:text-text',
  danger: 'bg-danger text-white shadow-soft hover:brightness-110 hover:shadow-lift',
  accent: 'bg-accent text-[rgb(28,20,0)] shadow-soft hover:brightness-105 hover:shadow-lift',
};

const sizes: Record<ButtonSize, string> = {
  sm: 'h-9 px-3.5 text-sm',
  md: 'h-11 px-5 text-sm',
  lg: 'h-[3.25rem] px-7 text-base',
  icon: 'h-11 w-11 p-0',
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  {
    variant = 'primary',
    size = 'md',
    loading = false,
    fullWidth = false,
    leftIcon,
    rightIcon,
    className,
    children,
    disabled,
    type = 'button',
    ...props
  },
  ref,
) {
  return (
    <button
      ref={ref}
      type={type}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={cn(base, variants[variant], sizes[size], fullWidth && 'w-full', className)}
      {...props}
    >
      {loading && (
        <Spinner
          size={size === 'lg' ? 'md' : 'sm'}
          className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2"
          label="Working"
        />
      )}
      <span
        className={cn(
          'inline-flex items-center justify-center gap-2',
          loading && 'invisible',
        )}
      >
        {leftIcon}
        {children}
        {rightIcon}
      </span>
    </button>
  );
});

export default Button;
