import { useEffect, useMemo, useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Lock,
  MapPin,
  Package,
  Plus,
  Truck,
} from 'lucide-react';
import {
  Button,
  Card,
  CardBody,
  CardHeader,
  CardTitle,
  EmptyState,
  Skeleton,
  Textarea,
} from '@/components/ui';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { PageHeader } from '@/components/common/PageHeader';
import { ErrorState } from '@/components/common/ErrorState';
import { ImageWithFallback } from '@/components/common/ImageWithFallback';
import { AddressCard } from '@/components/checkout/AddressCard';
import { AddressForm, useAddresses } from '@/components/checkout/AddressForm';
import {
  CardForm,
  EMPTY_CARD,
  validateCard,
  type CardDetails,
  type CardFieldErrors,
} from '@/components/checkout/CardForm';
import { CheckoutSteps, type CheckoutStep } from '@/components/checkout/CheckoutSteps';
import { OrderSummary, OrderSummarySkeleton } from '@/components/checkout/OrderSummary';
import { PaymentMethods } from '@/components/checkout/PaymentMethods';
import { cartKeys, useCart } from '@/hooks/useCart';
import { useReducedMotion } from '@/hooks/useMediaQuery';
import { api, getErrorMessage } from '@/lib/api';
import { PAYMENT_METHOD_MAP } from '@/lib/constants';
import { formatDate, formatPrice } from '@/lib/format';
import type { Address, CreateOrderPayload, Order, PaymentMethod } from '@/types';

const STEPS: CheckoutStep[] = [
  { id: 'address', label: 'Address', description: 'Where it ships' },
  { id: 'payment', label: 'Payment', description: 'How you pay' },
  { id: 'review', label: 'Review', description: 'Confirm and place' },
];

const DELIVERY_DAYS = 5;

function estimatedDelivery(days = DELIVERY_DAYS): Date {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return date;
}

function AddressListSkeleton() {
  return (
    <div className="grid gap-3 sm:grid-cols-2" aria-hidden="true">
      {Array.from({ length: 2 }).map((_, index) => (
        <div key={index} className="rounded-2xl border border-border bg-surface p-4">
          <Skeleton className="h-4 w-32" />
          <Skeleton className="mt-3 h-3 w-full" />
          <Skeleton className="mt-2 h-3 w-3/4" />
          <Skeleton className="mt-2 h-3 w-1/2" />
        </div>
      ))}
    </div>
  );
}

function StepAlert({ message }: { message: string }) {
  return (
    <p
      role="alert"
      className="flex items-start gap-2 rounded-xl border border-danger/30 bg-danger/8 px-3.5 py-2.5 text-sm text-danger"
    >
      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
      {message}
    </p>
  );
}

