import { useMutation, useQuery, useQueryClient, type UseQueryResult } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { api, getErrorMessage } from '@/lib/api';
import { useAuthStore } from '@/store/auth';
import type { Product } from '@/types';

export const wishlistKeys = {
  all: ['wishlist'] as const,
};

/** The signed-in user's wishlist. Empty (and idle) while signed out. */
export function useWishlist(): UseQueryResult<Product[]> {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);

  return useQuery({
    queryKey: wishlistKeys.all,
    queryFn: async () => {
      const { data } = await api.get<Product[]>('/wishlist');
      return data;
    },
    enabled: isAuthenticated,
    placeholderData: isAuthenticated ? undefined : [],
  });
}

/** Ids currently on the wishlist, for quick "is this saved?" checks. */
export function useWishlistIds(): Set<number> {
  const { data } = useWishlist();
  return new Set((data ?? []).map((product) => product.id));
}

export interface ToggleWishlistVariables {
  productId: number;
  /** Pass the current state so the hook knows which verb to use. */
  isWishlisted: boolean;
  name?: string;
}

/** Adds or removes a product, then refreshes the wishlist cache. */
export function useToggleWishlist() {
  const queryClient = useQueryClient();

  return useMutation<Product[], unknown, ToggleWishlistVariables>({
    mutationFn: async ({ productId, isWishlisted }) => {
      const { data } = isWishlisted
        ? await api.delete<Product[]>(`/wishlist/${productId}`)
        : await api.post<Product[]>(`/wishlist/${productId}`);
      return data;
    },
    onSuccess: (products, { isWishlisted, name }) => {
      queryClient.setQueryData(wishlistKeys.all, products);
      queryClient.invalidateQueries({ queryKey: wishlistKeys.all });
      const label = name ? `${name} ` : '';
      toast.success(isWishlisted ? `${label}removed from wishlist` : `${label}saved to wishlist`);
    },
    onError: (error) => {
      toast.error(getErrorMessage(error));
    },
  });
}
