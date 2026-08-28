import { useMemo, useState, type FormEvent } from 'react';
import {
  useMutation,
  useQuery,
  useQueryClient,
  type UseQueryResult,
} from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { AlertCircle } from 'lucide-react';
import { Button, Checkbox, Input, Select } from '@/components/ui';
import { api, getErrorMessage } from '@/lib/api';
import { INDIAN_STATES } from '@/lib/constants';
import { useAuthStore } from '@/store/auth';
import { cn } from '@/lib/utils';
import type { Address, AddressInput } from '@/types';

/* ------------------------------------------------------------------ */
/* Address book data access                                            */
/* ------------------------------------------------------------------ */

export const addressKeys = {
  all: ['addresses'] as const,
};

/** The signed-in user's saved addresses, default first. */
export function useAddresses(): UseQueryResult<Address[]> {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);

  return useQuery({
    queryKey: addressKeys.all,
    queryFn: async () => {
      const { data } = await api.get<Address[]>('/addresses');
      return data;
    },
    enabled: isAuthenticated,
  });
}

export interface SaveAddressVariables {
  /** Omit to create, supply to update an existing address. */
  id?: number;
  input: AddressInput;
}

/** Create or update an address, then refresh the address book. */
export function useSaveAddress() {
  const queryClient = useQueryClient();

  return useMutation<Address, unknown, SaveAddressVariables>({
    mutationFn: async ({ id, input }) => {
      const { data } = id
        ? await api.patch<Address>(`/addresses/${id}`, input)
        : await api.post<Address>('/addresses', input);
      return data;
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: addressKeys.all });
    },
  });
}

/** Delete a saved address. */
export function useDeleteAddress() {
  const queryClient = useQueryClient();

  return useMutation<number, unknown, number>({
    mutationFn: async (id) => {
      await api.delete(`/addresses/${id}`);
      return id;
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: addressKeys.all });
      toast.success('Address deleted');
    },
    onError: (error) => {
      toast.error(getErrorMessage(error));
    },
  });
}

/* ------------------------------------------------------------------ */
/* Validation                                                          */
/* ------------------------------------------------------------------ */

export interface AddressFormValues {
  full_name: string;
  phone: string;
  line1: string;
  line2: string;
  city: string;
  state: string;
  pincode: string;
  is_default: boolean;
}

export type AddressFieldErrors = Partial<Record<keyof AddressFormValues, string>>;

const DIGITS = /^\d+$/;

/** Field-level rules mirroring what the API will accept. */
export function validateAddress(values: AddressFormValues): AddressFieldErrors {
  const errors: AddressFieldErrors = {};

  if (!values.full_name.trim()) {
    errors.full_name = 'Full name is required.';
  } else if (values.full_name.trim().length < 2) {
    errors.full_name = 'Please enter the full name.';
  }

  const phone = values.phone.trim();
  if (!phone) {
    errors.phone = 'Phone number is required.';
  } else if (!DIGITS.test(phone) || phone.length !== 10) {
    errors.phone = 'Enter a 10-digit mobile number.';
  }

  if (!values.line1.trim()) errors.line1 = 'Address line 1 is required.';
  if (!values.city.trim()) errors.city = 'City is required.';
  if (!values.state.trim()) errors.state = 'Select a state.';

  const pincode = values.pincode.trim();
  if (!pincode) {
    errors.pincode = 'PIN code is required.';
  } else if (!DIGITS.test(pincode) || pincode.length !== 6) {
    errors.pincode = 'Enter a 6-digit PIN code.';
  }

  return errors;
}

function toPayload(values: AddressFormValues): AddressInput {
  return {
    full_name: values.full_name.trim(),
    phone: values.phone.trim(),
    line1: values.line1.trim(),
    line2: values.line2.trim() ? values.line2.trim() : null,
    city: values.city.trim(),
    state: values.state.trim(),
    pincode: values.pincode.trim(),
    is_default: values.is_default,
  };
}

/* ------------------------------------------------------------------ */
/* Form                                                                */
/* ------------------------------------------------------------------ */

export interface AddressFormProps {
  /** Pass an address to edit it; omit to create a new one. */
  initial?: Address | null;
  /** Called with the saved address after a successful write. */
  onSaved?: (address: Address) => void;
  onCancel?: () => void;
  submitLabel?: string;
  cancelLabel?: string;
  className?: string;
}

/**
 * Self-contained add / edit address form: validates locally, writes through
 * the address API and reports the saved record back to its parent.
 */
