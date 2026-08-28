import type { ComponentType } from 'react';
import { motion } from 'framer-motion';
import {
  Banknote,
  Check,
  CreditCard,
  Landmark,
  Smartphone,
  type LucideProps,
} from 'lucide-react';
import { PAYMENT_METHODS } from '@/lib/constants';
import { useReducedMotion } from '@/hooks/useMediaQuery';
import { cn } from '@/lib/utils';
import type { PaymentMethod } from '@/types';

export interface PaymentMethodsProps {
  value: PaymentMethod;
  onChange: (method: PaymentMethod) => void;
  disabled?: boolean;
  className?: string;
}

const ICONS: Record<PaymentMethod, ComponentType<LucideProps>> = {
  upi: Smartphone,
  card: CreditCard,
  netbanking: Landmark,
  cod: Banknote,
};

/** Radio cards for every payment method the API accepts. */
export function PaymentMethods({
  value,
  onChange,
  disabled = false,
  className,
}: PaymentMethodsProps) {
  const reduceMotion = useReducedMotion();

  return (
    <div
      role="radiogroup"
      aria-label="Payment method"
      className={cn('grid gap-3 sm:grid-cols-2', className)}
    >
      {PAYMENT_METHODS.map((method, index) => {
        const Icon = ICONS[method.value];
        const selected = value === method.value;

        return (
          <motion.label
            key={method.value}
            initial={reduceMotion ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: 0.28,
              delay: reduceMotion ? 0 : index * 0.05,
              ease: [0.16, 1, 0.3, 1],
            }}
            className={cn(
              'relative flex cursor-pointer items-start gap-3 rounded-2xl border p-4 transition-all duration-200 ease-spring',
              selected
                ? 'border-brand bg-brand/5 shadow-glow'
                : 'border-border bg-surface hover:border-brand/50 hover:bg-surface-2/50',
              disabled && 'cursor-not-allowed opacity-60',
            )}
          >
            <input
              type="radio"
              name="payment-method"
              value={method.value}
              checked={selected}
              disabled={disabled}
              onChange={() => onChange(method.value)}
              className="peer sr-only"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 rounded-2xl ring-brand ring-offset-2 ring-offset-bg peer-focus-visible:ring-2"
            />

            <span
              aria-hidden="true"
              className={cn(
                'flex h-10 w-10 shrink-0 items-center justify-center rounded-xl transition-colors duration-200',
                selected ? 'bg-brand/15 text-brand' : 'bg-surface-2 text-muted',
              )}
            >
              <Icon className="h-5 w-5" />
            </span>

            <span className="min-w-0 flex-1">
              <span className="flex items-center justify-between gap-2">
                <span className="font-medium text-text">{method.label}</span>
                <span
                  aria-hidden="true"
                  className={cn(
                    'flex h-5 w-5 shrink-0 items-center justify-center rounded-full border transition-all duration-200',
                    selected ? 'border-brand bg-brand text-white' : 'border-border bg-surface',
                  )}
                >
                  {selected && <Check className="h-3 w-3" strokeWidth={3} />}
                </span>
              </span>
              <span className="mt-0.5 block text-xs leading-relaxed text-muted">
                {method.description}
              </span>
            </span>
          </motion.label>
        );
      })}
    </div>
  );
}

export default PaymentMethods;
