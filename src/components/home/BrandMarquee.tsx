import { useMemo } from 'react';
import { Skeleton } from '@/components/ui';
import { useFeaturedProducts } from '@/hooks/useProducts';

/** Enough entries that the strip stays full on an ultra-wide monitor. */
const MIN_ENTRIES = 10;

const MASK =
  '[mask-image:linear-gradient(to_right,transparent,black_9%,black_91%,transparent)] ' +
  '[-webkit-mask-image:linear-gradient(to_right,transparent,black_9%,black_91%,transparent)]';

function BrandRow({ brands, duplicate }: { brands: string[]; duplicate?: boolean }) {
  return (
    <ul
      aria-hidden={duplicate ? true : undefined}
      className="flex shrink-0 items-center gap-10 pr-10 sm:gap-16 sm:pr-16"
    >
      {brands.map((brand, index) => (
        <li
          key={`${brand}-${index}`}
          className="whitespace-nowrap font-display text-lg font-semibold tracking-tight text-muted transition-colors duration-200 hover:text-text sm:text-xl"
        >
          {brand}
        </li>
      ))}
    </ul>
  );
}

/**
 * Infinite brand strip built from the brands that actually appear in the
 * featured catalogue. Purely decorative: it shares its query with
 * FeaturedProducts, so a failed or empty fetch is reported there and this band
 * simply steps aside rather than stacking a second error on the page.
 */
export function BrandMarquee() {
  const { data, isLoading, isError } = useFeaturedProducts(8);

  const brands = useMemo(() => {
    const unique = Array.from(
      new Set((data ?? []).map((product) => product.brand.trim()).filter(Boolean)),
    );
    if (unique.length === 0) return [];

    const filled: string[] = [];
    while (filled.length < MIN_ENTRIES) filled.push(...unique);
    return filled;
  }, [data]);

  if (isError || (!isLoading && brands.length === 0)) return null;

  return (
    <section aria-label="Brands stocked on Nexa" className="border-y border-border bg-surface/50">
      <div className="py-8 sm:py-10">
        <p className="container-page mb-5 text-center text-[0.6875rem] font-semibold uppercase tracking-[0.22em] text-muted">
          Stocking the labels people ask for
        </p>

        {isLoading ? (
          <div className="container-page flex items-center justify-center gap-10 overflow-hidden sm:gap-16">
            {Array.from({ length: 6 }).map((_, index) => (
              <Skeleton key={index} className="h-6 w-24 shrink-0 rounded-lg sm:w-32" />
            ))}
          </div>
        ) : (
          <div className={`relative overflow-hidden ${MASK}`}>
            <div className="flex w-max animate-marquee items-center hover:[animation-play-state:paused] motion-reduce:animate-none">
              <BrandRow brands={brands} />
              <BrandRow brands={brands} duplicate />
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

export default BrandMarquee;
