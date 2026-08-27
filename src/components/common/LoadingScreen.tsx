import { cn } from '@/lib/utils';
import { Skeleton } from '@/components/ui';

export interface LoadingScreenProps {
  className?: string;
  /** Set for in-panel use so it does not reserve a full viewport. */
  inline?: boolean;
  label?: string;
}

/**
 * Route-level Suspense fallback. It sketches the shape of a typical page
 * (header, hero band, card grid) instead of showing a bare spinner.
 */
export function LoadingScreen({
  className,
  inline = false,
  label = 'Loading page',
}: LoadingScreenProps) {
  return (
    <div
      role="status"
      aria-busy="true"
      aria-label={label}
      className={cn(
        'mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8',
        inline ? 'py-10' : 'min-h-[70vh] py-12 md:py-16',
        className,
      )}
    >
      <div className="mb-10 space-y-3">
        <Skeleton className="h-4 w-40" />
        <Skeleton className="h-9 w-72 max-w-full" />
        <Skeleton className="h-4 w-full max-w-xl" />
      </div>

      <Skeleton className="mb-10 h-44 w-full rounded-3xl sm:h-56" />

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {Array.from({ length: 8 }).map((_, index) => (
          <div key={index} className="space-y-3">
            <Skeleton className="aspect-square w-full rounded-2xl" />
            <Skeleton className="h-4 w-3/4" />
            <Skeleton className="h-4 w-1/3" />
          </div>
        ))}
      </div>

      <span className="sr-only">{label}</span>
    </div>
  );
}

export default LoadingScreen;
