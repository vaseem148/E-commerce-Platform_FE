import { Pagination } from '@/components/ui';
import { formatNumber } from '@/lib/format';
import { cn } from '@/lib/utils';

export interface PaginationBarProps {
  page: number;
  pages: number;
  total: number;
  pageSize: number;
  onChange: (page: number) => void;
  /** Plural noun for the summary line, e.g. "products". */
  noun: string;
  className?: string;
}

/** "Showing 1-10 of 42 products" plus the page control. */
export function PaginationBar({
  page,
  pages,
  total,
  pageSize,
  onChange,
  noun,
  className,
}: PaginationBarProps) {
  if (total === 0) return null;

  const first = (page - 1) * pageSize + 1;
  const last = Math.min(page * pageSize, total);

  return (
    <div
      className={cn(
        'flex flex-col items-center justify-between gap-4 sm:flex-row',
        className,
      )}
    >
      <p aria-live="polite" className="text-sm text-muted">
        Showing <span className="font-medium text-text">{formatNumber(first)}</span>
        {last > first && (
          <>
            {' '}
            to <span className="font-medium text-text">{formatNumber(last)}</span>
          </>
        )}{' '}
        of <span className="font-medium text-text">{formatNumber(total)}</span> {noun}
      </p>

      <Pagination page={page} pages={pages} onChange={onChange} />
    </div>
  );
}

export default PaginationBar;
