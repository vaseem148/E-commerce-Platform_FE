import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import { PackageSearch, Pencil, Plus, RotateCcw, Trash2 } from 'lucide-react';
import { Button, EmptyState, IconButton, Select } from '@/components/ui';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { PageHeader } from '@/components/common/PageHeader';
import { ErrorState } from '@/components/common/ErrorState';
import { ImageWithFallback } from '@/components/common/ImageWithFallback';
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
import { ConfirmDialog } from '@/components/admin/manage/ConfirmDialog';
import { ActiveBadge, StockBadge } from '@/components/admin/manage/StockBadge';
import { api, getErrorMessage } from '@/lib/api';
import { ADMIN_PAGE_SIZE } from '@/lib/constants';
import { formatPrice } from '@/lib/format';
import { buildQuery, truncate } from '@/lib/utils';
import { useDebounce } from '@/hooks/useDebounce';
import { useReducedMotion } from '@/hooks/useMediaQuery';
import { useCategories } from '@/hooks/useProducts';
import type { Paginated, Product } from '@/types';

const STATUS_OPTIONS = [
  { value: '', label: 'All statuses' },
  { value: 'active', label: 'Active only' },
  { value: 'inactive', label: 'Inactive only' },
];

interface ProductQueryParams {
  search: string;
  category: string;
  status: string;
  page: number;
}

function adminProductsKey(params: ProductQueryParams) {
  return ['admin', 'products', 'list', params] as const;
}