export function Checkout() {
  useDocumentTitle('Checkout');
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const reduceMotion = useReducedMotion();

  const cartQuery = useCart();
  const addressQuery = useAddresses();

  const [step, setStep] = useState(0);
  const [selectedAddressId, setSelectedAddressId] = useState<number | null>(null);
  const [showAddressForm, setShowAddressForm] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('upi');
  const [card, setCard] = useState<CardDetails>(EMPTY_CARD);
  const [cardErrors, setCardErrors] = useState<CardFieldErrors>({});
  const [notes, setNotes] = useState('');
  const [stepError, setStepError] = useState<string | null>(null);
  const [orderError, setOrderError] = useState<string | null>(null);
  const [placed, setPlaced] = useState(false);

  const cart = cartQuery.data;
  const addresses = useMemo(() => addressQuery.data ?? [], [addressQuery.data]);
  const items = cart?.items ?? [];

  /* Pick the default address as soon as the address book arrives. */
  useEffect(() => {
    if (addresses.length === 0) return;
    setSelectedAddressId((current) => {
      if (current !== null && addresses.some((address) => address.id === current)) return current;
      const preferred = addresses.find((address) => address.is_default) ?? addresses[0];
      return preferred ? preferred.id : null;
    });
  }, [addresses]);

  /* With no saved address there is nothing to choose - open the form. */
  useEffect(() => {
    if (addressQuery.isSuccess && addresses.length === 0) setShowAddressForm(true);
  }, [addressQuery.isSuccess, addresses.length]);

  const selectedAddress: Address | null =
    addresses.find((address) => address.id === selectedAddressId) ?? null;

  const blockedItem = items.find(
    (item) => item.product.stock <= 0 || item.quantity > item.product.stock,
  );

  const placeOrder = useMutation<Order, unknown, CreateOrderPayload>({
    mutationFn: async (payload) => {
      const { data } = await api.post<Order>('/orders', payload);
      return data;
    },
    onSuccess: (order) => {
      setPlaced(true);
      setOrderError(null);
      queryClient.setQueryData(['orders', 'detail', order.order_number], order);
      void queryClient.invalidateQueries({ queryKey: cartKeys.all });
      void queryClient.invalidateQueries({ queryKey: ['orders'] });
      void queryClient.invalidateQueries({ queryKey: ['products'] });
      toast.success(`Order ${order.order_number} placed`);
      navigate(`/order-success/${order.order_number}`, { replace: true });
    },
    onError: (error) => {
      const message = getErrorMessage(error);
      setOrderError(message);
      toast.error(message);
    },
  });

  /* An empty cart has nothing to check out - unless we just emptied it. */
  if (
    !placed &&
    !placeOrder.isPending &&
    cartQuery.isSuccess &&
    items.length === 0
  ) {
    return <Navigate to="/cart" replace />;
  }

  const goToStep = (next: number) => {
    setStepError(null);
    setStep(next);
  };

  const handleContinue = () => {
    if (step === 0) {
      if (!selectedAddressId) {
        setStepError('Select a delivery address, or add a new one, to continue.');
        return;
      }
    }

    if (step === 1 && paymentMethod === 'card') {
      const errors = validateCard(card);
      setCardErrors(errors);
      if (Object.keys(errors).length > 0) {
        setStepError('Check the card details below before continuing.');
        return;
      }
    }

    goToStep(Math.min(step + 1, STEPS.length - 1));
  };

  const handlePlaceOrder = () => {
    if (!selectedAddressId) {
      setStep(0);
      setStepError('Select a delivery address to continue.');
      return;
    }

    if (blockedItem) {
      setOrderError(
        `${blockedItem.product.name} is no longer available in that quantity. Update your cart to continue.`,
      );
      return;
    }

    setOrderError(null);
    placeOrder.mutate({
      address_id: selectedAddressId,
      payment_method: paymentMethod,
      ...(notes.trim() ? { notes: notes.trim() } : {}),
    });
  };

  const handleAddressSaved = (address: Address) => {
    setSelectedAddressId(address.id);
    setShowAddressForm(false);
    setStepError(null);
  };

  const busy = placeOrder.isPending;

  /* ---------------------------------------------------------------- */
  /* Steps                                                            */
  /* ---------------------------------------------------------------- */

  const renderAddressStep = () => {
    if (addressQuery.isLoading) return <AddressListSkeleton />;

    if (addressQuery.isError) {
      return (
        <ErrorState
          compact
          title="We could not load your addresses"
          error={addressQuery.error}
          onRetry={() => void addressQuery.refetch()}
        />
      );
    }

    return (
      <div className="space-y-5">
        {addresses.length > 0 ? (
          <div
            role="radiogroup"
            aria-label="Delivery address"
            className="grid gap-3 sm:grid-cols-2"
          >
            {addresses.map((address) => (
              <AddressCard
                key={address.id}
                address={address}
                name="checkout-address"
                selected={address.id === selectedAddressId}
                onSelect={() => {
                  setSelectedAddressId(address.id);
                  setStepError(null);
                }}
              />
            ))}
          </div>
        ) : (
          !showAddressForm && (
            <EmptyState
              icon={<MapPin />}
              title="No saved addresses yet"
              description="Add the address you would like this order delivered to."
              action={
                <Button
                  leftIcon={<Plus className="h-4 w-4" />}
                  onClick={() => setShowAddressForm(true)}
                >
                  Add an address
                </Button>
              }
            />
          )
        )}

        {showAddressForm ? (
          <div className="rounded-2xl border border-border bg-surface-2/40 p-4 sm:p-5">
            <h3 className="mb-4 font-display text-sm font-semibold text-text">
              Add a delivery address
            </h3>
            <AddressForm
              onSaved={handleAddressSaved}
              onCancel={
                addresses.length > 0 ? () => setShowAddressForm(false) : undefined
              }
              submitLabel="Save and use this address"
            />
          </div>
        ) : (
          addresses.length > 0 && (
            <Button
              variant="outline"
              leftIcon={<Plus className="h-4 w-4" />}
              onClick={() => setShowAddressForm(true)}
            >
              Add a new address
            </Button>
          )
        )}
      </div>
    );
  };

  const renderPaymentStep = () => (
    <div className="space-y-5">
      <PaymentMethods
        value={paymentMethod}
        disabled={busy}
        onChange={(method) => {
          setPaymentMethod(method);
          setStepError(null);
          setCardErrors({});
        }}
      />

      {paymentMethod === 'card' && (
        <motion.div
          initial={reduceMotion ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
          className="rounded-2xl border border-border bg-surface-2/40 p-4 sm:p-5"
        >
          <CardForm
            value={card}
            errors={cardErrors}
            disabled={busy}
            onChange={(next) => {
              setCard(next);
              if (Object.keys(cardErrors).length > 0) setCardErrors(validateCard(next));
            }}
          />
        </motion.div>
      )}

      {paymentMethod === 'cod' && (
        <p className="rounded-xl border border-border bg-surface-2/60 px-3.5 py-2.5 text-xs leading-relaxed text-muted">
          Keep the exact amount ready. Our delivery partner accepts cash and UPI at the door.
        </p>
      )}

      {(paymentMethod === 'upi' || paymentMethod === 'netbanking') && (
        <p className="rounded-xl border border-brand/25 bg-brand/5 px-3.5 py-2.5 text-xs leading-relaxed text-muted">
          <span className="font-semibold text-text">Demo only.</span> Nexa does not process real
          payments - placing the order simply marks it as paid so you can follow the rest of the
          flow.
        </p>
      )}
    </div>
  );

  const renderReviewStep = () => (
    <div className="space-y-6">
      {orderError && <StepAlert message={orderError} />}

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <h3 className="mb-2 flex items-center gap-1.5 text-sm font-semibold text-text">
            <MapPin className="h-4 w-4 text-muted" aria-hidden="true" />
            Delivering to
          </h3>
          {selectedAddress ? (
            <AddressCard address={selectedAddress} />
          ) : (
            <p className="text-sm text-muted">No address selected.</p>
          )}
          <Button variant="ghost" size="sm" className="mt-2" onClick={() => goToStep(0)}>
            Change address
          </Button>
        </div>

        <div>
          <h3 className="mb-2 flex items-center gap-1.5 text-sm font-semibold text-text">
            <Lock className="h-4 w-4 text-muted" aria-hidden="true" />
            Paying with
          </h3>
          <div className="rounded-2xl border border-border bg-surface p-4">
            <p className="font-semibold text-text">{PAYMENT_METHOD_MAP[paymentMethod].label}</p>
            <p className="mt-1 text-sm text-muted">
              {PAYMENT_METHOD_MAP[paymentMethod].description}
            </p>
            {paymentMethod === 'card' && card.number && (
              <p className="mt-2 text-sm font-medium tabular-nums text-text">
                Card ending {card.number.replace(/\D/g, '').slice(-4)}
              </p>
            )}
          </div>
          <Button variant="ghost" size="sm" className="mt-2" onClick={() => goToStep(1)}>
            Change payment method
          </Button>
        </div>
      </div>

      <div>
        <h3 className="mb-3 flex items-center gap-1.5 text-sm font-semibold text-text">
          <Package className="h-4 w-4 text-muted" aria-hidden="true" />
          {items.length === 1 ? '1 item' : `${items.length} items`} in this order
        </h3>

        <ul className="divide-y divide-border rounded-2xl border border-border bg-surface">
          {items.map((item) => (
            <li key={item.id} className="flex items-center gap-3 p-3.5">
              <Link
                to={`/product/${item.product.slug}`}
                aria-label={`View ${item.product.name}`}
                className="shrink-0 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
              >
                <ImageWithFallback
                  src={item.product.images[0]}
                  alt={item.product.name}
                  wrapperClassName="h-14 w-14 rounded-lg border border-border"
                />
              </Link>

              <div className="min-w-0 flex-1">
                <p className="line-clamp-2-safe text-sm font-medium text-text">
                  {item.product.name}
                </p>
                <p className="mt-0.5 text-xs text-muted">
                  {formatPrice(item.product.price)} &times; {item.quantity}
                </p>
              </div>

              <span className="shrink-0 text-sm font-semibold tabular-nums text-text">
                {formatPrice(item.line_total)}
              </span>
            </li>
          ))}
        </ul>

        <Link
          to="/cart"
          className="mt-2 inline-block rounded text-sm font-medium text-brand hover:text-brand-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-bg"
        >
          Edit cart
        </Link>
      </div>

      <Textarea
        label="Delivery instructions (optional)"
        rows={3}
        maxLength={300}
        placeholder="Gate code, preferred delivery window, anything else we should know."
        value={notes}
        disabled={busy}
        onChange={(event) => setNotes(event.target.value)}
      />
    </div>
  );

  /* ---------------------------------------------------------------- */
  /* Render                                                           */
  /* ---------------------------------------------------------------- */

  if (cartQuery.isError) {
    return (
      <div className="container-page py-8 md:py-12">
        <PageHeader
          title="Checkout"
          breadcrumbs={[{ label: 'Home', to: '/' }, { label: 'Cart', to: '/cart' }, { label: 'Checkout' }]}
        />
        <ErrorState
          title="We could not load your cart"
          error={cartQuery.error}
          onRetry={() => void cartQuery.refetch()}
        />
      </div>
    );
  }

  return (
    <div className="container-page py-8 md:py-12">
      <PageHeader
        title="Checkout"
        description="Three quick steps and your order is on its way."
        breadcrumbs={[{ label: 'Home', to: '/' }, { label: 'Cart', to: '/cart' }, { label: 'Checkout' }]}
      />

      <CheckoutSteps
        steps={STEPS}
        current={step}
        onStepSelect={busy ? undefined : goToStep}
        className="mb-8"
      />

      <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_22rem] xl:gap-10">
        <Card>
          <CardHeader>
            <CardTitle>
              Step {step + 1} of {STEPS.length} &middot; {STEPS[step]?.label}
            </CardTitle>
            <p className="text-sm text-muted">
              {step === 0 && 'Choose where this order should be delivered.'}
              {step === 1 && 'Pick how you would like to pay for this order.'}
              {step === 2 && 'Check everything over, then place your order.'}
            </p>
          </CardHeader>

          <CardBody className="space-y-5">
            {stepError && <StepAlert message={stepError} />}

            <motion.div
              key={STEPS[step]?.id ?? step}
              initial={reduceMotion ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
            >
              {step === 0 && renderAddressStep()}
              {step === 1 && renderPaymentStep()}
              {step === 2 && renderReviewStep()}
            </motion.div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-5">
              {step > 0 ? (
                <Button
                  variant="ghost"
                  disabled={busy}
                  leftIcon={<ArrowLeft className="h-4 w-4" />}
                  onClick={() => goToStep(step - 1)}
                >
                  Back
                </Button>
              ) : (
                <Link to="/cart">
                  <Button variant="ghost" leftIcon={<ArrowLeft className="h-4 w-4" />}>
                    Back to cart
                  </Button>
                </Link>
              )}

              {step < STEPS.length - 1 ? (
                <Button
                  size="lg"
                  disabled={busy}
                  rightIcon={<ArrowRight className="h-4 w-4" />}
                  onClick={handleContinue}
                >
                  Continue
                </Button>
              ) : (
                <Button
                  size="lg"
                  loading={busy}
                  disabled={Boolean(blockedItem)}
                  leftIcon={busy ? undefined : <Lock className="h-4 w-4" />}
                  onClick={handlePlaceOrder}
                >
                  Place order
                </Button>
              )}
            </div>

            {blockedItem && (
              <p role="alert" className="text-sm text-danger">
                {blockedItem.product.name} is out of stock in the quantity you chose.{' '}
                <Link to="/cart" className="font-semibold underline">
                  Update your cart
                </Link>{' '}
                to continue.
              </p>
            )}
          </CardBody>
        </Card>

        <aside aria-label="Order summary">
          {cartQuery.isLoading || !cart ? (
            <OrderSummarySkeleton />
          ) : (
            <OrderSummary
              cart={cart}
              showShippingProgress={false}
              footer={
                <div className="space-y-2 rounded-xl bg-surface-2/70 p-3.5 text-xs text-muted">
                  <p className="flex items-center gap-2">
                    <Truck className="h-3.5 w-3.5 text-brand" aria-hidden="true" />
                    Estimated delivery by{' '}
                    <span className="font-semibold text-text">
                      {formatDate(estimatedDelivery())}
                    </span>
                  </p>
                  <p className="flex items-center gap-2">
                    <Lock className="h-3.5 w-3.5 text-brand" aria-hidden="true" />
                    This is a demo store - no real payment is taken.
                  </p>
                </div>
              }
            />
          )}
        </aside>
      </div>
    </div>
  );
}

export default Checkout;
