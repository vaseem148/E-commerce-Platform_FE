import { forwardRef, useId, type InputHTMLAttributes, type ReactNode } from 'react';
import { Check } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface CheckboxProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> {
  label?: ReactNode;
}

export const Checkbox = forwardRef<HTMLInputElement, CheckboxProps>(function Checkbox(
  { label, className, id, disabled, ...props },
  ref,
) {
  const generatedId = useId();
  const checkboxId = id ?? generatedId;

  return (
    <div className={cn('flex items-start gap-2.5', disabled && 'opacity-60', className)}>
      <span className="relative inline-flex h-5 w-5 shrink-0 items-center justify-center">
        <input
          ref={ref}
          id={checkboxId}
          type="checkbox"
          disabled={disabled}
          className={cn(
            'peer h-5 w-5 cursor-pointer appearance-none rounded-md border border-border bg-surface',
            'transition-all duration-150 checked:border-brand checked:bg-brand',
            'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand',
            'focus-visible:ring-offset-2 focus-visible:ring-offset-bg',
            'hover:border-brand/60 disabled:cursor-not-allowed',
          )}
          {...props}
        />
        <Check
          aria-hidden="true"
          strokeWidth={3.5}
          className="pointer-events-none absolute h-3.5 w-3.5 scale-75 text-white opacity-0 transition-all duration-150 peer-checked:scale-100 peer-checked:opacity-100"
        />
      </span>

      {label && (
        <label
          htmlFor={checkboxId}
          className={cn(
            'select-none text-sm leading-5 text-text',
            disabled ? 'cursor-not-allowed' : 'cursor-pointer',
          )}
        >
          {label}
        </label>
      )}
    </div>
  );
});

export default Checkbox;