/** Catalog management: search, filter, edit and remove products. */
export default function AdminProducts() {
  useDocumentTitle('Manage products');
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const reduce = useReducedMotion();

  const [searchInput, setSearchInput] = useState('');
  const [category, setCategory] = useState('');
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);
  const [pendingDelete, setPendingDelete] = useState<Product | null>(null);

  const search = useDebounce(searchInput.trim(), 350);
  const hasFilters = Boolean(search || category || status);

  useEffect(() => {
    setPage(1);
  }, [search, category, status]);

  const params = useMemo<ProductQueryParams>(
    () => ({ search, category, status, page }),
    [search, category, status, page],
  );

  const productsQuery = useQuery({
    queryKey: adminProductsKey(params),
    queryFn: async () => {
      const query = buildQuery({
        search: params.search,
        category: params.category,
        status: params.status,
        page: params.page,
        page_size: ADMIN_PAGE_SIZE,
      });
      const { data } = await api.get<Paginated<Product>>(`/admin/products?${query}`);
      return data;
    },
    placeholderData: keepPreviousData,
  });

  const categoriesQuery = useCategories();

  const categoryOptions = useMemo(
    () => [
      { value: '', label: 'All categories' },
      ...(categoriesQuery.data ?? []).map((entry) => ({
        value: entry.slug,
        label: entry.name,
      })),
    ],
    [categoriesQuery.data],
  );

  const deleteMutation = useMutation({
    mutationFn: async (product: Product) => {
      await api.delete(`/admin/products/${product.id}`);
      return product;
    },
    onSuccess: (product) => {
      toast.success(`"${truncate(product.name, 40)}" was removed from the catalog.`);
      setPendingDelete(null);
      void queryClient.invalidateQueries({ queryKey: ['admin', 'products'] });
      void queryClient.invalidateQueries({ queryKey: ['products'] });
      void queryClient.invalidateQueries({ queryKey: ['categories'] });
    },
    onError: (error: unknown) => {
      toast.error(getErrorMessage(error, 'Could not delete that product.'));
    },
  });

  const resetFilters = () => {
    setSearchInput('');
    setCategory('');
    setStatus('');
  };

  const data = productsQuery.data;
  const products = data?.items ?? [];

  const renderRowActions = (product: Product) => (
    <div className="flex items-center justify-end gap-1">
      <IconButton
        label={`Edit ${product.name}`}
        size="sm"
        variant="outline"
        onClick={() => navigate(`/admin/products/${product.id}/edit`)}
      >
        <Pencil />
      </IconButton>
      <IconButton
        label={`Delete ${product.name}`}
        size="sm"
        variant="outline"
        className="hover:border-danger/60 hover:bg-danger/8 hover:text-danger"
        onClick={() => setPendingDelete(product)}
      >
        <Trash2 />
      </IconButton>
    </div>
  );

  return (
    <div className="mx-auto w-full max-w-7xl">
      <PageHeader
        title="Products"
        description="Everything in the Nexa catalog, including items hidden from the storefront."
        actions={
          <Button
            leftIcon={<Plus className="h-4 w-4" />}
            onClick={() => navigate('/admin/products/new')}
          >
            New product
          </Button>
        }
      />

      <ManageToolbar
        className="mb-5"
        search={
          <SearchField
            id="admin-product-search"
            label="Search products by name or brand"
            placeholder="Search name, brand or slug..."
            value={searchInput}
            onChange={setSearchInput}
          />
        }
        filters={
          <>
            <Select
              aria-label="Filter by category"
              options={categoryOptions}
              value={category}
              disabled={categoriesQuery.isPending}
              onChange={(event) => setCategory(event.target.value)}
              className="lg:w-52"
            />
            <Select
              aria-label="Filter by status"
              options={STATUS_OPTIONS}
              value={status}
              onChange={(event) => setStatus(event.target.value)}
              className="lg:w-44"
            />
          </>
        }
        actions={
          hasFilters ? (
            <Button
              variant="ghost"
              size="sm"
              onClick={resetFilters}
              leftIcon={<RotateCcw className="h-4 w-4" />}
            >
              Reset
            </Button>
          ) : null
        }
      />

      {productsQuery.isPending ? (
        <TableSkeleton rows={ADMIN_PAGE_SIZE} columns={6} withThumbnail mobileRows={4} />
      ) : productsQuery.isError ? (
        <ErrorState
          title="Could not load the catalog"
          error={productsQuery.error}
          onRetry={() => void productsQuery.refetch()}
        />
      ) : products.length === 0 ? (
        <EmptyState
          icon={<PackageSearch />}
          title={hasFilters ? 'No products match those filters' : 'No products yet'}
          description={
            hasFilters
              ? 'Try a different search term, or clear the filters to see the whole catalog.'
              : 'Add your first product and it will appear on the storefront straight away.'
          }
          action={
            hasFilters ? (
              <Button variant="outline" onClick={resetFilters}>
                Clear filters
              </Button>
            ) : (
              <Button
                onClick={() => navigate('/admin/products/new')}
                leftIcon={<Plus className="h-4 w-4" />}
              >
                New product
              </Button>
            )
          }
        />
      ) : (
        <>
          <TableShell
            caption="Catalog products with pricing, stock and publication status"
            minWidthClassName="min-w-[58rem]"
            head={
              <tr>
                <Th>Product</Th>
                <Th>Category</Th>
                <Th className="text-right">Price</Th>
                <Th>Stock</Th>
                <Th>Status</Th>
                <Th className="text-right">Actions</Th>
              </tr>
            }
          >
            {products.map((product, index) => (
              <motion.tr
                key={product.id}
                {...rowMotion(index, reduce)}
                className="transition-colors hover:bg-surface-2/40"
              >
                <Td>
                  <div className="flex items-center gap-3">
                    <ImageWithFallback
                      src={product.images[0]}
                      alt=""
                      wrapperClassName="h-11 w-11 shrink-0 rounded-xl border border-border"
                    />
                    <div className="min-w-0">
                      <Link
                        to={`/admin/products/${product.id}/edit`}
                        className="block truncate font-medium text-text underline-offset-2 hover:text-brand hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
                      >
                        {product.name}
                      </Link>
                      <p className="truncate text-xs text-muted">
                        {product.brand || 'No brand'}
                      </p>
                    </div>
                  </div>
                </Td>
                <Td className="whitespace-nowrap text-muted">{product.category.name}</Td>
                <Td className="whitespace-nowrap text-right font-medium">
                  {formatPrice(product.price)}
                </Td>
                <Td>
                  <StockBadge stock={product.stock} />
                </Td>
                <Td>
                  <ActiveBadge active={product.is_active} />
                </Td>
                <Td>{renderRowActions(product)}</Td>
              </motion.tr>
            ))}
          </TableShell>

          <MobileList>
            {products.map((product, index) => (
              <motion.li
                key={product.id}
                {...rowMotion(index, reduce)}
                className="rounded-2xl border border-border bg-surface p-4 shadow-soft"
              >
                <div className="flex items-start gap-3">
                  <ImageWithFallback
                    src={product.images[0]}
                    alt=""
                    wrapperClassName="h-14 w-14 shrink-0 rounded-xl border border-border"
                  />
                  <div className="min-w-0 flex-1">
                    <Link
                      to={`/admin/products/${product.id}/edit`}
                      className="block truncate font-medium text-text underline-offset-2 hover:text-brand hover:underline"
                    >
                      {product.name}
                    </Link>
                    <p className="truncate text-xs text-muted">{product.brand || 'No brand'}</p>
                  </div>
                  {renderRowActions(product)}
                </div>

                <div className="mt-3 divide-y divide-border border-t border-border pt-1">
                  <CardRow label="Category">{product.category.name}</CardRow>
                  <CardRow label="Price">
                    <span className="font-medium">{formatPrice(product.price)}</span>
                  </CardRow>
                  <CardRow label="Stock">
                    <StockBadge stock={product.stock} />
                  </CardRow>
                  <CardRow label="Status">
                    <ActiveBadge active={product.is_active} />
                  </CardRow>
                </div>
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
            noun="products"
          />
        </>
      )}

      <ConfirmDialog
        open={pendingDelete !== null}
        title="Delete this product?"
        confirmLabel="Delete product"
        loading={deleteMutation.isPending}
        onClose={() => {
          if (!deleteMutation.isPending) setPendingDelete(null);
        }}
        onConfirm={() => {
          if (pendingDelete) deleteMutation.mutate(pendingDelete);
        }}
        description={
          <div className="space-y-3 text-sm leading-relaxed text-muted">
            <p>
              <span className="font-medium text-text">{pendingDelete?.name}</span> will be removed
              from the catalog and will no longer appear on the storefront.
            </p>
            <p>
              Products that already appear on a customer order are deactivated instead of deleted,
              so order history stays intact.
            </p>
          </div>
        }
      />
    </div>
  );
}
