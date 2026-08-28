import { useEffect, useState, type FormEvent } from 'react';
import { AlertCircle } from 'lucide-react';
import { Button, Input, Modal, Select, Switch } from '@/components/ui';
import { formatPrice } from '@/lib/format';
import type { Coupon, CouponInput, CouponType } from '@/types';

export interface CouponModalProps {
  open: boolean;
  /** Null creates a new coupon; a coupon edits that one. */
  coupon: Coupon | null;
  submitting: boolean;
  /** Message from the API that belongs on the code field (duplicate codes). */
  codeError: string | null;
  /** Any other API failure, shown as a banner. */
  formError: string | null;
  onSubmit: (values: CouponInput) => void;
  onClose: () => void;
}

interface FormState {
  code: string;
  type: CouponType;
  value: string;
  minOrder: string;
  maxDiscount: string;
  isActive: boolean;
  expiresAt: string;
}

type FieldErrors = Partial<Record<'code' | 'value' | 'minOrder' | 'maxDiscount', string>>;

const TYPE_OPTIONS = [
  { value: 'percent', label: 'Percentage off' },
  { value: 'flat', label: 'Flat amount off' },
];

const EMPTY: FormState = {
  code: '',
  type: 'percent',
  value: '',
  minOrder: '0',
  maxDiscount: '',
  isActive: true,
  expiresAt: '',
};

function pad(value: number): string {
  return String(value).padStart(2, '0');
}

