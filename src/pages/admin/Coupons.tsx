import { useEffect, useMemo, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import { Pencil, Plus, TicketPercent, Trash2 } from 'lucide-react';
import { Badge, Button, EmptyState, IconButton, Switch } from '@/components/ui';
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
import { ConfirmDialog } from '@/components/admin/manage/ConfirmDialog';
import { CouponModal } from '@/components/admin/manage/CouponModal';
import { api, getErrorMessage } from '@/lib/api';
import { ADMIN_PAGE_SIZE } from '@/lib/constants';
import { formatDate, formatNumber, formatPrice, parseApiDate } from '@/lib/format';
import { useDebounce } from '@/hooks/useDebounce';
import { useReducedMotion } from '@/hooks/useMediaQuery';
import type { Coupon, CouponInput } from '@/types';

const COUPONS_KEY = ['admin', 'coupons'] as const;

function isExpired(coupon: Coupon): boolean {
  const expiry = parseApiDate(coupon.expires_at);
  return expiry !== null && expiry.getTime() < Date.now();
}

function discountLabel(coupon: Coupon): string {
  return coupon.type === 'percent' ? `${coupon.value}% off` : `${formatPrice(coupon.value)} off`;
}

function CouponStatus({ coupon }: { coupon: Coupon }) {
  if (isExpired(coupon)) return <Badge variant="danger">Expired</Badge>;
  if (!coupon.is_active) return <Badge variant="default">Inactive</Badge>;
  return <Badge variant="success">Active</Badge>;
}

/** Discount codes: create, edit, enable, disable and delete. */
export default function Coupons() {
  useDocumentTitle('Coupons');
  const queryClient = useQueryClient();
  const reduce = useReducedMotion();

  const [searchInput, setSearchInput] = useState('');
  const [page, setPage] = useState(1);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Coupon | null>(null);
  const [pendingDelete, setPendingDelete] = useState<Coupon | null>(null);
  const [codeError, setCodeError] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [togglingId, setTogglingId] = useState<number | null>(null);

  const search = useDebounce(searchInput.trim().toUpperCase(), 250);

  const couponsQuery = useQuery({
    queryKey: COUPONS_KEY,
    queryFn: async () => {
      const { data } = await api.get<Coupon[]>('/admin/coupons');
      return data;
    },
  });

  const all = useMemo(() => couponsQuery.data ?? [], [couponsQuery.data]);

  const filtered = useMemo(
    () => (search ? all.filter((coupon) => coupon.code.includes(search)) : all),
    [all, search],
  );

  const pages = Math.max(1, Math.ceil(filtered.length / ADMIN_PAGE_SIZE));

  useEffect(() => {
    setPage(1);
  }, [search]);

  useEffect(() => {
    if (page > pages) setPage(pages);
  }, [page, pages]);

  const visible = filtered.slice((page - 1) * ADMIN_PAGE_SIZE, page * ADMIN_PAGE_SIZE);

  /* --- mutations ----------------------------------------------------- */

  const handleWriteError = (error: unknown) => {
    const message = getErrorMessage(error, 'Could not save that coupon.');
    if (message.toLowerCase().includes('code')) {
      setCodeError(message);
      setFormError(null);
    } else {
      setCodeError(null);
      setFormError(message);
    }
  };

  const saveMutation = useMutation({
    mutationFn: async (values: CouponInput) => {
      if (editing) {
        const { data } = await api.patch<Coupon>(`/admin/coupons/${editing.id}`, values);
        return data;
      }
      const { data } = await api.post<Coupon>('/admin/coupons', values);
      return data;
    },
    onSuccess: (coupon) => {
      toast.success(editing ? `${coupon.code} was updated.` : `${coupon.code} is ready to use.`);
      setModalOpen(false);
      setEditing(null);
      setCodeError(null);
      setFormError(null);
      void queryClient.invalidateQueries({ queryKey: COUPONS_KEY });
    },
    onError: handleWriteError,
  });

  const toggleMutation = useMutation({
    mutationFn: async ({ coupon, active }: { coupon: Coupon; active: boolean }) => {
      const { data } = await api.patch<Coupon>(`/admin/coupons/${coupon.id}`, {
        is_active: active,
      });
      return data;
    },
    onMutate: async ({ coupon, active }) => {
      setTogglingId(coupon.id);
      await queryClient.cancelQueries({ queryKey: COUPONS_KEY });
      const previous = queryClient.getQueryData<Coupon[]>(COUPONS_KEY);

      if (previous) {
        queryClient.setQueryData<Coupon[]>(
          COUPONS_KEY,
          previous.map((entry) =>
            entry.id === coupon.id ? { ...entry, is_active: active } : entry,
          ),
        );
      }

      return { previous };
    },
    onError: (error: unknown, _variables, context) => {
      if (context?.previous) queryClient.setQueryData(COUPONS_KEY, context.previous);
      toast.error(getErrorMessage(error, 'Could not change that coupon.'));
    },
    onSuccess: (coupon) => {
      toast.success(`${coupon.code} is now ${coupon.is_active ? 'active' : 'inactive'}.`);
    },
    onSettled: () => {
      setTogglingId(null);
      void queryClient.invalidateQueries({ queryKey: COUPONS_KEY });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (coupon: Coupon) => {
      await api.delete(`/admin/coupons/${coupon.id}`);
      return coupon;
    },
    onSuccess: (coupon) => {
      toast.success(`${coupon.code} was deleted.`);
      setPendingDelete(null);
      void queryClient.invalidateQueries({ queryKey: COUPONS_KEY });
    },
    onError: (error: unknown) => {
      toast.error(getErrorMessage(error, 'Could not delete that coupon.'));
    },
  });

  /* --- handlers ------------------------------------------------------ */

  const openCreate = () => {
    setEditing(null);
    setCodeError(null);
    setFormError(null);
    setModalOpen(true);
  };

  const openEdit = (coupon: Coupon) => {
    setEditing(coupon);
    setCodeError(null);
    setFormError(null);
    setModalOpen(true);
  };

  const closeModal = () => {
    if (saveMutation.isPending) return;
    setModalOpen(false);
    setEditing(null);
    setCodeError(null);
    setFormError(null);
  };

  const rowActions = (coupon: Coupon) => (
    <div className="flex items-center justify-end gap-1">
      <IconButton
        label={`Edit coupon ${coupon.code}`}
        size="sm"
        variant="outline"
        onClick={() => openEdit(coupon)}
      >
        <Pencil />
      </IconButton>
      <IconButton
        label={`Delete coupon ${coupon.code}`}
        size="sm"
        variant="outline"
        className="hover:border-danger/60 hover:bg-danger/8 hover:text-danger"
        onClick={() => setPendingDelete(coupon)}
      >
        <Trash2 />
      </IconButton>
    </div>
  );

  return (
    <div className="mx-auto w-full max-w-7xl">
      <PageHeader
        title="Coupons"
        description="Discount codes customers can apply at checkout, with live usage counts."
        actions={
          <Button leftIcon={<Plus className="h-4 w-4" />} onClick={openCreate}>
            New coupon
          </Button>
        }
      />

      <ManageToolbar
        className="mb-5"
        search={
          <SearchField
            id="admin-coupon-search"
            label="Search coupons by code"
            placeholder="Search by code..."
            value={searchInput}
            onChange={setSearchInput}
          />
        }
      />

      {couponsQuery.isPending ? (
        <TableSkeleton rows={6} columns={7} mobileRows={5} />
      ) : couponsQuery.isError ? (
        <ErrorState
          title="Could not load coupons"
          error={couponsQuery.error}
          onRetry={() => void couponsQuery.refetch()}
        />
      ) : visible.length === 0 ? (
        <EmptyState
          icon={<TicketPercent />}
          title={search ? 'No coupons match that code' : 'No coupons yet'}
          description={
            search
              ? 'Try a shorter fragment of the code, or clear the search.'
              : 'Create a discount code to run your first promotion.'
          }
          action={
            search ? (
              <Button variant="outline" onClick={() => setSearchInput('')}>
                Clear search
              </Button>
            ) : (
              <Button onClick={openCreate} leftIcon={<Plus className="h-4 w-4" />}>
                New coupon
              </Button>
            )
          }
        />
      ) : (
        <>
          <TableShell
            caption="Discount codes with their type, value, usage and expiry"
            minWidthClassName="min-w-[68rem]"
            head={
              <tr>
                <Th>Code</Th>
                <Th>Type</Th>
                <Th className="text-right">Value</Th>
                <Th className="text-right">Min order</Th>
                <Th className="text-right">Usage</Th>
                <Th>Status</Th>
                <Th>Expires</Th>
                <Th>Enabled</Th>
                <Th className="text-right">Actions</Th>
              </tr>
            }
          >
            {visible.map((coupon, index) => (
              <motion.tr
                key={coupon.id}
                {...rowMotion(index, reduce)}
                className="transition-colors hover:bg-surface-2/40"
              >
                <Td>
                  <span className="font-mono text-sm font-semibold tracking-wider text-text">
                    {coupon.code}
                  </span>
                </Td>
                <Td>
                  <Badge variant={coupon.type === 'percent' ? 'brand' : 'accent'}>
                    {coupon.type === 'percent' ? 'Percentage' : 'Flat'}
                  </Badge>
                </Td>
                <Td className="whitespace-nowrap text-right font-medium">
                  {discountLabel(coupon)}
                  {coupon.max_discount !== null && (
                    <span className="block text-xs font-normal text-muted">
                      max {formatPrice(coupon.max_discount)}
                    </span>
                  )}
                </Td>
                <Td className="whitespace-nowrap text-right text-muted">
                  {coupon.min_order > 0 ? formatPrice(coupon.min_order) : 'None'}
                </Td>
                <Td className="text-right tabular-nums text-muted">
                  {formatNumber(coupon.used_count)}
                </Td>
                <Td>
                  <CouponStatus coupon={coupon} />
                </Td>
                <Td className="whitespace-nowrap text-muted">
                  {coupon.expires_at ? formatDate(coupon.expires_at) : 'Never'}
                </Td>
                <Td>
                  <Switch
                    checked={coupon.is_active}
                    disabled={togglingId === coupon.id}
                    onChange={(active) => toggleMutation.mutate({ coupon, active })}
                    label={`Enable coupon ${coupon.code}`}
                    className="[&>span]:sr-only"
                  />
                </Td>
                <Td>{rowActions(coupon)}</Td>
              </motion.tr>
            ))}
          </TableShell>

          <MobileList>
            {visible.map((coupon, index) => (
              <motion.li
                key={coupon.id}
                {...rowMotion(index, reduce)}
                className="rounded-2xl border border-border bg-surface p-4 shadow-soft"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="truncate font-mono text-sm font-semibold tracking-wider text-text">
                      {coupon.code}
                    </p>
                    <p className="mt-1 text-sm text-muted">{discountLabel(coupon)}</p>
                  </div>
                  <CouponStatus coupon={coupon} />
                </div>

                <div className="mt-3 divide-y divide-border border-t border-border pt-1">
                  <CardRow label="Type">
                    {coupon.type === 'percent' ? 'Percentage' : 'Flat amount'}
                  </CardRow>
                  <CardRow label="Min order">
                    {coupon.min_order > 0 ? formatPrice(coupon.min_order) : 'None'}
                  </CardRow>
                  <CardRow label="Usage">{formatNumber(coupon.used_count)} redemptions</CardRow>
                  <CardRow label="Expires">
                    {coupon.expires_at ? formatDate(coupon.expires_at) : 'Never'}
                  </CardRow>
                </div>

                <div className="mt-3 flex items-center justify-between gap-3 border-t border-border pt-3">
                  <Switch
                    checked={coupon.is_active}
                    disabled={togglingId === coupon.id}
                    onChange={(active) => toggleMutation.mutate({ coupon, active })}
                    label="Enabled"
                  />
                  {rowActions(coupon)}
                </div>
              </motion.li>
            ))}
          </MobileList>

          <PaginationBar
            className="mt-6"
            page={page}
            pages={pages}
            total={filtered.length}
            pageSize={ADMIN_PAGE_SIZE}
            onChange={setPage}
            noun="coupons"
          />
        </>
      )}

      <CouponModal
        open={modalOpen}
        coupon={editing}
        submitting={saveMutation.isPending}
        codeError={codeError}
        formError={formError}
        onSubmit={(values) => saveMutation.mutate(values)}
        onClose={closeModal}
      />

      <ConfirmDialog
        open={pendingDelete !== null}
        title="Delete this coupon?"
        confirmLabel="Delete coupon"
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
              <span className="font-mono font-semibold text-text">{pendingDelete?.code}</span> will
              be removed permanently and will stop working at checkout immediately.
            </p>
            <p>
              To pause it instead without losing the code, switch it to inactive from the table.
            </p>
          </div>
        }
      />
    </div>
  );
}
