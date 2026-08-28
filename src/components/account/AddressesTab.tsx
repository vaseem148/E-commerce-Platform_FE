import { useState, type FormEvent } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import { AlertTriangle, MapPin, Plus } from 'lucide-react';
import { api, getErrorMessage } from '@/lib/api';
import { useReducedMotion } from '@/hooks/useMediaQuery';
import { Button, Card, CardBody, EmptyState, Modal, Skeleton } from '@/components/ui';
import { ErrorState } from '@/components/common/ErrorState';
import { AddressCard } from './AddressCard';
import {
  AddressFields,
  EMPTY_ADDRESS,
  toAddressForm,
  toAddressPayload,
  validateAddress,
  type AddressErrors,
  type AddressFormValues,
} from './AddressFields';
import type { Address, AddressInput } from '@/types';

export const addressKeys = {
  all: ['addresses'] as const,
};

const MAX_ADDRESSES = 20;

interface SaveVariables {
  id?: number;
  payload: AddressInput;
}

function AddressSkeleton() {
  return (
    <Card>
      <CardBody className="space-y-4">
        <div className="flex items-start gap-3">
          <Skeleton className="h-10 w-10 rounded-xl" />
          <div className="flex-1 space-y-2">
            <Skeleton className="h-4 w-32" />
            <Skeleton className="h-3 w-24" />
          </div>
        </div>
        <div className="space-y-2">
          <Skeleton className="h-3 w-full" />
          <Skeleton className="h-3 w-3/4" />
        </div>
        <div className="flex gap-2 pt-1">
          <Skeleton className="h-9 w-20" />
          <Skeleton className="h-9 w-28" />
        </div>
      </CardBody>
    </Card>
  );
}

