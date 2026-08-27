import { useQuery, keepPreviousData, type UseQueryResult } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { buildQuery } from '@/lib/utils';
import { PAGE_SIZE } from '@/lib/constants';
import type {
  Category,
  Product,
  ProductDetail,
  ProductListResponse,
  ProductQuery,
  ReviewList,
} from '@/types';

/* ------------------------------------------------------------------ */
/* Query keys                                                          */
/* ------------------------------------------------------------------ */

export const productKeys = {
  all: ['products'] as const,
  list: (params: ProductQuery) => ['products', 'list', params] as const,
  featured: (limit: number) => ['products', 'featured', limit] as const,
  detail: (slug: string) => ['products', 'detail', slug] as const,
  reviews: (slug: string, page: number, pageSize: number) =>
    ['products', 'reviews', slug, page, pageSize] as const,
};

export const categoryKeys = {
  all: ['categories'] as const,
  detail: (slug: string) => ['categories', slug] as const,
};

/* ------------------------------------------------------------------ */
/* Products                                                            */
/* ------------------------------------------------------------------ */

function toSearchParams(params: ProductQuery): string {
  return buildQuery({
    search: params.search,
    category: params.category,
    brand: params.brand,
    min_price: params.min_price,
    max_price: params.max_price,
    min_rating: params.min_rating,
    in_stock: params.in_stock,
    featured: params.featured,
    on_sale: params.on_sale,
    tag: params.tag,
    sort: params.sort,
    page: params.page ?? 1,
    page_size: params.page_size ?? PAGE_SIZE,
  });
}

/** Paginated, faceted product listing. Keeps previous data while paging. */
export function useProducts(params: ProductQuery = {}): UseQueryResult<ProductListResponse> {
  return useQuery({
    queryKey: productKeys.list(params),
    queryFn: async () => {
      const { data } = await api.get<ProductListResponse>(`/products?${toSearchParams(params)}`);
      return data;
    },
    placeholderData: keepPreviousData,
  });
}

/** Single product plus related items and its rating breakdown. */
export function useProduct(slug: string | undefined): UseQueryResult<ProductDetail> {
  return useQuery({
    queryKey: productKeys.detail(slug ?? ''),
    queryFn: async () => {
      const { data } = await api.get<ProductDetail>(`/products/${slug}`);
      return data;
    },
    enabled: Boolean(slug),
  });
}

export function useFeaturedProducts(limit = 8): UseQueryResult<Product[]> {
  return useQuery({
    queryKey: productKeys.featured(limit),
    queryFn: async () => {
      const { data } = await api.get<Product[]>(`/products/featured?limit=${limit}`);
      return data;
    },
    staleTime: 5 * 60 * 1000,
  });
}

/** Paginated reviews with a rating summary. */
export function useProductReviews(
  slug: string | undefined,
  page = 1,
  pageSize = 5,
): UseQueryResult<ReviewList> {
  return useQuery({
    queryKey: productKeys.reviews(slug ?? '', page, pageSize),
    queryFn: async () => {
      const { data } = await api.get<ReviewList>(
        `/products/${slug}/reviews?page=${page}&page_size=${pageSize}`,
      );
      return data;
    },
    enabled: Boolean(slug),
    placeholderData: keepPreviousData,
  });
}

/* ------------------------------------------------------------------ */
/* Categories                                                          */
/* ------------------------------------------------------------------ */

export function useCategories(): UseQueryResult<Category[]> {
  return useQuery({
    queryKey: categoryKeys.all,
    queryFn: async () => {
      const { data } = await api.get<Category[]>('/categories');
      return data;
    },
    staleTime: 10 * 60 * 1000,
  });
}

export function useCategory(slug: string | undefined): UseQueryResult<Category> {
  return useQuery({
    queryKey: categoryKeys.detail(slug ?? ''),
    queryFn: async () => {
      const { data } = await api.get<Category>(`/categories/${slug}`);
      return data;
    },
    enabled: Boolean(slug),
    staleTime: 10 * 60 * 1000,
  });
}
