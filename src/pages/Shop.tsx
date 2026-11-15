import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { PackageSearch } from 'lucide-react';
import { Button, EmptyState, Pagination } from '@/components/ui';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { PageHeader } from '@/components/common/PageHeader';
import { ErrorState } from '@/components/common/ErrorState';
import { FilterSidebar } from '@/components/shop/FilterSidebar';
import { FilterChips } from '@/components/shop/FilterChips';
import { ShopToolbar } from '@/components/shop/ShopToolbar';
import { ProductGrid, ProductGridSkeleton } from '@/components/shop/ProductGrid';
import {
  EMPTY_FILTERS,
  filtersToQuery,
  filtersToSearchParams,
  hasAnyFilter,
  parseFilters,
  type ShopFilters,
} from '@/components/shop/ShopFilters';
import { useCategories, useCategory, useProducts } from '@/hooks/useProducts';
import { APP_NAME, PAGE_SIZE } from '@/lib/constants';
import { prefersReducedMotion } from '@/lib/utils';
import type { BrandFacet, CategoryFacet } from '@/types';

interface PriceBounds {
  min: number;
  max: number;
}

const INITIAL_BOUNDS: PriceBounds = { min: 0, max: 0 };

/**
 * The catalog. Every refinement lives in the query string, so a filtered view
 * can be shared as a link and the back button walks the filter history. The
 * optional :categorySlug route param seeds the category filter.
 */
