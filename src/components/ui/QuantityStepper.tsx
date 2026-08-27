import { useEffect, useState, type ChangeEvent } from 'react';
import { Minus, Plus } from 'lucide-react';
import { cn, clamp } from '@/lib/utils';

export interface QuantityStepperProps {
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
  size?: 'sm' | 'md';
  disabled?: boolean;
  className?: string;
}

const sizes = {
  sm: { wrapper: 'h-9', button: 'h-9 w-9', input: 'w-9 text-sm', icon: 'h-3.5 w-3.5' },
  md: { wrapper: 'h-11', button: 'h-11 w-11', input: 'w-11 text-sm', icon: 'h-4 w-4' },
} as const;

export function QuantityStepper({
  value,
  onChange,
  min = 1,
  max = 99,
  size = 'md',
  disabled = false,
  className,
}: QuantityStepperProps) {
  const s = sizes[size];
  const [draft, setDraft] = useState<string>(String(value));

  useEffect(() => {
    setDraft(String(value));
  }, [value]);

  const commit = (next: number) => {
    const clamped = clamp(Math.round(next), min, max);
    setDraft(String(clamped));
    if (clamped !== value) onChange(clamped);
  };

  const handleInput = (event: ChangeEvent<HTMLInputElement>) => {
    const raw = event.target.value.replace(/[^0-9]/g, '');
    setDraft(raw);
    if (raw === '') return;
    commit(Number(raw));
  };

  const buttonClass = cn(
    'inline-flex items-center justify-center text-muted transition-colors',
    'hover:bg-surface-2 hover:text-text focus-visible:outline-none focus-visible:ring-2',
    'focus-visible:ring-inset focus-visible:ring-brand disabled:pointer-events-none disabled:opacity-40',
    s.button,
  );

  return (
    <div
      className={cn(
        'inline-flex items-center overflow-hidden rounded-xl border border-border bg-surface',
        disabled && 'pointer-events-none opacity-60',
        s.wrapper,
        className,
      )}
    >
      <button
        type="button"
        aria-label="Decrease quantity"
        disabled={disabled || value <= min}
        onClick={() => commit(value - 1)}
        className={buttonClass}
      >
        <Minus className={s.icon} />
      </button>

      <input
        type="text"
        inputMode="numeric"
        aria-label="Quantity"
        value={draft}
        disabled={disabled}
        onChange={handleInput}
        onBlur={() => commit(draft === '' ? min : Number(draft))}
        className={cn(
          'border-x border-border bg-transparent py-0 text-center font-medium text-text',
          'focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-brand',
          s.input,
          s.wrapper,
        )}
      />

      <button
        type="button"
        aria-label="Increase quantity"
        disabled={disabled || value >= max}
        onClick={() => commit(value + 1)}
        className={buttonClass}
      >
        <Plus className={s.icon} />
      </button>
    </div>
  );
}

export default QuantityStepper;
