import { ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface PaginationProps {
  page: number;
  pages: number;
  onChange: (page: number) => void;
  className?: string;
}

/** Windowed page list with ellipses: 1 ... 4 5 6 ... 20 */
function buildRange(page: number, pages: number): (number | 'gap')[] {
  if (pages <= 7) return Array.from({ length: pages }, (_, i) => i + 1);

  const range: (number | 'gap')[] = [1];
  const start = Math.max(2, page - 1);
  const end = Math.min(pages - 1, page + 1);

  if (start > 2) range.push('gap');
  for (let i = start; i <= end; i += 1) range.push(i);
  if (end < pages - 1) range.push('gap');

  range.push(pages);
  return range;
}

export function Pagination({ page, pages, onChange, className }: PaginationProps) {
  if (pages <= 1) return null;

  const range = buildRange(page, pages);
  const go = (next: number) => {
    if (next < 1 || next > pages || next === page) return;
    onChange(next);
  };

  const arrowClass =
    'inline-flex h-9 w-9 items-center justify-center rounded-xl border border-border bg-surface text-muted ' +
    'transition-colors hover:border-brand/50 hover:text-brand focus-visible:outline-none focus-visible:ring-2 ' +
    'focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-bg ' +
    'disabled:pointer-events-none disabled:opacity-40';

  return (
    <nav aria-label="Pagination" className={cn('flex items-center justify-center gap-1.5', className)}>
      <button
        type="button"
        aria-label="Previous page"
        disabled={page <= 1}
        onClick={() => go(page - 1)}
        className={arrowClass}
      >
        <ChevronLeft className="h-4 w-4" />
      </button>

      {range.map((entry, index) =>
        entry === 'gap' ? (
          <span
            key={`gap-${index}`}
            aria-hidden="true"
            className="px-1.5 text-sm text-muted"
          >
            ...
          </span>
        ) : (
          <button
            key={entry}
            type="button"
            aria-label={`Page ${entry}`}
            aria-current={entry === page ? 'page' : undefined}
            onClick={() => go(entry)}
            className={cn(
              'inline-flex h-9 min-w-9 items-center justify-center rounded-xl px-3 text-sm font-medium transition-all',
              'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-bg',
              entry === page
                ? 'bg-brand-gradient text-white shadow-soft'
                : 'border border-border bg-surface text-text hover:border-brand/50 hover:text-brand',
            )}
          >
            {entry}
          </button>
        ),
      )}

      <button
        type="button"
        aria-label="Next page"
        disabled={page >= pages}
        onClick={() => go(page + 1)}
        className={arrowClass}
      >
        <ChevronRight className="h-4 w-4" />
      </button>
    </nav>
  );
}

export default Pagination;