export function Shop() {
  const { categorySlug } = useParams<{ categorySlug?: string }>();
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();

  const filters = useMemo(
    () => parseFilters(searchParams, categorySlug),
    [searchParams, categorySlug],
  );
  const query = useMemo(() => filtersToQuery(filters), [filters]);

  const { data, error, isLoading, isError, isFetching, isPlaceholderData, refetch } =
    useProducts(query);
  const allCategories = useCategories();
  const routeCategory = useCategory(categorySlug);

  /* ---------------------------------------------------------------- */
  /* Writing filters back to the URL                                   */
  /* ---------------------------------------------------------------- */

  const update = useCallback(
    (patch: Partial<ShopFilters>, resetPage = true) => {
      const next: ShopFilters = { ...filters, ...patch };
      if (resetPage && patch.page === undefined) next.page = 1;

      /* Changing the category selection leaves the /shop/:categorySlug path,
         because that slug is what seeds the filter in the first place. */
      if (categorySlug && patch.categories === undefined) {
        setSearchParams(filtersToSearchParams({ ...next, categories: [] }));
        return;
      }

      const search = filtersToSearchParams(next).toString();
      if (categorySlug) {
        navigate(search ? `/shop?${search}` : '/shop');
        return;
      }
      setSearchParams(filtersToSearchParams(next));
    },
    [categorySlug, filters, navigate, setSearchParams],
  );

  const clearAll = useCallback(() => {
    const search = filtersToSearchParams({
      ...EMPTY_FILTERS,
      sort: filters.sort,
      view: filters.view,
    }).toString();
    navigate(search ? `/shop?${search}` : '/shop');
  }, [filters.sort, filters.view, navigate]);

  const goToPage = useCallback(
    (page: number) => {
      update({ page }, false);
      window.scrollTo({ top: 0, behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
    },
    [update],
  );

  /* Deep links can point past the end of the result set. */
  useEffect(() => {
    if (!data) return;
    if (data.pages > 0 && filters.page > data.pages) update({ page: data.pages }, false);
  }, [data, filters.page, update]);

  /* ---------------------------------------------------------------- */
  /* Facet-derived options                                             */
  /* ---------------------------------------------------------------- */

  const [priceBounds, setPriceBounds] = useState<PriceBounds>(INITIAL_BOUNDS);

  useEffect(() => {
    const facets = data?.facets;
    if (!facets) return;

    const facetMin = Math.floor(facets.price_min);
    const facetMax = Math.ceil(facets.price_max);
    const narrowed = filters.minPrice !== null || filters.maxPrice !== null;

    setPriceBounds((previous) => {
      /* Once a price filter is on, the facets describe the narrowed set - keep
         the bounds we measured while the whole range was visible. */
      if (narrowed && previous.max > previous.min) return previous;

      const min = Math.min(facetMin, filters.minPrice ?? facetMin);
      const max = Math.max(facetMax, filters.maxPrice ?? facetMax);
      if (previous.min === min && previous.max === max) return previous;
      return { min, max };
    });
  }, [data, filters.minPrice, filters.maxPrice]);

  const categoryOptions = useMemo<CategoryFacet[]>(() => {
    const map = new Map<string, CategoryFacet>();
    (data?.facets.categories ?? []).forEach((facet) => map.set(facet.slug, facet));
    (allCategories.data ?? []).forEach((category) => {
      if (!map.has(category.slug)) {
        map.set(category.slug, { slug: category.slug, name: category.name, count: 0 });
      }
    });
    filters.categories.forEach((slug) => {
      if (!map.has(slug)) map.set(slug, { slug, name: slug, count: 0 });
    });
    return Array.from(map.values()).sort((a, b) => a.name.localeCompare(b.name));
  }, [data, allCategories.data, filters.categories]);

  const brandOptions = useMemo<BrandFacet[]>(() => {
    const map = new Map<string, BrandFacet>();
    (data?.facets.brands ?? []).forEach((facet) => map.set(facet.name, facet));
    filters.brands.forEach((name) => {
      if (!map.has(name)) map.set(name, { name, count: 0 });
    });
    return Array.from(map.values()).sort((a, b) => a.name.localeCompare(b.name));
  }, [data, filters.brands]);

  const categoryLabels = useMemo<Record<string, string>>(() => {
    const labels: Record<string, string> = {};
    categoryOptions.forEach((option) => {
      labels[option.slug] = option.name;
    });
    return labels;
  }, [categoryOptions]);

  /* ---------------------------------------------------------------- */
  /* Header copy                                                       */
  /* ---------------------------------------------------------------- */

  const activeCategory = categorySlug ? routeCategory.data : undefined;

  const breadcrumbs = useMemo(() => {
    const trail = [
      { label: 'Home', to: '/' },
      { label: 'Shop', to: '/shop' },
    ];
    if (activeCategory) return [...trail, { label: activeCategory.name }];
    if (categorySlug) return [...trail, { label: categorySlug }];
    return trail;
  }, [activeCategory, categorySlug]);

  const title = activeCategory?.name ?? (categorySlug ? categorySlug : 'All products');
  useDocumentTitle(title);
  const description =
    activeCategory?.description ??
    `Every product in the ${APP_NAME} catalogue, with filters for category, brand, price, rating and availability.`;

  /* ---------------------------------------------------------------- */
  /* Results                                                           */
  /* ---------------------------------------------------------------- */

  const items = data?.items ?? [];
  const filtered = hasAnyFilter(filters);

  let results: ReactNode;

  if (isLoading) {
    results = <ProductGridSkeleton count={PAGE_SIZE} view={filters.view} />;
  } else if (isError) {
    results = (
      <ErrorState
        title="We could not load the catalogue"
        error={error}
        onRetry={() => {
          void refetch();
        }}
      />
    );
  } else if (items.length === 0) {
    results = (
      <EmptyState
        icon={<PackageSearch />}
        title={filtered ? 'No products match those filters' : 'Nothing to show yet'}
        description={
          filtered
            ? 'Try widening the price range, clearing a brand, or removing the search term.'
            : 'The catalogue is empty right now. Please check back shortly.'
        }
        action={
          filtered ? (
            <Button variant="outline" onClick={clearAll}>
              Clear filters
            </Button>
          ) : (
            <Button
              variant="outline"
              onClick={() => {
                void refetch();
              }}
            >
              Refresh
            </Button>
          )
        }
      />
    );
  } else {
    results = (
      <ProductGrid
        products={items}
        view={filters.view}
        busy={isFetching && isPlaceholderData}
      />
    );
  }

  return (
    <div className="container-page py-8 md:py-12">
      <PageHeader title={title} description={description} breadcrumbs={breadcrumbs} />

      <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:gap-8">
        <FilterSidebar
          filters={filters}
          categories={categoryOptions}
          brands={brandOptions}
          priceBounds={priceBounds}
          resultCount={data?.total ?? 0}
          loading={isLoading}
          onChange={update}
          onClearAll={clearAll}
        />

        <section aria-label="Product results" className="min-w-0 flex-1">
          <ShopToolbar
            total={data?.total ?? 0}
            page={data?.page ?? filters.page}
            pageSize={data?.page_size ?? PAGE_SIZE}
            itemCount={items.length}
            search={filters.search}
            sort={filters.sort}
            view={filters.view}
            busy={isFetching}
            onSearchChange={(search) => update({ search })}
            onSortChange={(sort) => update({ sort })}
            onViewChange={(view) => update({ view }, false)}
          />

          <FilterChips
            className="mt-4"
            filters={filters}
            categoryLabels={categoryLabels}
            onChange={update}
            onClearAll={clearAll}
          />

          <div className="mt-6">{results}</div>

          {!isError && data && data.pages > 1 && (
            <Pagination
              page={data.page}
              pages={data.pages}
              onChange={goToPage}
              className="mt-10"
            />
          )}
        </section>
      </div>
    </div>
  );
}

export default Shop;