/** ISO datetime -> the yyyy-mm-dd a date input expects. */
function toDateInput(value: string | null): string {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

/** yyyy-mm-dd -> an ISO datetime at the end of that day. */
function fromDateInput(value: string): string | null {
  if (!value) return null;
  const date = new Date(`${value}T23:59:59`);
  return Number.isNaN(date.getTime()) ? null : date.toISOString();
}

function fromCoupon(coupon: Coupon | null): FormState {
  if (!coupon) return EMPTY;
  return {
    code: coupon.code,
    type: coupon.type,
    value: String(coupon.value),
    minOrder: String(coupon.min_order),
    maxDiscount: coupon.max_discount === null ? '' : String(coupon.max_discount),
    isActive: coupon.is_active,
    expiresAt: toDateInput(coupon.expires_at),
  };
}

function isCouponType(value: string): value is CouponType {
  return value === 'percent' || value === 'flat';
}

/** Create / edit dialog for a discount code, with client-side validation. */
export function CouponModal({
  open,
  coupon,
  submitting,
  codeError,
  formError,
  onSubmit,
  onClose,
}: CouponModalProps) {
  const [form, setForm] = useState<FormState>(EMPTY);
  const [errors, setErrors] = useState<FieldErrors>({});

  useEffect(() => {
    if (open) {
      setForm(fromCoupon(coupon));
      setErrors({});
    }
  }, [open, coupon]);

  const set = <K extends keyof FormState>(key: K, value: FormState[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (key in errors) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[key as keyof FieldErrors];
        return next;
      });
    }
  };

  const validate = (): FieldErrors => {
    const next: FieldErrors = {};

    const code = form.code.trim().toUpperCase().replace(/\s+/g, '');
    if (!code) next.code = 'A coupon code is required.';
    else if (code.length < 2) next.code = 'Use at least 2 characters.';
    else if (code.length > 40) next.code = 'Keep it under 40 characters.';
    else if (!/^[A-Z0-9_-]+$/.test(code)) {
      next.code = 'Use letters, numbers, hyphens and underscores only.';
    }

    const value = Number(form.value);
    if (!form.value.trim() || Number.isNaN(value)) next.value = 'Enter a discount value.';
    else if (value <= 0) next.value = 'The value must be greater than zero.';
    else if (form.type === 'percent' && value > 100) {
      next.value = 'A percentage coupon cannot exceed 100%.';
    }

    const minOrder = Number(form.minOrder || '0');
    if (Number.isNaN(minOrder) || minOrder < 0) {
      next.minOrder = 'Enter zero or a positive amount.';
    }

    if (form.maxDiscount.trim()) {
      const maxDiscount = Number(form.maxDiscount);
      if (Number.isNaN(maxDiscount) || maxDiscount < 0) {
        next.maxDiscount = 'Enter zero or a positive amount.';
      }
    }

    return next;
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const found = validate();
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    onSubmit({
      code: form.code.trim().toUpperCase().replace(/\s+/g, ''),
      type: form.type,
      value: Number(form.value),
      min_order: Number(form.minOrder || '0'),
      max_discount: form.maxDiscount.trim() ? Number(form.maxDiscount) : null,
      is_active: form.isActive,
      expires_at: fromDateInput(form.expiresAt),
    });
  };

  const parsedValue = Number(form.value);
  const previewValue = Number.isFinite(parsedValue) && parsedValue > 0 ? parsedValue : 0;

  return (
    <Modal
      open={open}
      onClose={onClose}
      size="md"
      title={coupon ? `Edit ${coupon.code}` : 'New coupon'}
      description={
        coupon
          ? 'Update this discount code. Changes apply to new carts immediately.'
          : 'Create a discount code customers can apply at checkout.'
      }
      footer={
        <>
          <Button variant="ghost" onClick={onClose} disabled={submitting}>
            Cancel
          </Button>
          <Button type="submit" form="coupon-form" loading={submitting}>
            {coupon ? 'Save changes' : 'Create coupon'}
          </Button>
        </>
      }
    >
      <form id="coupon-form" noValidate onSubmit={handleSubmit} className="space-y-5">
        {formError && (
          <p
            role="alert"
            className="flex items-start gap-2 rounded-xl border border-danger/25 bg-danger/8 px-3.5 py-3 text-sm text-danger"
          >
            <AlertCircle aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0" />
            {formError}
          </p>
        )}

        <Input
          label="Coupon code"
          required
          value={form.code}
          onChange={(event) => set('code', event.target.value.toUpperCase())}
          placeholder="NEXA20"
          autoCapitalize="characters"
          spellCheck={false}
          className="font-mono uppercase tracking-wider"
          error={errors.code ?? codeError ?? undefined}
          hint={errors.code || codeError ? undefined : 'Always stored in upper case.'}
        />

        <div className="grid gap-4 sm:grid-cols-2">
          <Select
            label="Discount type"
            options={TYPE_OPTIONS}
            value={form.type}
            onChange={(event) => {
              const next = event.target.value;
              if (isCouponType(next)) set('type', next);
            }}
          />

          <Input
            label={form.type === 'percent' ? 'Percentage off' : 'Amount off (INR)'}
            required
            type="number"
            min={form.type === 'percent' ? 1 : 0}
            max={form.type === 'percent' ? 100 : undefined}
            step={form.type === 'percent' ? 1 : 10}
            inputMode="decimal"
            value={form.value}
            onChange={(event) => set('value', event.target.value)}
            placeholder={form.type === 'percent' ? '20' : '250'}
            error={errors.value}
            hint={
              errors.value
                ? undefined
                : form.type === 'percent'
                  ? `Takes ${previewValue}% off the cart subtotal.`
                  : `Takes ${formatPrice(previewValue)} off the cart subtotal.`
            }
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <Input
            label="Minimum order value (INR)"
            type="number"
            min={0}
            step={50}
            inputMode="decimal"
            value={form.minOrder}
            onChange={(event) => set('minOrder', event.target.value)}
            placeholder="0"
            error={errors.minOrder}
            hint={errors.minOrder ? undefined : 'Use 0 for no minimum.'}
          />

          <Input
            label="Maximum discount (INR)"
            type="number"
            min={0}
            step={50}
            inputMode="decimal"
            value={form.maxDiscount}
            onChange={(event) => set('maxDiscount', event.target.value)}
            placeholder="Optional"
            error={errors.maxDiscount}
            hint={errors.maxDiscount ? undefined : 'Caps how much a percentage code can take off.'}
          />
        </div>

        <Input
          label="Expires on"
          type="date"
          value={form.expiresAt}
          onChange={(event) => set('expiresAt', event.target.value)}
          hint="Leave blank for a code that never expires."
        />

        <div className="rounded-xl border border-border bg-surface-2/50 px-4 py-3.5">
          <Switch
            checked={form.isActive}
            onChange={(next) => set('isActive', next)}
            label="Active"
            description="Inactive codes are rejected at checkout."
          />
        </div>
      </form>
    </Modal>
  );
}

export default CouponModal;
