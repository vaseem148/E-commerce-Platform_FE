import { clamp } from '@/lib/utils';
import { DEFAULT_SORT, PAGE_SIZE, SORT_OPTIONS } from '@/lib/constants';
import type { ProductQuery, SortOption } from '@/types';

/* ------------------------------------------------------------------ */
/* Shape                                                               */
/* ------------------------------------------------------------------ */

export type ShopView = 'grid' | 'list';

/**
 * Every knob on the catalog page. This object is derived from - and written
 * back to - the URL query string, so the page is shareable and the browser
 * back button steps through filter history.
 */
export interface ShopFilters {
  search: string;
  /** Category slugs. */
  categories: string[];
  brands: string[];
  minPrice: number | null;
  maxPrice: number | null;
  /** 1-5, "this many stars and up". */
  minRating: number | null;
  inStock: boolean;
  onSale: boolean;
  sort: SortOption;
  page: number;
  view: ShopView;
}

/** Query-string keys. Kept short and readable for shareable links. */
export const SHOP_PARAM = {
  search: 'q',
  category: 'category',
  brand: 'brand',
  minPrice: 'min_price',
  maxPrice: 'max_price',
  minRating: 'rating',
  inStock: 'in_stock',
  onSale: 'on_sale',
  sort: 'sort',
  page: 'page',
  view: 'view',
} as const;

/** Options offered by the rating filter, best first. */
export const RATING_FILTERS: number[] = [4, 3, 2, 1];

export const EMPTY_FILTERS: ShopFilters = {
  search: '',
  categories: [],
  brands: [],
  minPrice: null,
  maxPrice: null,
  minRating: null,
  inStock: false,
  onSale: false,
  sort: DEFAULT_SORT,
  page: 1,
  view: 'grid',
};

/* ------------------------------------------------------------------ */
/* Parsing                                                             */
/* ------------------------------------------------------------------ */

function toNumber(raw: string | null): number | null {
  if (raw === null) return null;
  const trimmed = raw.trim();
  if (trimmed === '') return null;
  const parsed = Number(trimmed);
  return Number.isFinite(parsed) ? parsed : null;
}

function isSortOption(value: string | null): value is SortOption {
  return value !== null && SORT_OPTIONS.some((option) => option.value === value);
}

function unique(values: string[]): string[] {
  return Array.from(new Set(values.map((value) => value.trim()).filter(Boolean)));
}

/**
 * Read filters out of the URL. `categorySlug` comes from the /shop/:categorySlug
 * route and seeds the category filter whenever the query string does not
 * name categories explicitly.
 */
export function parseFilters(
  params: URLSearchParams,
  categorySlug?: string | undefined,
): ShopFilters {
  const explicitCategories = unique(params.getAll(SHOP_PARAM.category));
  const categories =
    explicitCategories.length > 0 ? explicitCategories : categorySlug ? [categorySlug] : [];

  const rating = toNumber(params.get(SHOP_PARAM.minRating));
  const page = toNumber(params.get(SHOP_PARAM.page));
  const sortRaw = params.get(SHOP_PARAM.sort);

  return {
    search: params.get(SHOP_PARAM.search)?.trim() ?? '',
    categories,
    brands: unique(params.getAll(SHOP_PARAM.brand)),
    minPrice: toNumber(params.get(SHOP_PARAM.minPrice)),
    maxPrice: toNumber(params.get(SHOP_PARAM.maxPrice)),
    minRating: rating === null ? null : clamp(Math.round(rating), 1, 5),
    inStock: params.get(SHOP_PARAM.inStock) === '1',
    onSale: params.get(SHOP_PARAM.onSale) === '1',
    sort: isSortOption(sortRaw) ? sortRaw : DEFAULT_SORT,
    page: page !== null && page >= 1 ? Math.floor(page) : 1,
    view: params.get(SHOP_PARAM.view) === 'list' ? 'list' : 'grid',
  };
}

/** Serialise back to the URL, omitting everything that is at its default. */
export function filtersToSearchParams(filters: ShopFilters): URLSearchParams {
  const params = new URLSearchParams();

  if (filters.search) params.set(SHOP_PARAM.search, filters.search);
  filters.categories.forEach((slug) => params.append(SHOP_PARAM.category, slug));
  filters.brands.forEach((brand) => params.append(SHOP_PARAM.brand, brand));
  if (filters.minPrice !== null) params.set(SHOP_PARAM.minPrice, String(filters.minPrice));
  if (filters.maxPrice !== null) params.set(SHOP_PARAM.maxPrice, String(filters.maxPrice));
  if (filters.minRating !== null) params.set(SHOP_PARAM.minRating, String(filters.minRating));
  if (filters.inStock) params.set(SHOP_PARAM.inStock, '1');
  if (filters.onSale) params.set(SHOP_PARAM.onSale, '1');
  if (filters.sort !== DEFAULT_SORT) params.set(SHOP_PARAM.sort, filters.sort);
  if (filters.page > 1) params.set(SHOP_PARAM.page, String(filters.page));
  if (filters.view !== 'grid') params.set(SHOP_PARAM.view, filters.view);

  return params;
}

/** Map the UI state onto the backend's product query contract. */
export function filtersToQuery(filters: ShopFilters): ProductQuery {
  return {
    search: filters.search || undefined,
    category: filters.categories.length > 0 ? filters.categories : undefined,
    brand: filters.brands.length > 0 ? filters.brands : undefined,
    min_price: filters.minPrice ?? undefined,
    max_price: filters.maxPrice ?? undefined,
    min_rating: filters.minRating ?? undefined,
    in_stock: filters.inStock || undefined,
    on_sale: filters.onSale || undefined,
    sort: filters.sort,
    page: filters.page,
    page_size: PAGE_SIZE,
  };
}

/**
 * How many refinements are active. Drives the count on the mobile
 * "Filters" button. Sort, page and view are presentation, not refinement.
 */
export function countActiveFilters(filters: ShopFilters): number {
  return (
    filters.categories.length +
    filters.brands.length +
    (filters.minPrice !== null || filters.maxPrice !== null ? 1 : 0) +
    (filters.minRating !== null ? 1 : 0) +
    (filters.inStock ? 1 : 0) +
    (filters.onSale ? 1 : 0)
  );
}

/** True when anything at all (search included) narrows the catalog. */
export function hasAnyFilter(filters: ShopFilters): boolean {
  return countActiveFilters(filters) > 0 || filters.search.length > 0;
}

/** Toggle a value in or out of a multi-select list. */
export function toggleValue(list: string[], value: string): string[] {
  return list.includes(value) ? list.filter((entry) => entry !== value) : [...list, value];
}
