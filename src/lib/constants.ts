import type { OrderStatus, PaymentMethod, PaymentStatus, SortOption, Theme } from '@/types';

/* ------------------------------------------------------------------ */
/* Brand                                                               */
/* ------------------------------------------------------------------ */

export const APP_NAME = 'Nexa';
export const APP_TAGLINE = 'Modern commerce, beautifully done.';
export const SUPPORT_EMAIL = 'support@nexa.com';
export const SUPPORT_PHONE = '1800 200 4000';

/* ------------------------------------------------------------------ */
/* Order status                                                        */
/* ------------------------------------------------------------------ */

export interface OrderStatusMeta {
  value: OrderStatus;
  label: string;
  /** Status palette hex - always paired with an icon and a text label. */
  color: string;
  /** Tailwind classes for the pill (token-based, dark-mode aware). */
  className: string;
  description: string;
}

export const ORDER_STATUSES: OrderStatusMeta[] = [
  {
    value: 'pending',
    label: 'Pending',
    color: '#eda100',
    className: 'bg-warning/12 text-warning ring-1 ring-inset ring-warning/25',
    description: 'We have received your order and are getting it ready.',
  },
  {
    value: 'confirmed',
    label: 'Confirmed',
    color: '#2a78d6',
    className: 'bg-brand/12 text-brand ring-1 ring-inset ring-brand/25',
    description: 'Payment confirmed. Your order is being prepared.',
  },
  {
    value: 'packed',
    label: 'Packed',
    color: '#4a3aa7',
    className: 'bg-brand-2/12 text-brand-2 ring-1 ring-inset ring-brand-2/25',
    description: 'Your items are packed and waiting for pickup.',
  },
  {
    value: 'shipped',
    label: 'Shipped',
    color: '#1baf7a',
    className: 'bg-success/12 text-success ring-1 ring-inset ring-success/25',
    description: 'On the way to your delivery address.',
  },
  {
    value: 'delivered',
    label: 'Delivered',
    color: '#008300',
    className: 'bg-success/16 text-success ring-1 ring-inset ring-success/30',
    description: 'Delivered. We hope you love it.',
  },
  {
    value: 'cancelled',
    label: 'Cancelled',
    color: '#e34948',
    className: 'bg-danger/12 text-danger ring-1 ring-inset ring-danger/25',
    description: 'This order was cancelled.',
  },
];

export const ORDER_STATUS_MAP: Record<OrderStatus, OrderStatusMeta> = ORDER_STATUSES.reduce(
  (acc, meta) => {
    acc[meta.value] = meta;
    return acc;
  },
  {} as Record<OrderStatus, OrderStatusMeta>,
);

/** Colors keyed by status, for charts and legends. */
export const ORDER_STATUS_COLORS: Record<OrderStatus, string> = {
  pending: '#eda100',
  confirmed: '#2a78d6',
  packed: '#4a3aa7',
  shipped: '#1baf7a',
  delivered: '#008300',
  cancelled: '#e34948',
};

/** The happy-path progression shown in order timelines. */
export const ORDER_PROGRESSION: OrderStatus[] = [
  'pending',
  'confirmed',
  'packed',
  'shipped',
  'delivered',
];

/* ------------------------------------------------------------------ */
/* Payment                                                             */
/* ------------------------------------------------------------------ */

export interface PaymentMethodMeta {
  value: PaymentMethod;
  label: string;
  description: string;
}

export const PAYMENT_METHODS: PaymentMethodMeta[] = [
  {
    value: 'upi',
    label: 'UPI',
    description: 'Pay instantly with any UPI app.',
  },
  {
    value: 'card',
    label: 'Credit / Debit card',
    description: 'Visa, Mastercard, RuPay and Amex accepted.',
  },
  {
    value: 'netbanking',
    label: 'Net banking',
    description: 'All major Indian banks supported.',
  },
  {
    value: 'cod',
    label: 'Cash on delivery',
    description: 'Pay in cash when your order arrives.',
  },
];

export const PAYMENT_METHOD_MAP: Record<PaymentMethod, PaymentMethodMeta> =
  PAYMENT_METHODS.reduce(
    (acc, meta) => {
      acc[meta.value] = meta;
      return acc;
    },
    {} as Record<PaymentMethod, PaymentMethodMeta>,
  );

