import { useId } from 'react';
import { cn } from '@/lib/utils';

export interface SwitchProps {
  checked: boolean;
  onChange: (value: boolean) => void;
  label?: string;
  description?: string;
  disabled?: boolean;
  className?: string;
}

export function Switch({
  checked,
  onChange,
  label,
  description,
  disabled = false,
  className,
}: SwitchProps) {
  const labelId = useId();

  return (
    <div className={cn('flex items-center gap-3', disabled && 'opacity-60', className)}>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-labelledby={label ? labelId : undefined}
        aria-label={label ? undefined : 'Toggle'}
        disabled={disabled}
        onClick={() => onChange(!checked)}
        className={cn(
          'relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors duration-200',
          'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand',
          'focus-visible:ring-offset-2 focus-visible:ring-offset-bg disabled:cursor-not-allowed',
          checked ? 'bg-brand' : 'bg-border',
        )}
      >
        <span
          aria-hidden="true"
          className={cn(
            'inline-block h-5 w-5 transform rounded-full bg-white shadow transition-transform duration-200 ease-spring',
            checked ? 'translate-x-[1.375rem]' : 'translate-x-0.5',
          )}
        />
      </button>

      {(label || description) && (
        <span className="flex min-w-0 flex-col">
          {label && (
            <span
              id={labelId}
              onClick={() => !disabled && onChange(!checked)}
              className={cn('text-sm font-medium text-text', !disabled && 'cursor-pointer')}
            >
              {label}
            </span>
          )}
          {description && <span className="text-xs text-muted">{description}</span>}
        </span>
      )}
    </div>
  );
}

export default Switch;