export function AddressForm({
  initial = null,
  onSaved,
  onCancel,
  submitLabel,
  cancelLabel = 'Cancel',
  className,
}: AddressFormProps) {
  const user = useAuthStore((state) => state.user);
  const saveAddress = useSaveAddress();

  const [values, setValues] = useState<AddressFormValues>(() => ({
    full_name: initial?.full_name ?? user?.name ?? '',
    phone: initial?.phone ?? user?.phone ?? '',
    line1: initial?.line1 ?? '',
    line2: initial?.line2 ?? '',
    city: initial?.city ?? '',
    state: initial?.state ?? '',
    pincode: initial?.pincode ?? '',
    is_default: initial?.is_default ?? false,
  }));
  const [errors, setErrors] = useState<AddressFieldErrors>({});
  const [submitted, setSubmitted] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const stateOptions = useMemo(
    () => INDIAN_STATES.map((state) => ({ value: state, label: state })),
    [],
  );

  function setField<K extends keyof AddressFormValues>(
    key: K,
    value: AddressFormValues[K],
  ): void {
    setValues((previous) => {
      const next = { ...previous, [key]: value };
      if (submitted) setErrors(validateAddress(next));
      return next;
    });
    setFormError(null);
  }

  const digitsOnly = (value: string, max: number): string =>
    value.replace(/\D/g, '').slice(0, max);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitted(true);
    setFormError(null);

    const nextErrors = validateAddress(values);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    saveAddress.mutate(
      { id: initial?.id, input: toPayload(values) },
      {
        onSuccess: (address) => {
          toast.success(initial ? 'Address updated' : 'Address saved');
          onSaved?.(address);
        },
        onError: (error) => {
          const message = getErrorMessage(error);
          setFormError(message);
          toast.error(message);
        },
      },
    );
  };

  return (
    <form
      noValidate
      onSubmit={handleSubmit}
      className={cn('space-y-4', className)}
      aria-label={initial ? 'Edit address' : 'Add a new address'}
    >
      {formError && (
        <p
          role="alert"
          className="flex items-start gap-2 rounded-xl border border-danger/30 bg-danger/8 px-3.5 py-2.5 text-sm text-danger"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          {formError}
        </p>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <Input
          label="Full name"
          required
          autoComplete="name"
          placeholder="Priya Sharma"
          value={values.full_name}
          error={errors.full_name}
          onChange={(event) => setField('full_name', event.target.value)}
        />

        <Input
          label="Phone number"
          required
          type="tel"
          inputMode="numeric"
          autoComplete="tel-national"
          placeholder="9876543210"
          maxLength={10}
          value={values.phone}
          error={errors.phone}
          hint="10-digit mobile number for delivery updates"
          onChange={(event) => setField('phone', digitsOnly(event.target.value, 10))}
        />
      </div>

      <Input
        label="Address line 1"
        required
        autoComplete="address-line1"
        placeholder="Flat / house number, building, street"
        value={values.line1}
        error={errors.line1}
        onChange={(event) => setField('line1', event.target.value)}
      />

      <Input
        label="Address line 2"
        autoComplete="address-line2"
        placeholder="Area, landmark (optional)"
        value={values.line2}
        error={errors.line2}
        onChange={(event) => setField('line2', event.target.value)}
      />

      <div className="grid gap-4 sm:grid-cols-3">
        <Input
          label="City"
          required
          autoComplete="address-level2"
          placeholder="Bengaluru"
          value={values.city}
          error={errors.city}
          onChange={(event) => setField('city', event.target.value)}
        />

        <Select
          label="State"
          required
          placeholder="Select a state"
          options={stateOptions}
          value={values.state}
          error={errors.state}
          autoComplete="address-level1"
          onChange={(event) => setField('state', event.target.value)}
        />

        <Input
          label="PIN code"
          required
          inputMode="numeric"
          autoComplete="postal-code"
          placeholder="560001"
          maxLength={6}
          value={values.pincode}
          error={errors.pincode}
          onChange={(event) => setField('pincode', digitsOnly(event.target.value, 6))}
        />
      </div>

      <Checkbox
        checked={values.is_default}
        label="Set as my default delivery address"
        onChange={(event) => setField('is_default', event.target.checked)}
      />

      <div className="flex flex-wrap gap-3 pt-1">
        <Button type="submit" loading={saveAddress.isPending}>
          {submitLabel ?? (initial ? 'Save changes' : 'Save address')}
        </Button>

        {onCancel && (
          <Button
            type="button"
            variant="ghost"
            onClick={onCancel}
            disabled={saveAddress.isPending}
          >
            {cancelLabel}
          </Button>
        )}
      </div>
    </form>
  );
}

export default AddressForm;