export const PAYMENT_STATUS_LABELS: Record<PaymentStatus, string> = {
  pending: 'Payment pending',
  paid: 'Paid',
  failed: 'Payment failed',
  refunded: 'Refunded',
};

/* ------------------------------------------------------------------ */
/* Catalog                                                             */
/* ------------------------------------------------------------------ */

export const SORT_OPTIONS: { value: SortOption; label: string }[] = [
  { value: 'newest', label: 'Newest arrivals' },
  { value: 'popular', label: 'Most popular' },
  { value: 'rating', label: 'Top rated' },
  { value: 'price_asc', label: 'Price: low to high' },
  { value: 'price_desc', label: 'Price: high to low' },
  { value: 'name_asc', label: 'Name: A to Z' },
];

export const DEFAULT_SORT: SortOption = 'newest';
export const PAGE_SIZE = 12;
export const ADMIN_PAGE_SIZE = 10;

/** Pricing rules mirrored from the backend (backend stays authoritative). */
export const FREE_SHIPPING_THRESHOLD = 999;
export const SHIPPING_FEE = 49;
export const TAX_RATE = 0.05;

/** Shopper-facing urgency badge ("Only N left") on PDP, cart and wishlist. */
export const LOW_STOCK_THRESHOLD = 10;

/**
 * Restock threshold used by the admin dashboard's Low stock panel. Mirrors
 * `LOW_STOCK_THRESHOLD` in the backend's app/services/analytics.py, which is
 * what actually selects the rows returned in `AdminStats.low_stock`.
 */
export const RESTOCK_THRESHOLD = 5;

/* ------------------------------------------------------------------ */
/* Charts                                                              */
/* ------------------------------------------------------------------ */

export interface ChartPalette {
  /** Categorical series colors, CVD-validated, in draw order. */
  series: string[];
  /** Axis / gridline / label colors that read against the current theme. */
  grid: string;
  axis: string;
  tooltipBg: string;
  tooltipBorder: string;
  tooltipText: string;
}

export const CHART_COLORS: Record<Theme, ChartPalette> = {
  light: {
    series: ['#2a78d6', '#eb6834', '#1baf7a', '#eda100', '#e87ba4'],
    grid: 'rgb(228 228 235)',
    axis: 'rgb(106 106 122)',
    tooltipBg: 'rgb(255 255 255)',
    tooltipBorder: 'rgb(228 228 235)',
    tooltipText: 'rgb(15 15 20)',
  },
  dark: {
    series: ['#3987e5', '#d95926', '#199e70', '#c98500', '#d55181'],
    grid: 'rgb(42 42 54)',
    axis: 'rgb(150 150 168)',
    tooltipBg: 'rgb(20 20 27)',
    tooltipBorder: 'rgb(42 42 54)',
    tooltipText: 'rgb(244 244 248)',
  },
};

/** Convenience: the series array for a theme. */
export function chartSeries(theme: Theme): string[] {
  return CHART_COLORS[theme].series;
}

/* ------------------------------------------------------------------ */
/* Misc                                                                */
/* ------------------------------------------------------------------ */

export const AUTH_STORAGE_KEY = 'nexa-auth';
export const UI_STORAGE_KEY = 'nexa-ui';
export const RECENT_SEARCH_KEY = 'nexa-recent-searches';

export const DEMO_CREDENTIALS = {
  admin: { email: 'admin@nexa.com', password: 'Admin@123' },
  user: { email: 'demo@nexa.com', password: 'Demo@123' },
};

export const INDIAN_STATES: string[] = [
  'Andhra Pradesh',
  'Arunachal Pradesh',
  'Assam',
  'Bihar',
  'Chhattisgarh',
  'Delhi',
  'Goa',
  'Gujarat',
  'Haryana',
  'Himachal Pradesh',
  'Jharkhand',
  'Karnataka',
  'Kerala',
  'Madhya Pradesh',
  'Maharashtra',
  'Manipur',
  'Meghalaya',
  'Mizoram',
  'Nagaland',
  'Odisha',
  'Puducherry',
  'Punjab',
  'Rajasthan',
  'Sikkim',
  'Tamil Nadu',
  'Telangana',
  'Tripura',
  'Uttar Pradesh',
  'Uttarakhand',
  'West Bengal',
];
