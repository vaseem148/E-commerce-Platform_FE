import { AlertTriangle, RefreshCw } from 'lucide-react';
import { cn } from '@/lib/utils';
import { getErrorMessage } from '@/lib/api';
import { Button } from '@/components/ui';

export interface ErrorStateProps {
  title?: string;
  /** An axios/unknown error, or a ready-made message string. */
  error?: unknown;
  description?: string;
  onRetry?: () => void;
  retryLabel?: string;
  className?: string;
  compact?: boolean;
}

/** Standard failure panel for any data-fetching view. */
export function ErrorState({
  title = 'Something went wrong',
  error,
  description,
  onRetry,
  retryLabel = 'Try again',
  className,
  compact = false,
}: ErrorStateProps) {
  const message = description ?? (error !== undefined ? getErrorMessage(error) : undefined);

  return (
    <div
      role="alert"
      className={cn(
        'flex flex-col items-center justify-center rounded-2xl border border-danger/25 bg-danger/5 text-center',
        compact ? 'px-4 py-8' : 'px-6 py-14',
        className,
      )}
    >
      <div
        aria-hidden="true"
        className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-danger/12 text-danger"
      >
        <AlertTriangle className="h-7 w-7" />
      </div>

      <h3 className="font-display text-lg font-semibold text-text">{title}</h3>

      {message && (
        <p className="mt-1.5 max-w-md text-pretty text-sm leading-relaxed text-muted">{message}</p>
      )}

      {onRetry && (
        <Button
          variant="outline"
          size="sm"
          className="mt-6"
          onClick={onRetry}
          leftIcon={<RefreshCw className="h-4 w-4" />}
        >
          {retryLabel}
        </Button>
      )}
    </div>
  );
}

export default ErrorState;
