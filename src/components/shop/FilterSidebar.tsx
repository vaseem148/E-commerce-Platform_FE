import { useMemo, useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { RotateCcw, Search, SlidersHorizontal, X } from 'lucide-react';
import {
  Backdrop,
  Button,
  Checkbox,
  IconButton,
  Input,
  Rating,
  Skeleton,
  Switch,
  useEscapeKey,
  useFocusTrap,
  useLockBodyScroll,
} from '@/components/ui';
import { PriceRangeFilter } from '@/components/shop/PriceRangeFilter';
import {
  RATING_FILTERS,
  countActiveFilters,
  toggleValue,
  type ShopFilters,
} from '@/components/shop/ShopFilters';
import { useReducedMotion } from '@/hooks/useMediaQuery';
import { formatNumber } from '@/lib/format';
import { cn } from '@/lib/utils';
import type { BrandFacet, CategoryFacet } from '@/types';

/** Show the search-within-brands box once the list gets long. */
const BRAND_SEARCH_THRESHOLD = 8;

export interface FilterSidebarProps {
  filters: ShopFilters;
  categories: CategoryFacet[];
  brands: BrandFacet[];
  priceBounds: { min: number; max: number };
  /** Total matching products, shown on the mobile sheet's confirm button. */
  resultCount: number;
  loading?: boolean;
  onChange: (patch: Partial<ShopFilters>) => void;
  onClearAll: () => void;
  className?: string;
}

/* ------------------------------------------------------------------ */
/* Building blocks                                                     */
/* ------------------------------------------------------------------ */

interface FilterGroupProps {
  title: string;
  action?: ReactNode;
  children: ReactNode;
}

function FilterGroup({ title, action, children }: FilterGroupProps) {
  return (
    <section className="border-t border-border py-5 first:border-t-0 first:pt-0">
      <div className="mb-3 flex items-center justify-between gap-3">
        <h3 className="font-display text-sm font-semibold text-text">{title}</h3>
        {action}
      </div>
      {children}
    </section>
  );
}

function ResetLink({ onClick, label }: { onClick: () => void; label: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="rounded text-xs font-semibold text-brand transition-colors hover:text-brand-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-surface"
    >
      {label}
    </button>
  );
}

function OptionSkeleton({ rows = 5 }: { rows?: number }) {
  return (
    <div className="space-y-3">
      {Array.from({ length: rows }).map((_, index) => (
        <div key={index} className="flex items-center gap-2.5">
          <Skeleton className="h-5 w-5 rounded-md" />
          <Skeleton className="h-3.5 flex-1" />
          <Skeleton className="h-3 w-6" />
        </div>
      ))}
    </div>
  );
}

interface CheckRowProps {
  label: string;
  count: number;
  checked: boolean;
  onToggle: () => void;
}

function CheckRow({ label, count, checked, onToggle }: CheckRowProps) {
  return (
    <li className="flex items-start justify-between gap-3">
      <Checkbox
        className="min-w-0 flex-1"
        checked={checked}
        onChange={onToggle}
        label={label}
      />
      <span className="mt-0.5 shrink-0 text-xs font-medium tabular-nums text-muted">
        {formatNumber(count)}
      </span>
    </li>
  );
}

/* ------------------------------------------------------------------ */
/* The filter form itself - shared by the sidebar and the sheet        */
/* ------------------------------------------------------------------ */

function FilterPanel({
  filters,
  categories,
  brands,
  priceBounds,
  loading = false,
  onChange,
}: Omit<FilterSidebarProps, 'onClearAll' | 'className' | 'resultCount'>) {
  const [brandQuery, setBrandQuery] = useState('');

  const visibleBrands = useMemo(() => {
    const needle = brandQuery.trim().toLowerCase();
    if (!needle) return brands;
    return brands.filter((brand) => brand.name.toLowerCase().includes(needle));
  }, [brands, brandQuery]);

  const showBrandSearch = brands.length > BRAND_SEARCH_THRESHOLD;
  const priceActive = filters.minPrice !== null || filters.maxPrice !== null;

  return (
    <div>
      {/* -------- categories -------- */}
      <FilterGroup
        title="Category"
        action={
          filters.categories.length > 0 ? (
            <ResetLink label="Reset" onClick={() => onChange({ categories: [] })} />
          ) : undefined
        }
      >
        {loading && categories.length === 0 ? (
          <OptionSkeleton rows={5} />
        ) : categories.length === 0 ? (
          <p className="text-sm text-muted">No categories available.</p>
        ) : (
          <ul className="max-h-64 space-y-2.5 overflow-y-auto pr-1">
            {categories.map((category) => (
              <CheckRow
                key={category.slug}
                label={category.name}
                count={category.count}
                checked={filters.categories.includes(category.slug)}
                onToggle={() =>
                  onChange({ categories: toggleValue(filters.categories, category.slug) })
                }
              />
            ))}
          </ul>
        )}
      </FilterGroup>

      {/* -------- brands -------- */}
      <FilterGroup
        title="Brand"
        action={
          filters.brands.length > 0 ? (
            <ResetLink label="Reset" onClick={() => onChange({ brands: [] })} />
          ) : undefined
        }
      >
        {showBrandSearch && (
          <div className="mb-3">
            <Input
              type="search"
              value={brandQuery}
              onChange={(event) => setBrandQuery(event.target.value)}
              placeholder="Search brands"
              aria-label="Search within brands"
              leftIcon={<Search />}
              className="h-9 text-sm"
            />
          </div>
        )}

        {loading && brands.length === 0 ? (
          <OptionSkeleton rows={6} />
        ) : visibleBrands.length === 0 ? (
          <p className="text-sm text-muted">
            {brandQuery ? `No brands match "${brandQuery}".` : 'No brands available.'}
          </p>
        ) : (
          <ul className="max-h-64 space-y-2.5 overflow-y-auto pr-1">
            {visibleBrands.map((brand) => (
              <CheckRow
                key={brand.name}
                label={brand.name}
                count={brand.count}
                checked={filters.brands.includes(brand.name)}
                onToggle={() => onChange({ brands: toggleValue(filters.brands, brand.name) })}
              />
            ))}
          </ul>
        )}
      </FilterGroup>

      {/* -------- price -------- */}
      <FilterGroup
        title="Price"
        action={
          priceActive ? (
            <ResetLink
              label="Reset"
              onClick={() => onChange({ minPrice: null, maxPrice: null })}
            />
          ) : undefined
        }
      >
        {loading && priceBounds.max <= priceBounds.min ? (
          <div className="space-y-3">
            <Skeleton className="h-1.5 w-full" />
            <div className="flex justify-between gap-3">
              <Skeleton className="h-6 w-20" />
              <Skeleton className="h-6 w-20" />
            </div>
          </div>
        ) : (
          <PriceRangeFilter
            min={priceBounds.min}
            max={priceBounds.max}
            value={[filters.minPrice, filters.maxPrice]}
            onChange={(minPrice, maxPrice) => onChange({ minPrice, maxPrice })}
          />
        )}
      </FilterGroup>

      {/* -------- rating -------- */}
      <FilterGroup
        title="Customer rating"
        action={
          filters.minRating !== null ? (
            <ResetLink label="Reset" onClick={() => onChange({ minRating: null })} />
          ) : undefined
        }
      >
        <ul className="space-y-1">
          {RATING_FILTERS.map((stars) => {
            const active = filters.minRating === stars;
            return (
              <li key={stars}>
                <button
                  type="button"
                  aria-pressed={active}
                  aria-label={`${stars} stars and up`}
                  onClick={() => onChange({ minRating: active ? null : stars })}
                  className={cn(
                    'flex w-full items-center gap-2.5 rounded-xl px-2 py-1.5 text-left transition-colors',
                    'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand',
                    'focus-visible:ring-offset-2 focus-visible:ring-offset-surface',
                    active
                      ? 'bg-brand/10 ring-1 ring-inset ring-brand/25'
                      : 'hover:bg-surface-2',
                  )}
                >
                  <Rating value={stars} size="sm" />
                  <span
                    className={cn(
                      'text-sm',
                      active ? 'font-semibold text-brand' : 'text-muted',
                    )}
                  >
                    &amp; up
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </FilterGroup>

      {/* -------- availability -------- */}
      <FilterGroup title="Availability">
        <div className="space-y-3.5">
          <Switch
            checked={filters.inStock}
            onChange={(inStock) => onChange({ inStock })}
            label="In stock only"
            description="Hide items we have run out of"
          />
          <Switch
            checked={filters.onSale}
            onChange={(onSale) => onChange({ onSale })}
            label="On sale"
            description="Only discounted products"
          />
        </div>
      </FilterGroup>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Mobile bottom sheet                                                 */
/* ------------------------------------------------------------------ */

interface FilterSheetProps {
  open: boolean;
  onClose: () => void;
  children: ReactNode;
  footer: ReactNode;
}

function FilterSheet({ open, onClose, children, footer }: FilterSheetProps) {
  const panelRef = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotion();

  useLockBodyScroll(open);
  useEscapeKey(open, onClose);
  useFocusTrap(open, panelRef);

  if (typeof document === 'undefined') return null;

  return createPortal(
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <Backdrop onClick={onClose} />

          <motion.div
            ref={panelRef}
            role="dialog"
            aria-modal="true"
            aria-label="Filters"
            tabIndex={-1}
            initial={reducedMotion ? { opacity: 0 } : { y: '100%' }}
            animate={reducedMotion ? { opacity: 1 } : { y: 0 }}
            exit={reducedMotion ? { opacity: 0 } : { y: '100%' }}
            transition={
              reducedMotion
                ? { duration: 0.15 }
                : { type: 'spring', damping: 34, stiffness: 340, mass: 0.85 }
            }
            className="absolute inset-x-0 bottom-0 z-50 flex max-h-[88vh] flex-col rounded-t-3xl border-t border-border bg-surface shadow-lift outline-none"
          >
            <div className="relative flex items-center justify-between gap-4 border-b border-border px-5 pb-4 pt-5">
              <span
                aria-hidden="true"
                className="absolute left-1/2 top-2 h-1 w-10 -translate-x-1/2 rounded-full bg-border"
              />
              <h2 className="font-display text-base font-semibold text-text">Filters</h2>
              <IconButton label="Close filters" size="sm" onClick={onClose}>
                <X />
              </IconButton>
            </div>

            <div className="flex-1 overflow-y-auto overscroll-contain px-5 py-4">{children}</div>

            <div className="border-t border-border bg-surface px-5 py-4">{footer}</div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>,
    document.body,
  );
}

/* ------------------------------------------------------------------ */
/* Public component                                                    */
/* ------------------------------------------------------------------ */

/**
 * Catalog refinements. Sticky rail from `lg` up; below that a "Filters"
 * button that opens the same controls in a bottom sheet.
 */
export function FilterSidebar({
  filters,
  categories,
  brands,
  priceBounds,
  resultCount,
  loading = false,
  onChange,
  onClearAll,
  className,
}: FilterSidebarProps) {
  const [sheetOpen, setSheetOpen] = useState(false);
  const activeCount = countActiveFilters(filters);

  const panel = (
    <FilterPanel
      filters={filters}
      categories={categories}
      brands={brands}
      priceBounds={priceBounds}
      loading={loading}
      onChange={onChange}
    />
  );

  return (
    <>
      {/* ---------- desktop rail ---------- */}
      <aside
        aria-label="Product filters"
        className={cn('hidden w-72 shrink-0 lg:block', className)}
      >
        <div className="sticky top-24 max-h-[calc(100vh-7.5rem)] overflow-y-auto rounded-2xl border border-border bg-surface p-5 shadow-soft">
          <div className="mb-4 flex items-center justify-between gap-3">
            <h2 className="font-display text-base font-semibold text-text">
              Filters
              {activeCount > 0 && (
                <span className="ml-2 inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-brand px-1.5 text-xs font-bold text-white">
                  {activeCount}
                </span>
              )}
            </h2>
            {activeCount > 0 && <ResetLink label="Clear all" onClick={onClearAll} />}
          </div>

          {panel}
        </div>
      </aside>

      {/* ---------- mobile trigger ---------- */}
      <div className="lg:hidden">
        <Button
          variant="outline"
          fullWidth
          onClick={() => setSheetOpen(true)}
          leftIcon={<SlidersHorizontal className="h-4 w-4" />}
          aria-haspopup="dialog"
          aria-expanded={sheetOpen}
        >
          Filters
          {activeCount > 0 && (
            <span className="ml-1 inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-brand px-1.5 text-xs font-bold text-white">
              {activeCount}
            </span>
          )}
        </Button>
      </div>

      {/* ---------- mobile sheet ---------- */}
      <FilterSheet
        open={sheetOpen}
        onClose={() => setSheetOpen(false)}
        footer={
          <div className="flex items-center gap-3">
            <Button
              variant="ghost"
              onClick={onClearAll}
              disabled={activeCount === 0}
              leftIcon={<RotateCcw className="h-4 w-4" />}
            >
              Clear all
            </Button>
            <Button className="flex-1" onClick={() => setSheetOpen(false)}>
              {loading
                ? 'Show results'
                : `Show ${formatNumber(resultCount)} ${resultCount === 1 ? 'result' : 'results'}`}
            </Button>
          </div>
        }
      >
        {panel}
      </FilterSheet>
    </>
  );
}

export default FilterSidebar;
