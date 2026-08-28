import { useMemo } from 'react';
import { cn } from '@/lib/utils';

export interface PasswordStrengthProps {
  value: string;
  className?: string;
}

interface StrengthMeta {
  score: number;
  label: string;
  bar: string;
  text: string;
  hint: string;
}

const LEVELS: StrengthMeta[] = [
  {
    score: 0,
    label: 'Too short',
    bar: 'bg-danger',
    text: 'text-danger',
    hint: 'Use at least 8 characters.',
  },
  {
    score: 1,
    label: 'Weak',
    bar: 'bg-danger',
    text: 'text-danger',
    hint: 'Add an uppercase letter or a number.',
  },
  {
    score: 2,
    label: 'Fair',
    bar: 'bg-warning',
    text: 'text-warning',
    hint: 'Mix in numbers and a symbol.',
  },
  {
    score: 3,
    label: 'Good',
    bar: 'bg-brand',
    text: 'text-brand',
    hint: 'Almost there - a symbol makes it stronger.',
  },
  {
    score: 4,
    label: 'Strong',
    bar: 'bg-success',
    text: 'text-success',
    hint: 'Great password.',
  },
];

/** 0-4 score from length and character variety. */
export function scorePassword(value: string): number {
  if (value.length < 8) return 0;

  let score = 1;
  if (/[a-z]/.test(value) && /[A-Z]/.test(value)) score += 1;
  if (/\d/.test(value)) score += 1;
  if (/[^A-Za-z0-9]/.test(value)) score += 1;
  if (value.length >= 14 && score < 4) score += 1;

  return Math.min(score, 4);
}

/** Four-segment strength meter with a text label (never colour alone). */
export function PasswordStrength({ value, className }: PasswordStrengthProps) {
  const meta = useMemo(() => LEVELS[scorePassword(value)] ?? LEVELS[0]!, [value]);

  if (!value) return null;

  return (
    <div className={cn('mt-2.5', className)}>
      <div className="flex items-center gap-1.5" aria-hidden="true">
        {[1, 2, 3, 4].map((segment) => (
          <span
            key={segment}
            className={cn(
              'h-1.5 flex-1 rounded-full transition-colors duration-300',
              segment <= meta.score ? meta.bar : 'bg-border',
            )}
          />
        ))}
      </div>

      <p aria-live="polite" className="mt-1.5 text-xs text-muted">
        <span className={cn('font-semibold', meta.text)}>{meta.label}</span>
        <span className="mx-1.5 text-border" aria-hidden="true">
          |
        </span>
        {meta.hint}
      </p>
    </div>
  );
}

export default PasswordStrength;