/** Address book: list, add, edit, delete and choose a default. */
export function AddressesTab() {
  const reduce = useReducedMotion();
  const queryClient = useQueryClient();

  const query = useQuery<Address[]>({
    queryKey: addressKeys.all,
    queryFn: async () => {
      const { data } = await api.get<Address[]>('/addresses');
      return data;
    },
  });

  const addresses = query.data ?? [];

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Address | null>(null);
  const [values, setValues] = useState<AddressFormValues>(EMPTY_ADDRESS);
  const [errors, setErrors] = useState<AddressErrors>({});
  const [formError, setFormError] = useState('');
  const [deleteTarget, setDeleteTarget] = useState<Address | null>(null);
  const [pendingId, setPendingId] = useState<number | null>(null);

  const invalidate = () => {
    void queryClient.invalidateQueries({ queryKey: addressKeys.all });
  };

  const saveMutation = useMutation<Address, unknown, SaveVariables>({
    mutationFn: async ({ id, payload }) => {
      const { data } = id
        ? await api.patch<Address>(`/addresses/${id}`, payload)
        : await api.post<Address>('/addresses', payload);
      return data;
    },
    onSuccess: (_address, variables) => {
      invalidate();
      setFormOpen(false);
      setFormError('');
      toast.success(variables.id ? 'Address updated' : 'Address saved');
    },
    onError: (error) => setFormError(getErrorMessage(error)),
  });

  const defaultMutation = useMutation<Address, unknown, Address>({
    mutationFn: async (address) => {
      const { data } = await api.patch<Address>(`/addresses/${address.id}`, {
        is_default: true,
      });
      return data;
    },
    onSuccess: () => {
      invalidate();
      toast.success('Default address updated');
    },
    onError: (error) => toast.error(getErrorMessage(error)),
    onSettled: () => setPendingId(null),
  });

  const deleteMutation = useMutation<void, unknown, Address>({
    mutationFn: async (address) => {
      await api.delete(`/addresses/${address.id}`);
    },
    onSuccess: () => {
      invalidate();
      setDeleteTarget(null);
      toast.success('Address removed');
    },
    onError: (error) => toast.error(getErrorMessage(error)),
  });

  const openCreate = () => {
    setEditing(null);
    setValues({ ...EMPTY_ADDRESS, is_default: addresses.length === 0 });
    setErrors({});
    setFormError('');
    setFormOpen(true);
  };

  const openEdit = (address: Address) => {
    setEditing(address);
    setValues(toAddressForm(address));
    setErrors({});
    setFormError('');
    setFormOpen(true);
  };

  const handleSetDefault = (address: Address) => {
    setPendingId(address.id);
    defaultMutation.mutate(address);
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const found = validateAddress(values);
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    saveMutation.mutate({ id: editing?.id, payload: toAddressPayload(values) });
  };

  const atLimit = addresses.length >= MAX_ADDRESSES;

  return (
    <section aria-labelledby="addresses-heading" className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 id="addresses-heading" className="font-display text-xl font-bold text-text">
            Saved addresses
          </h2>
          <p className="mt-1 text-sm text-muted">
            Delivery addresses you can pick from at checkout. The default one is used first.
          </p>
        </div>

        <Button
          onClick={openCreate}
          disabled={atLimit || query.isLoading}
          leftIcon={<Plus className="h-4 w-4" />}
        >
          Add address
        </Button>
      </div>

      {atLimit && (
        <p className="text-sm text-warning">
          You have reached the limit of {MAX_ADDRESSES} saved addresses. Delete one to add another.
        </p>
      )}

      {query.isLoading ? (
        <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
          {Array.from({ length: 2 }).map((_, index) => (
            <AddressSkeleton key={index} />
          ))}
        </div>
      ) : query.isError ? (
        <ErrorState
          title="We could not load your addresses"
          error={query.error}
          onRetry={() => void query.refetch()}
        />
      ) : addresses.length === 0 ? (
        <EmptyState
          icon={<MapPin />}
          title="No addresses yet"
          description="Save a delivery address now and checkout becomes a two-tap affair."
          action={
            <Button onClick={openCreate} leftIcon={<Plus className="h-4 w-4" />}>
              Add your first address
            </Button>
          }
        />
      ) : (
        <ul className="grid grid-cols-1 gap-5 xl:grid-cols-2">
          {addresses.map((address, index) => (
            <motion.li
              key={address.id}
              initial={reduce ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, delay: index * 0.05, ease: [0.16, 1, 0.3, 1] }}
            >
              <AddressCard
                address={address}
                busy={pendingId === address.id && defaultMutation.isPending}
                onEdit={openEdit}
                onDelete={setDeleteTarget}
                onSetDefault={handleSetDefault}
              />
            </motion.li>
          ))}
        </ul>
      )}

      {/* Add / edit dialog */}
      <Modal
        open={formOpen}
        onClose={() => setFormOpen(false)}
        size="lg"
        title={editing ? 'Edit address' : 'Add a new address'}
        description={
          editing
            ? 'Update the delivery details for this address.'
            : 'Where should we deliver your orders?'
        }
        footer={
          <>
            <Button variant="ghost" onClick={() => setFormOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" form="address-form" loading={saveMutation.isPending}>
              {editing ? 'Save changes' : 'Save address'}
            </Button>
          </>
        }
      >
        <form id="address-form" noValidate onSubmit={handleSubmit}>
          {formError && (
            <p
              role="alert"
              className="mb-4 flex items-start gap-2 rounded-xl border border-danger/30 bg-danger/8 px-3.5 py-3 text-sm text-danger"
            >
              <AlertTriangle aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0" />
              {formError}
            </p>
          )}

          <AddressFields
            values={values}
            errors={errors}
            disabled={saveMutation.isPending}
            hideDefaultToggle={Boolean(editing?.is_default) || addresses.length === 0}
            onChange={(patch) => setValues((current) => ({ ...current, ...patch }))}
          />
        </form>
      </Modal>

      {/* Delete confirmation */}
      <Modal
        open={deleteTarget !== null}
        onClose={() => setDeleteTarget(null)}
        size="sm"
        title="Delete this address?"
        description="This cannot be undone. Orders already placed keep their own copy."
        footer={
          <>
            <Button variant="ghost" onClick={() => setDeleteTarget(null)}>
              Keep it
            </Button>
            <Button
              variant="danger"
              loading={deleteMutation.isPending}
              onClick={() => {
                if (deleteTarget) deleteMutation.mutate(deleteTarget);
              }}
            >
              Delete address
            </Button>
          </>
        }
      >
        {deleteTarget && (
          <div className="rounded-xl border border-border bg-surface-2 px-4 py-3 text-sm">
            <p className="font-semibold text-text">{deleteTarget.full_name}</p>
            <p className="mt-1 leading-relaxed text-muted">
              {[deleteTarget.line1, deleteTarget.line2].filter(Boolean).join(', ')}
              <br />
              {deleteTarget.city}, {deleteTarget.state} {deleteTarget.pincode}
            </p>
          </div>
        )}
      </Modal>
    </section>
  );
}

export default AddressesTab;
