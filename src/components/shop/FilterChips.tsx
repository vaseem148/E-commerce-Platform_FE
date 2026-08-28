import { AnimatePresence, motion } from 'framer-motion';
import { X } from 'lucide-react';
import { hasAnyFilter, type ShopFilters } from '@/components/shop/ShopFilters';
import { useReducedMotion } from '@/hooks/useMediaQuery';
import { formatPrice } from '@/lib/format';
import { cn } from '@/lib/utils';

export interface FilterChipsProps {
  filters: ShopFilters;
  /** Category slug to display name, so chips read "Electronics" not "electronics". */
  categoryLabels: Record<string, string>;
  onChange: (patch: Partial<ShopFilters>) => void;
  onClearAll: () => void;
  className?: string;
}

interface Chip {
  key: string;
  /** What the chip removes, announced to screen readers. */
  label: string;
  group: string;
  patch: Partial<ShopFilters>;
}

function priceLabel(min: number | null, max: number | null): string {
  if (min !== null && max !== null) return `${formatPrice(min)} - ${formatPrice(max)}`;
  if (min !== null) return `From ${formatPrice(min)}`;
  return `Up to ${formatPrice(max ?? 0)}`;
}

function buildChips(filters: ShopFilters, categoryLabels: Record<string, string>): Chip[] {
  const chips: Chip[] = [];

  if (filters.search) {
    chips.push({
      key: `search:${filters.search}`,
      label: `"${filters.search}"`,
      group: 'Search',
      patch: { search: '' },
    });
  }

  filters.categories.forEach((slug) => {
    chips.push({
      key: `category:${slug}`,
      label: categoryLabels[slug] ?? slug,
      group: 'Category',
      patch: { categories: filters.categories.filter((entry) => entry !== slug) },
    });
  });

  filters.brands.forEach((brand) => {
    chips.push({
      key: `brand:${brand}`,
      label: brand,
      group: 'Brand',
      patch: { brands: filters.brands.filter((entry) => entry !== brand) },
    });
  });

  if (filters.minPrice !== null || filters.maxPrice !== null) {
    chips.push({
      key: 'price',
      label: priceLabel(filters.minPrice, filters.maxPrice),
      group: 'Price',
      patch: { minPrice: null, maxPrice: null },
    });
  }

  if (filters.minRating !== null) {
    chips.push({
      key: `rating:${filters.minRating}`,
      label: `${filters.minRating} stars & up`,
      group: 'Rating',
      patch: { minRating: null },
    });
  }

  if (filters.inStock) {
    chips.push({
      key: 'in-stock',
      label: 'In stock only',
      group: 'Availability',
      patch: { inStock: false },
    });
  }

  if (filters.onSale) {
    chips.push({
      key: 'on-sale',
      label: 'On sale',
      group: 'Availability',
      patch: { onSale: false },
    });
  }

  return chips;
}

/** One removable chip per active refinement, plus a "Clear all" escape hatch. */
export function FilterChips({
  filters,
  categoryLabels,
  onChange,
  onClearAll,
  className,
}: FilterChipsProps) {
  const reducedMotion = useReducedMotion();
  const chips = buildChips(filters, categoryLabels);

  if (!hasAnyFilter(filters) || chips.length === 0) return null;

  return (
    <div
      className={cn('flex flex-wrap items-center gap-2', className)}
      role="group"
      aria-label="Active filters"
    >
      <AnimatePresence initial={false}>
        {chips.map((chip) => (
          <motion.button
            key={chip.key}
            type="button"
            layout={!reducedMotion}
            initial={reducedMotion ? false : { opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={reducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.9 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            onClick={() => onChange(chip.patch)}
            aria-label={`Remove ${chip.group} filter ${chip.label}`}
            className={cn(
              'group inline-flex max-w-full items-center gap-1.5 rounded-full border border-border',
              'bg-surface py-1.5 pl-3 pr-2 text-xs font-medium text-text shadow-sm transition-colors',
              'hover:border-brand/50 hover:bg-brand/5',
              'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand',
              'focus-visible:ring-offset-2 focus-visible:ring-offset-bg',
            )}
          >
            <span className="text-muted">{chip.group}:</span>
            <span className="truncate">{chip.label}</span>
            <X
              aria-hidden="true"
              className="h-3.5 w-3.5 shrink-0 text-muted transition-colors group-hover:text-brand"
            />
          </motion.button>
        ))}
      </AnimatePresence>

      <button
        type="button"
        onClick={onClearAll}
        className="ml-1 rounded-lg px-2 py-1 text-xs font-semibold text-brand transition-colors hover:text-brand-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-bg"
      >
        Clear all
      </button>
    </div>
  );
}

export default FilterChips;
