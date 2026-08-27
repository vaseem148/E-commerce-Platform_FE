import { forwardRef, useId, type TextareaHTMLAttributes } from 'react';
import { cn } from '@/lib/utils';

export interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(function Textarea(
  { label, error, className, id, rows = 4, ...props },
  ref,
) {
  const generatedId = useId();
  const textareaId = id ?? generatedId;

  return (
    <div className="w-full">
      {label && (
        <label htmlFor={textareaId} className="mb-1.5 block text-sm font-medium text-text">
          {label}
          {props.required && <span className="ml-0.5 text-danger">*</span>}
        </label>
      )}

      <textarea
        ref={ref}
        id={textareaId}
        rows={rows}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${textareaId}-error` : undefined}
        className={cn(
          'w-full resize-y rounded-xl border bg-surface px-3.5 py-2.5 text-sm text-text shadow-sm',
          'transition-all duration-200 placeholder:text-muted/70 focus:outline-none',
          'focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-bg',
          'disabled:cursor-not-allowed disabled:bg-surface-2 disabled:opacity-60',
          error
            ? 'border-danger/60 focus-visible:ring-danger'
            : 'border-border hover:border-brand/40 focus:border-brand focus-visible:ring-brand',
          className,
        )}
        {...props}
      />

      {error && (
        <p id={`${textareaId}-error`} role="alert" className="mt-1.5 text-xs font-medium text-danger">
          {error}
        </p>
      )}
    </div>
  );
});

export default Textarea;
