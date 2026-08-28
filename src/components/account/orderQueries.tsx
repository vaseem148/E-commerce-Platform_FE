import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
  type UseQueryResult,
} from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { api, getErrorMessage } from '@/lib/api';
import { buildQuery } from '@/lib/utils';
import type { Order, OrderStatus, Paginated } from '@/types';

/** Statuses a customer is still allowed to cancel from. */
export const CANCELLABLE_STATUSES: OrderStatus[] = ['pending', 'confirmed'];

export function canCancelOrder(order: Order): boolean {
  return CANCELLABLE_STATUSES.includes(order.status);
}

export interface OrdersQuery {
  /** 'all' or a concrete OrderStatus. */
  status: string;
  page: number;
  pageSize: number;
}

export const orderKeys = {
  all: ['orders'] as const,
  lists: () => [...orderKeys.all, 'list'] as const,
  list: (params: OrdersQuery) => [...orderKeys.lists(), params] as const,
  details: () => [...orderKeys.all, 'detail'] as const,
  detail: (orderNumber: string) => [...orderKeys.details(), orderNumber] as const,
};

/** Paginated order history for the signed-in customer. */
export function useOrders(params: OrdersQuery): UseQueryResult<Paginated<Order>> {
  return useQuery({
    queryKey: orderKeys.list(params),
    queryFn: async () => {
      const query = buildQuery({
        status: params.status === 'all' ? undefined : params.status,
        page: params.page,
        page_size: params.pageSize,
      });
      const { data } = await api.get<Paginated<Order>>(`/orders?${query}`);
      return data;
    },
    placeholderData: keepPreviousData,
  });
}

/** One order by its human-readable order number. */
export function useOrder(orderNumber: string | undefined): UseQueryResult<Order> {
  return useQuery({
    queryKey: orderKeys.detail(orderNumber ?? ''),
    queryFn: async () => {
      const { data } = await api.get<Order>(`/orders/${orderNumber}`);
      return data;
    },
    enabled: Boolean(orderNumber),
  });
}

/** Cancels an order, then refreshes every cached order view. */
export function useCancelOrder() {
  const queryClient = useQueryClient();

  return useMutation<Order, unknown, string>({
    mutationFn: async (orderNumber) => {
      const { data } = await api.post<Order>(`/orders/${orderNumber}/cancel`);
      return data;
    },
    onSuccess: (order) => {
      queryClient.setQueryData(orderKeys.detail(order.order_number), order);
      void queryClient.invalidateQueries({ queryKey: orderKeys.all });
      toast.success(`Order ${order.order_number} was cancelled`);
    },
    onError: (error) => toast.error(getErrorMessage(error)),
  });
}
