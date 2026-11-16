import { useEffect, useMemo, useState } from 'react';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { ShieldCheck, UserSearch } from 'lucide-react';
import { Badge, Button, EmptyState } from '@/components/ui';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { PageHeader } from '@/components/common/PageHeader';
import { ErrorState } from '@/components/common/ErrorState';
import {
  CardRow,
  MobileList,
  Td,
  Th,
  TableShell,
  rowMotion,
} from '@/components/admin/manage/TableShell';
import { TableSkeleton } from '@/components/admin/manage/TableSkeleton';
import { ManageToolbar } from '@/components/admin/manage/ManageToolbar';
import { SearchField } from '@/components/admin/manage/SearchField';
import { PaginationBar } from '@/components/admin/manage/PaginationBar';
import { Avatar } from '@/components/admin/manage/Avatar';
import { CustomerOrdersDrawer } from '@/components/admin/manage/CustomerOrdersDrawer';
import { api } from '@/lib/api';
import { ADMIN_PAGE_SIZE } from '@/lib/constants';
import { formatDate, formatNumber, formatPrice, formatRelative } from '@/lib/format';
import { buildQuery } from '@/lib/utils';
import { useDebounce } from '@/hooks/useDebounce';
import { useReducedMotion } from '@/hooks/useMediaQuery';
import type { AdminCustomer, Paginated } from '@/types';

/** Customer directory with lifetime value metrics and an order history drawer. */
export default function Customers() {
  useDocumentTitle('Customers');
  const reduce = useReducedMotion();

  const [searchInput, setSearchInput] = useState('');
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState<AdminCustomer | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);

  const search = useDebounce(searchInput.trim(), 350);

  useEffect(() => {
    setPage(1);
  }, [search]);

  const params = useMemo(() => ({ search, page }), [search, page]);

  const customersQuery = useQuery({
    queryKey: ['admin', 'customers', 'list', params],
    queryFn: async () => {
      const query = buildQuery({
        search: params.search,
        page: params.page,
        page_size: ADMIN_PAGE_SIZE,
      });
      const { data } = await api.get<Paginated<AdminCustomer>>(`/admin/customers?${query}`);
      return data;
    },
    placeholderData: keepPreviousData,
  });

  const openCustomer = (customer: AdminCustomer) => {
    setSelected(customer);
    setDrawerOpen(true);
  };

  const data = customersQuery.data;
  const customers = data?.items ?? [];

  return (
    <div className="mx-auto w-full max-w-7xl">
      <PageHeader
        title="Customers"
        description="Everyone with a Nexa account, ranked by how recently they joined."
      />

      <ManageToolbar
        className="mb-5"
        search={
          <SearchField
            id="admin-customer-search"
            label="Search customers by name, email or phone"
            placeholder="Name, email or phone..."
            value={searchInput}
            onChange={setSearchInput}
          />
        }
      />

      {customersQuery.isPending ? (
        <TableSkeleton rows={ADMIN_PAGE_SIZE} columns={6} withThumbnail mobileRows={4} />
      ) : customersQuery.isError ? (
        <ErrorState
          title="Could not load customers"
          error={customersQuery.error}
          onRetry={() => void customersQuery.refetch()}
        />
      ) : customers.length === 0 ? (
        <EmptyState
          icon={<UserSearch />}
          title={search ? 'No customers match that search' : 'No customers yet'}
          description={
            search
              ? 'Try part of a name, an email address or a phone number.'
              : 'Accounts created on the storefront will appear here.'
          }
          action={
            search ? (
              <Button variant="outline" onClick={() => setSearchInput('')}>
                Clear search
              </Button>
            ) : null
          }
        />
      ) : (
        <>
          <TableShell
            caption="Customer accounts with lifetime order counts and spend"
            minWidthClassName="min-w-[58rem]"
            head={
              <tr>
                <Th>Customer</Th>
                <Th>Joined</Th>
                <Th className="text-right">Orders</Th>
                <Th className="text-right">Total spent</Th>
                <Th>Last order</Th>
                <Th className="text-right">Actions</Th>
              </tr>
            }
          >
            {customers.map((customer, index) => (
              <motion.tr
                key={customer.id}
                {...rowMotion(index, reduce)}
                className="transition-colors hover:bg-surface-2/40"
              >
                <Td>
                  <div className="flex items-center gap-3">
                    <Avatar name={customer.name} src={customer.avatar_url} />
                    <div className="min-w-0">
                      <p className="flex items-center gap-1.5 truncate font-medium text-text">
                        {customer.name}
                        {customer.role === 'admin' && (
                          <Badge variant="brand">
                            <ShieldCheck aria-hidden="true" />
                            Admin
                          </Badge>
                        )}
                      </p>
                      <p className="truncate text-xs text-muted">{customer.email}</p>
                    </div>
                  </div>
                </Td>
                <Td className="whitespace-nowrap text-muted">{formatDate(customer.created_at)}</Td>
                <Td className="text-right tabular-nums">{formatNumber(customer.orders_count)}</Td>
                <Td className="whitespace-nowrap text-right font-medium">
                  {formatPrice(customer.total_spent)}
                </Td>
                <Td className="whitespace-nowrap text-muted">
                  {customer.last_order_at ? formatRelative(customer.last_order_at) : 'Never'}
                </Td>
                <Td className="text-right">
                  <Button variant="outline" size="sm" onClick={() => openCustomer(customer)}>
                    View orders
                  </Button>
                </Td>
              </motion.tr>
            ))}
          </TableShell>

          <MobileList>
            {customers.map((customer, index) => (
              <motion.li
                key={customer.id}
                {...rowMotion(index, reduce)}
                className="rounded-2xl border border-border bg-surface p-4 shadow-soft"
              >
                <div className="flex items-center gap-3">
                  <Avatar name={customer.name} src={customer.avatar_url} />
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium text-text">{customer.name}</p>
                    <p className="truncate text-xs text-muted">{customer.email}</p>
                  </div>
                  {customer.role === 'admin' && (
                    <Badge variant="brand">
                      <ShieldCheck aria-hidden="true" />
                      Admin
                    </Badge>
                  )}
                </div>

                <div className="mt-3 divide-y divide-border border-t border-border pt-1">
                  <CardRow label="Joined">{formatDate(customer.created_at)}</CardRow>
                  <CardRow label="Orders">{formatNumber(customer.orders_count)}</CardRow>
                  <CardRow label="Total spent">
                    <span className="font-medium">{formatPrice(customer.total_spent)}</span>
                  </CardRow>
                  <CardRow label="Last order">
                    {customer.last_order_at ? formatRelative(customer.last_order_at) : 'Never'}
                  </CardRow>
                </div>

                <Button
                  variant="outline"
                  size="sm"
                  fullWidth
                  className="mt-3"
                  onClick={() => openCustomer(customer)}
                >
                  View orders
                </Button>
              </motion.li>
            ))}
          </MobileList>

          <PaginationBar
            className="mt-6"
            page={data?.page ?? page}
            pages={data?.pages ?? 1}
            total={data?.total ?? 0}
            pageSize={data?.page_size ?? ADMIN_PAGE_SIZE}
            onChange={setPage}
            noun="customers"
          />
        </>
      )}

      <CustomerOrdersDrawer
        open={drawerOpen}
        customer={selected}
        onClose={() => setDrawerOpen(false)}
      />
    </div>
  );
}
