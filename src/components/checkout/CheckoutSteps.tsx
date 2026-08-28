import { Check } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface CheckoutStep {
  id: string;
  label: string;
  description?: string;
}

export interface CheckoutStepsProps {
  steps: CheckoutStep[];
  /** Zero-based index of the active step. */
  current: number;
  /** Provided when the user is allowed to jump back to a completed step. */
  onStepSelect?: (index: number) => void;
  className?: string;
}

/** Numbered progress indicator across the address / payment / review flow. */
export function CheckoutSteps({ steps, current, onStepSelect, className }: CheckoutStepsProps) {
  return (
    <nav aria-label="Checkout progress" className={className}>
      <ol className="flex items-start">
        {steps.map((step, index) => {
          const complete = index < current;
          const active = index === current;
          const interactive = complete && Boolean(onStepSelect);

          const marker = (
            <span
              aria-hidden="true"
              className={cn(
                'flex h-9 w-9 shrink-0 items-center justify-center rounded-full border text-sm font-semibold transition-all duration-300 ease-spring sm:h-10 sm:w-10',
                complete && 'border-transparent bg-brand-gradient text-white shadow-soft',
                active && 'border-brand bg-brand/10 text-brand ring-4 ring-brand/15',
                !complete && !active && 'border-border bg-surface text-muted',
              )}
            >
              {complete ? <Check className="h-4 w-4" strokeWidth={3} /> : index + 1}
            </span>
          );

          const caption = (
            <span className="mt-2 block max-w-[7.5rem] text-center sm:max-w-none sm:text-left">
              <span
                className={cn(
                  'block text-xs font-semibold sm:text-sm',
                  active ? 'text-text' : complete ? 'text-brand' : 'text-muted',
                )}
              >
                {step.label}
              </span>
              {step.description && (
                <span className="mt-0.5 hidden text-xs text-muted sm:block">
                  {step.description}
                </span>
              )}
            </span>
          );

          return (
            <li
              key={step.id}
              className={cn('flex min-w-0 flex-1 items-start', index === steps.length - 1 && 'flex-none')}
              aria-current={active ? 'step' : undefined}
            >
              <div className="flex min-w-0 flex-col items-center sm:flex-row sm:items-start sm:gap-3">
                {interactive ? (
                  <button
                    type="button"
                    onClick={() => onStepSelect?.(index)}
                    className="flex flex-col items-center rounded-xl px-1 py-1 transition-opacity hover:opacity-80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-bg sm:flex-row sm:items-start sm:gap-3"
                  >
                    {marker}
                    <span className="sr-only">Go back to</span>
                    {caption}
                  </button>
                ) : (
                  <div className="flex flex-col items-center px-1 py-1 sm:flex-row sm:items-start sm:gap-3">
                    {marker}
                    {caption}
                  </div>
                )}
              </div>

              {index < steps.length - 1 && (
                <span
                  aria-hidden="true"
                  className={cn(
                    'mx-2 mt-4 h-0.5 min-w-[1rem] flex-1 rounded-full transition-colors duration-300 sm:mt-5 sm:mx-4',
                    complete ? 'bg-brand' : 'bg-border',
                  )}
                />
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

export default CheckoutSteps;
