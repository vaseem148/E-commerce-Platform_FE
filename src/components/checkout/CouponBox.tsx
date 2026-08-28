import { useState, type FormEvent } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { AlertCircle, BadgePercent, Tag, X } from 'lucide-react';
import { Button, IconButton, Input } from '@/components/ui';
import { useApplyCoupon, useRemoveCoupon } from '@/hooks/useCart';
import { getErrorMessage } from '@/lib/api';
import { formatPrice } from '@/lib/format';
import { useReducedMotion } from '@/hooks/useMediaQuery';
import { cn } from '@/lib/utils';
import type { CartCoupon } from '@/types';

export interface CouponBoxProps {
  coupon: CartCoupon | null;
  disabled?: boolean;
  className?: string;
}

function couponBenefit(coupon: CartCoupon): string {
  return coupon.type === 'percent'
    ? `${coupon.value}% off this order`
    : `${formatPrice(coupon.value)} off this order`;
}

/** Apply or clear a discount code, surfacing the API's own message inline. */
export function CouponBox({ coupon, disabled = false, className }: CouponBoxProps) {
  const reduceMotion = useReducedMotion();
  const [code, setCode] = useState('');
  const [error, setError] = useState<string | null>(null);

  const applyCoupon = useApplyCoupon();
  const removeCoupon = useRemoveCoupon();

  const busy = applyCoupon.isPending || removeCoupon.isPending;

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = code.trim();

    if (!trimmed) {
      setError('Enter a coupon code to apply.');
      return;
    }

    setError(null);
    applyCoupon.mutate(
      { code: trimmed },
      {
        onSuccess: () => setCode(''),
        onError: (mutationError) => setError(getErrorMessage(mutationError)),
      },
    );
  };

  const handleRemove = () => {
    setError(null);
    removeCoupon.mutate(undefined, {
      onError: (mutationError) => setError(getErrorMessage(mutationError)),
    });
  };

  return (
    <div className={cn('border-t border-border pt-5', className)}>
      {coupon ? (
        <motion.div
          initial={reduceMotion ? false : { opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
          className="flex items-center gap-3 rounded-xl border border-success/30 bg-success/8 p-3"
        >
          <span
            aria-hidden="true"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-success/15 text-success"
          >
            <BadgePercent className="h-4 w-4" />
          </span>

          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-text">{coupon.code}</p>
            <p className="truncate text-xs text-success">{couponBenefit(coupon)}</p>
          </div>

          <IconButton
            label={`Remove coupon ${coupon.code}`}
            size="sm"
            disabled={disabled || busy}
            onClick={handleRemove}
            className="hover:bg-danger/10 hover:text-danger"
          >
            <X />
          </IconButton>
        </motion.div>
      ) : (
        <form onSubmit={handleSubmit} noValidate>
          <label
            htmlFor="coupon-code"
            className="mb-2 flex items-center gap-1.5 text-sm font-medium text-text"
          >
            <Tag className="h-4 w-4 text-muted" aria-hidden="true" />
            Have a coupon?
          </label>

          <div className="flex items-start gap-2">
            <Input
              id="coupon-code"
              value={code}
              autoComplete="off"
              spellCheck={false}
              placeholder="Enter code"
              disabled={disabled || busy}
              onChange={(event) => {
                setCode(event.target.value.toUpperCase());
                if (error) setError(null);
              }}
              className="uppercase"
            />
            <Button
              type="submit"
              variant="secondary"
              loading={applyCoupon.isPending}
              disabled={disabled || busy}
              className="shrink-0"
            >
              Apply
            </Button>
          </div>

          {!error && (
            <p className="mt-2 text-xs text-muted">
              Try <span className="font-semibold text-text">WELCOME10</span> for 10% off your
              first order.
            </p>
          )}
        </form>
      )}

      <AnimatePresence>
        {error && (
          <motion.p
            role="alert"
            initial={reduceMotion ? false : { opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="mt-2 flex items-start gap-1.5 text-xs font-medium text-danger"
          >
            <AlertCircle className="mt-px h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            {error}
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  );
}

export default CouponBox;
