import { INDIAN_STATES } from '@/lib/constants';
import { Checkbox, Input, Select } from '@/components/ui';
import type { Address, AddressInput } from '@/types';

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

export type AddressErrors = Partial<Record<keyof AddressFormValues, string>>;

export const EMPTY_ADDRESS: AddressFormValues = {
  full_name: '',
  phone: '',
  line1: '',
  line2: '',
  city: '',
  state: '',
  pincode: '',
  is_default: false,
};

const STATE_OPTIONS = INDIAN_STATES.map((state) => ({ value: state, label: state }));

/** Address row -> editable form values. */
export function toAddressForm(address: Address): AddressFormValues {
  return {
    full_name: address.full_name,
    phone: address.phone,
    line1: address.line1,
    line2: address.line2 ?? '',
    city: address.city,
    state: address.state,
    pincode: address.pincode,
    is_default: address.is_default,
  };
}

/** Form values -> the payload the API expects. */
export function toAddressPayload(values: AddressFormValues): AddressInput {
  return {
    full_name: values.full_name.trim(),
    phone: values.phone.trim(),
    line1: values.line1.trim(),
    line2: values.line2.trim() || null,
    city: values.city.trim(),
    state: values.state.trim(),
    pincode: values.pincode.trim(),
    is_default: values.is_default,
  };
}

/** Mirrors the backend's address rules so failures surface before the request. */
export function validateAddress(values: AddressFormValues): AddressErrors {
  const errors: AddressErrors = {};

  if (values.full_name.trim().length < 2) {
    errors.full_name = 'Enter the full name for this address.';
  }
  if (!/^[+\d][\d\s-]{7,19}$/.test(values.phone.trim())) {
    errors.phone = 'Enter a valid contact number.';
  }
  if (values.line1.trim().length < 4) {
    errors.line1 = 'Enter the house or flat number and street.';
  }
  if (values.city.trim().length < 2) {
    errors.city = 'Enter a city.';
  }
  if (!values.state.trim()) {
    errors.state = 'Choose a state.';
  }
  if (!/^\d{6}$/.test(values.pincode.trim())) {
    errors.pincode = 'A PIN code is 6 digits.';
  }

  return errors;
}

export interface AddressFieldsProps {
  values: AddressFormValues;
  errors: AddressErrors;
  onChange: (patch: Partial<AddressFormValues>) => void;
  /** Hide the "make default" checkbox (e.g. when editing the only address). */
  hideDefaultToggle?: boolean;
  disabled?: boolean;
}

/** The shared field set for creating and editing a shipping address. */
export function AddressFields({
  values,
  errors,
  onChange,
  hideDefaultToggle = false,
  disabled = false,
}: AddressFieldsProps) {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
      <Input
        label="Full name"
        required
        autoComplete="name"
        placeholder="Aarav Sharma"
        value={values.full_name}
        error={errors.full_name}
        disabled={disabled}
        onChange={(event) => onChange({ full_name: event.target.value })}
      />

      <Input
        label="Phone"
        required
        type="tel"
        inputMode="tel"
        autoComplete="tel"
        placeholder="98765 43210"
        value={values.phone}
        error={errors.phone}
        disabled={disabled}
        onChange={(event) => onChange({ phone: event.target.value })}
      />

      <div className="sm:col-span-2">
        <Input
          label="Address line 1"
          required
          autoComplete="address-line1"
          placeholder="Flat 402, Sunrise Residency"
          value={values.line1}
          error={errors.line1}
          disabled={disabled}
          onChange={(event) => onChange({ line1: event.target.value })}
        />
      </div>

      <div className="sm:col-span-2">
        <Input
          label="Address line 2"
          autoComplete="address-line2"
          placeholder="Landmark, area (optional)"
          value={values.line2}
          error={errors.line2}
          disabled={disabled}
          onChange={(event) => onChange({ line2: event.target.value })}
        />
      </div>

      <Input
        label="City"
        required
        autoComplete="address-level2"
        placeholder="Bengaluru"
        value={values.city}
        error={errors.city}
        disabled={disabled}
        onChange={(event) => onChange({ city: event.target.value })}
      />

      <Select
        label="State"
        required
        placeholder="Select a state"
        options={STATE_OPTIONS}
        value={values.state}
        error={errors.state}
        disabled={disabled}
        onChange={(event) => onChange({ state: event.target.value })}
      />

      <Input
        label="PIN code"
        required
        inputMode="numeric"
        autoComplete="postal-code"
        maxLength={6}
        placeholder="560001"
        value={values.pincode}
        error={errors.pincode}
        disabled={disabled}
        onChange={(event) =>
          onChange({ pincode: event.target.value.replace(/\D/g, '').slice(0, 6) })
        }
      />

      {!hideDefaultToggle && (
        <div className="flex items-end sm:col-span-2">
          <Checkbox
            label="Make this my default delivery address"
            checked={values.is_default}
            disabled={disabled}
            onChange={(event) => onChange({ is_default: event.target.checked })}
          />
        </div>
      )}
    </div>
  );
}

export default AddressFields;
