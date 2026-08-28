import { Info, Lock } from 'lucide-react';
import { Input } from '@/components/ui';
import { cn } from '@/lib/utils';

/* ------------------------------------------------------------------ */
/* Model                                                               */
/* ------------------------------------------------------------------ */

export interface CardDetails {
  /** Digits with the display spaces still in, e.g. "4111 1111 1111 1111". */
  number: string;
  name: string;
  /** "MM/YY" */
  expiry: string;
  cvv: string;
}

export type CardFieldErrors = Partial<Record<keyof CardDetails, string>>;

export const EMPTY_CARD: CardDetails = {
  number: '',
  name: '',
  expiry: '',
  cvv: '',
};

/** A demo card number that satisfies every rule in this form. */
export const DEMO_CARD_NUMBER = '4111 1111 1111 1111';

/* ------------------------------------------------------------------ */
/* Helpers                                                             */
/* ------------------------------------------------------------------ */

function onlyDigits(value: string): string {
  return value.replace(/\D/g, '');
}

/** Regroup a card number into blocks of four. */
export function formatCardNumber(value: string): string {
  const digits = onlyDigits(value).slice(0, 19);
  const groups = digits.match(/.{1,4}/g);
  return groups ? groups.join(' ') : '';
}

/** Insert the slash as the user types an MM/YY expiry. */
export function formatExpiry(value: string): string {
  const digits = onlyDigits(value).slice(0, 4);
  if (digits.length <= 2) return digits;
  return `${digits.slice(0, 2)}/${digits.slice(2)}`;
}

/** The Luhn mod-10 checksum every real card number satisfies. */
export function luhnCheck(value: string): boolean {
  const digits = onlyDigits(value);
  if (digits.length < 12) return false;

  let sum = 0;
  let double = false;

  for (let index = digits.length - 1; index >= 0; index -= 1) {
    let digit = Number(digits[index]);
    if (double) {
      digit *= 2;
      if (digit > 9) digit -= 9;
    }
    sum += digit;
    double = !double;
  }

  return sum % 10 === 0;
}

/** Best-effort issuer name from the leading digits. */
export function cardBrand(value: string): string | null {
  const digits = onlyDigits(value);
  if (!digits) return null;
  if (/^4/.test(digits)) return 'Visa';
  if (/^(5[1-5]|2[2-7])/.test(digits)) return 'Mastercard';
  if (/^3[47]/.test(digits)) return 'Amex';
  if (/^(60|65|81|82|508)/.test(digits)) return 'RuPay';
  return null;
}

/** All card rules in one place so the checkout can gate the step on it. */
export function validateCard(details: CardDetails): CardFieldErrors {
  const errors: CardFieldErrors = {};

  const digits = onlyDigits(details.number);
  if (!digits) {
    errors.number = 'Card number is required.';
  } else if (digits.length < 13 || digits.length > 19) {
    errors.number = 'Enter the full card number.';
  } else if (!luhnCheck(digits)) {
    errors.number = 'That card number is not valid.';
  }

  if (!details.name.trim()) {
    errors.name = 'Name on card is required.';
  } else if (details.name.trim().length < 2) {
    errors.name = 'Enter the name exactly as printed on the card.';
  }

  const expiryDigits = onlyDigits(details.expiry);
  if (!expiryDigits) {
    errors.expiry = 'Expiry is required.';
  } else if (expiryDigits.length !== 4) {
    errors.expiry = 'Use the MM/YY format.';
  } else {
    const month = Number(expiryDigits.slice(0, 2));
    const year = 2000 + Number(expiryDigits.slice(2));
    const now = new Date();
    const currentMonth = now.getMonth() + 1;
    const currentYear = now.getFullYear();

    if (month < 1 || month > 12) {
      errors.expiry = 'Month must be between 01 and 12.';
    } else if (year < currentYear || (year === currentYear && month < currentMonth)) {
      errors.expiry = 'This card has expired.';
    } else if (year > currentYear + 20) {
      errors.expiry = 'Check the expiry year.';
    }
  }

  const cvv = onlyDigits(details.cvv);
  const isAmex = cardBrand(details.number) === 'Amex';
  const expectedCvv = isAmex ? 4 : 3;
  if (!cvv) {
    errors.cvv = 'CVV is required.';
  } else if (cvv.length !== expectedCvv) {
    errors.cvv = `CVV must be ${expectedCvv} digits.`;
  }

  return errors;
}

/* ------------------------------------------------------------------ */
/* Form                                                                */
/* ------------------------------------------------------------------ */

export interface CardFormProps {
  value: CardDetails;
  onChange: (value: CardDetails) => void;
  errors?: CardFieldErrors;
  disabled?: boolean;
  className?: string;
}

/**
 * Mock card entry. Nothing here is transmitted anywhere: the fields exist so
 * the checkout flow feels complete, and only the payment *method* is sent to
 * the API when the order is placed.
 */
export function CardForm({
  value,
  onChange,
  errors = {},
  disabled = false,
  className,
}: CardFormProps) {
  const brand = cardBrand(value.number);

  const update = <K extends keyof CardDetails>(key: K, next: CardDetails[K]) => {
    onChange({ ...value, [key]: next });
  };

  return (
    <div className={cn('space-y-4', className)}>
      <p className="flex items-start gap-2 rounded-xl border border-brand/25 bg-brand/5 px-3.5 py-2.5 text-xs leading-relaxed text-muted">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-brand" aria-hidden="true" />
        <span>
          <span className="font-semibold text-text">Demo only.</span> Nexa does not process real
          payments. These details are validated in your browser and are never sent to the server
          or stored anywhere. Use{' '}
          <span className="font-semibold text-text">{DEMO_CARD_NUMBER}</span> with any future
          expiry.
        </span>
      </p>

      <Input
        label="Card number"
        required
        inputMode="numeric"
        autoComplete="off"
        placeholder="1234 5678 9012 3456"
        value={value.number}
        error={errors.number}
        disabled={disabled}
        onChange={(event) => update('number', formatCardNumber(event.target.value))}
        rightIcon={
          brand ? (
            <span className="text-[0.6875rem] font-semibold uppercase tracking-wide text-brand">
              {brand}
            </span>
          ) : (
            <Lock />
          )
        }
      />

      <Input
        label="Name on card"
        required
        autoComplete="off"
        placeholder="PRIYA SHARMA"
        value={value.name}
        error={errors.name}
        disabled={disabled}
        onChange={(event) => update('name', event.target.value)}
      />

      <div className="grid gap-4 sm:grid-cols-2">
        <Input
          label="Expiry (MM/YY)"
          required
          inputMode="numeric"
          autoComplete="off"
          placeholder="09/29"
          maxLength={5}
          value={value.expiry}
          error={errors.expiry}
          disabled={disabled}
          onChange={(event) => update('expiry', formatExpiry(event.target.value))}
        />

        <Input
          label="CVV"
          required
          type="password"
          inputMode="numeric"
          autoComplete="off"
          placeholder="123"
          maxLength={4}
          value={value.cvv}
          error={errors.cvv}
          disabled={disabled}
          onChange={(event) => update('cvv', onlyDigits(event.target.value).slice(0, 4))}
        />
      </div>
    </div>
  );
}

export default CardForm;
