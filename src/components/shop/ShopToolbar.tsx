import { useEffect, useRef, useState, type ChangeEvent } from 'react';
import { LayoutGrid, Loader2, Rows3, Search, X } from 'lucide-react';
import { Input, Select } from '@/components/ui';
import type { ShopView } from '@/components/shop/ShopFilters';
import { useDebounce } from '@/hooks/useDebounce';
import { SORT_OPTIONS } from '@/lib/constants';
import { formatNumber } from '@/lib/format';
import { cn } from '@/lib/utils';
import type { SortOption } from '@/types';

export interface ShopToolbarProps {
  /** Total matches across every page. */
  total: number;
  page: number;
  pageSize: number;
  /** How many items this page actually returned. */
  itemCount: number;
  search: string;
  sort: SortOption;
  view: ShopView;
  /** True while a request is in flight - shows a quiet inline indicator. */
  busy?: boolean;
  onSearchChange: (value: string) => void;
  onSortChange: (value: SortOption) => void;
  onViewChange: (value: ShopView) => void;
  className?: string;
}

function isSortOption(value: string): value is SortOption {
  return SORT_OPTIONS.some((option) => option.value === value);
}

/** Result count, debounced search, sort and the grid/list switch. */
export function ShopToolbar({
  total,
  page,
  pageSize,
  itemCount,
  search,
  sort,
  view,
  busy = false,
  onSearchChange,
  onSortChange,
  onViewChange,
  className,
}: ShopToolbarProps) {
  const [draft, setDraft] = useState(search);

  const latest = useRef({ search, onSearchChange });
  latest.current = { search, onSearchChange };

  /* Re-seed when the URL changes underneath us (chips, clear all, back button). */
  useEffect(() => {
    setDraft(search);
  }, [search]);

  const debouncedDraft = useDebounce(draft, 300);

  useEffect(() => {
    const { search: current, onSearchChange: emit } = latest.current;
    const next = debouncedDraft.trim();
    if (next === current) return;
    emit(next);
  }, [debouncedDraft]);

  const from = total === 0 ? 0 : (page - 1) * pageSize + 1;
  const to = total === 0 ? 0 : (page - 1) * pageSize + itemCount;

  const handleSort = (event: ChangeEvent<HTMLSelectElement>) => {
    const next = event.target.value;
    if (isSortOption(next)) onSortChange(next);
  };

  const viewButton =
    'inline-flex h-8 w-8 items-center justify-center rounded-lg transition-colors ' +
    'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand ' +
    'focus-visible:ring-offset-2 focus-visible:ring-offset-surface';

  return (
    <div className={cn('flex flex-col gap-4', className)}>
      <div className="flex flex-col gap-3 md:flex-row md:items-center">
        <div className="relative w-full md:max-w-sm">
          <Input
            type="search"
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            placeholder="Search products, brands, tags..."
            aria-label="Search products"
            leftIcon={<Search />}
            className={draft ? 'pr-10' : undefined}
          />
          {draft && (
            <button
              type="button"
              onClick={() => {
                setDraft('');
                onSearchChange('');
              }}
              aria-label="Clear search"
              className="absolute right-2 top-1/2 inline-flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-lg text-muted transition-colors hover:bg-surface-2 hover:text-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        <div className="flex items-center gap-3 md:ml-auto">
          <div className="w-full min-w-0 sm:w-56">
            <Select
              options={SORT_OPTIONS.map((option) => ({
                value: option.value,
                label: option.label,
              }))}
              value={sort}
              onChange={handleSort}
              aria-label="Sort products"
            />
          </div>

          <div
            role="group"
            aria-label="Result layout"
            className="hidden shrink-0 items-center gap-1 rounded-xl border border-border bg-surface p-1 sm:flex"
          >
            <button
              type="button"
              onClick={() => onViewChange('grid')}
              aria-label="Grid view"
              aria-pressed={view === 'grid'}
              className={cn(
                viewButton,
                view === 'grid'
                  ? 'bg-brand/12 text-brand'
                  : 'text-muted hover:bg-surface-2 hover:text-text',
              )}
            >
              <LayoutGrid className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => onViewChange('list')}
              aria-label="List view"
              aria-pressed={view === 'list'}
              className={cn(
                viewButton,
                view === 'list'
                  ? 'bg-brand/12 text-brand'
                  : 'text-muted hover:bg-surface-2 hover:text-text',
              )}
            >
              <Rows3 className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      <p className="flex items-center gap-2 text-sm text-muted" aria-live="polite">
        {busy && (
          <Loader2 aria-hidden="true" className="h-3.5 w-3.5 animate-spin text-brand" />
        )}
        {busy && total === 0 ? (
          <span>Loading products...</span>
        ) : total === 0 ? (
          <span>No products found</span>
        ) : (
          <span>
            Showing{' '}
            <span className="font-semibold text-text">
              {formatNumber(from)}-{formatNumber(to)}
            </span>{' '}
            of <span className="font-semibold text-text">{formatNumber(total)}</span>{' '}
            {total === 1 ? 'product' : 'products'}
          </span>
        )}
      </p>
    </div>
  );
}

export default ShopToolbar;
