import {
  useMutation,
  useQuery,
  useQueryClient,
  type UseMutationResult,
  type UseQueryResult,
} from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { api, getErrorMessage } from '@/lib/api';
import { useAuthStore } from '@/store/auth';
import type { Cart } from '@/types';

export const cartKeys = {
  all: ['cart'] as const,
};

const EMPTY_CART: Cart = {
  items: [],
  count: 0,
  subtotal: 0,
  discount: 0,
  shipping: 0,
  tax: 0,
  total: 0,
  coupon: null,
};

/** The signed-in user's server cart. Disabled while signed out. */
export function useCart(): UseQueryResult<Cart> {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);

  return useQuery({
    queryKey: cartKeys.all,
    queryFn: async () => {
      const { data } = await api.get<Cart>('/cart');
      return data;
    },
    enabled: isAuthenticated,
    placeholderData: isAuthenticated ? undefined : EMPTY_CART,
  });
}

/** Convenience: item count for the navbar badge. */
export function useCartCount(): number {
  const { data } = useCart();
  return data?.count ?? 0;
}

function useCartMutation<TVariables>(
  mutationFn: (variables: TVariables) => Promise<Cart>,
  successMessage?: (variables: TVariables) => string,
): UseMutationResult<Cart, unknown, TVariables> {
  const queryClient = useQueryClient();

  return useMutation<Cart, unknown, TVariables>({
    mutationFn,
    onSuccess: (cart, variables) => {
      queryClient.setQueryData(cartKeys.all, cart);
      queryClient.invalidateQueries({ queryKey: cartKeys.all });
      const message = successMessage?.(variables);
      if (message) toast.success(message);
    },
    onError: (error) => {
      toast.error(getErrorMessage(error));
    },
  });
}

export interface AddToCartVariables {
  product_id: number;
  quantity?: number;
  /** Optional label so the toast can name the product. */
  name?: string;
}

export function useAddToCart() {
  return useCartMutation<AddToCartVariables>(
    async ({ product_id, quantity = 1 }) => {
      const { data } = await api.post<Cart>('/cart/items', { product_id, quantity });
      return data;
    },
    ({ name }) => (name ? `${name} added to cart` : 'Added to cart'),
  );
}

export interface UpdateCartItemVariables {
  item_id: number;
  quantity: number;
}

export function useUpdateCartItem() {
  return useCartMutation<UpdateCartItemVariables>(
    async ({ item_id, quantity }) => {
      const { data } = await api.patch<Cart>(`/cart/items/${item_id}`, { quantity });
      return data;
    },
    ({ quantity }) => (quantity === 0 ? 'Item removed from cart' : ''),
  );
}

export interface RemoveCartItemVariables {
  item_id: number;
  name?: string;
}

export function useRemoveCartItem() {
  return useCartMutation<RemoveCartItemVariables>(
    async ({ item_id }) => {
      const { data } = await api.delete<Cart>(`/cart/items/${item_id}`);
      return data;
    },
    ({ name }) => (name ? `${name} removed` : 'Item removed from cart'),
  );
}

export function useClearCart() {
  return useCartMutation<void>(
    async () => {
      const { data } = await api.delete<Cart>('/cart');
      return data;
    },
    () => 'Cart cleared',
  );
}

export interface ApplyCouponVariables {
  code: string;
}

export function useApplyCoupon() {
  return useCartMutation<ApplyCouponVariables>(
    async ({ code }) => {
      const { data } = await api.post<Cart>('/cart/coupon', { code: code.trim().toUpperCase() });
      return data;
    },
    ({ code }) => `Coupon ${code.trim().toUpperCase()} applied`,
  );
}

export function useRemoveCoupon() {
  return useCartMutation<void>(
    async () => {
      const { data } = await api.delete<Cart>('/cart/coupon');
      return data;
    },
    () => 'Coupon removed',
  );
}
