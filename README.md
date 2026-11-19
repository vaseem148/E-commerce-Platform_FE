# Nexa — Storefront (Frontend)

**Nexa** is a production-quality e-commerce platform: a full storefront, a customer account area, and an admin back office. This repository holds the **frontend** — a Vite + React 18 + TypeScript single-page app styled with Tailwind CSS.

It talks to the Nexa API, which lives in a separate repository (`E-commerce-Platform_BE`). **The frontend expects the API on `http://localhost:8000`.** See [Running the backend](#running-the-backend) below — you need both halves running to use the app.

| | |
|---|---|
| **Frontend** | this repo — `E-commerce-Platform_FE`, runs on **http://localhost:5173** |
| **Backend** | `E-commerce-Platform_BE` — FastAPI + SQLAlchemy, runs on **http://localhost:8000** |

---

## Table of contents

- [Features](#features)
- [Tech stack](#tech-stack)
- [Demo credentials](#demo-credentials)
- [Quick start](#quick-start)
- [Running the backend](#running-the-backend)
- [Scripts](#scripts)
- [Configuration](#configuration)
- [How the frontend reaches the API](#how-the-frontend-reaches-the-api)
- [Design token system](#design-token-system)
- [Folder structure](#folder-structure)
- [Routes](#routes)
- [Component inventory](#component-inventory)
- [Data layer](#data-layer)
- [Conventions](#conventions)
- [Production build](#production-build)

---

## Features

### Storefront

| Feature | Notes |
|---|---|
| Landing page | Hero, category grid, featured rail, deal banner, testimonials, brand marquee, newsletter |
| Catalog with faceted search | Filter by category, brand, price range, rating, in-stock, on-sale; six sort orders |
| Live facet counts | Brand and category counts come back with every query and drive the sidebar |
| Product detail | Image gallery, rating breakdown, spec/description tabs, related products, sticky buy bar |
| Reviews | Paginated list with a star-distribution summary; signed-in users can post and delete their own |
| Search dialog | `Cmd/Ctrl+K` typeahead over the catalog, debounced |
| Cart | Slide-over drawer plus a full cart page, quantity steppers, live totals |
| Coupons | Apply and remove promo codes; the server recalculates and returns authoritative totals |
| Wishlist | Toggle from any product card, move items to cart in one action |
| Checkout | Multi-step: address → payment method → review, with an order summary rail |
| Dark mode | System-aware with a manual toggle, persisted |
| Responsive | Product grids run 1 / 2 / 3 / 4 columns across mobile → xl; admin tables collapse to cards under `md` |

### Account

| Feature | Notes |
|---|---|
| Register / sign in | JWT bearer session, persisted, auto-restored on reload |
| Profile | Edit name, phone and avatar |
| Security | Change password with a strength meter |
| Addresses | Full CRUD with a default-address rule |
| Preferences | Theme and notification toggles |
| Order history | Paginated, filterable by status |
| Order detail | Line items, totals breakdown, delivery address, status timeline, printable invoice |
| Cancel order | Available while an order is still cancellable |

### Admin

| Feature | Notes |
|---|---|
| Dashboard | Revenue / orders / customers / AOV tiles with period-over-period deltas |
| Charts | Revenue area chart (7/30/90-day toggle), order-status donut, top-products bar — Recharts |
| Operational panels | Recent orders and a low-stock restock list |
| Products | Searchable, filterable table; create / edit / delete with an image and tag editor |
| Orders | Status filter and inline status transitions, plus a detail view with the full timeline |
| Customers | Directory with lifetime spend and order counts, and a per-customer orders drawer |
| Coupons | Full CRUD for percent and flat-value codes |
| Route guarding | `AdminRoute` gates the whole `/admin` tree; the API enforces it again server-side (403) |

---

## Tech stack

| Concern | Choice |
|---|---|
| Build tool | Vite 5 |
| Framework | React 18 |
| Language | TypeScript 5 (`strict`) |
| Styling | Tailwind CSS v3 with CSS-variable design tokens |
| Routing | React Router 6 (lazy-loaded route components) |
| Server state | TanStack Query 5 |
| Client state | Zustand (auth + UI), persisted to `localStorage` |
| HTTP | Axios, single shared instance with auth + error interceptors |
| Charts | Recharts |
| Animation | Framer Motion (honours `prefers-reduced-motion`) |
| Icons | lucide-react |
| Notifications | react-hot-toast |

---

## Demo credentials

Both accounts are created by the backend seeder.

| Role | Email | Password |
|---|---|---|
| Admin | `admin@nexa.com` | `Admin@123` |
| Customer | `demo@nexa.com` | `Demo@123` |

The sign-in page offers one-click fill for both.

---

## Quick start

> Requires **Node.js 18+**. Start the [backend](#running-the-backend) first, or the app will load with empty data views.

### Windows (PowerShell)

```powershell
git clone <url-of-E-commerce-Platform_FE> ep_frontend
cd ep_frontend
npm install
npm run dev
```

Or use the bundled helper, which installs dependencies on first run and prints the URL:

```powershell
.\start.ps1
```

### macOS / Linux

```bash
git clone <url-of-E-commerce-Platform_FE> ep_frontend
cd ep_frontend
npm install
npm run dev
```

Or:

```bash
chmod +x start.sh   # first time only
./start.sh
```

The app is then at **http://localhost:5173**.

---

## Running the backend

The frontend is useless without the API. In a **second terminal**, from the `E-commerce-Platform_BE` repository:

### Windows (PowerShell)

```powershell
cd ep_backend
py -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
python seed.py --force      # first run only: builds the demo dataset
python run.py               # serves http://localhost:8000
```

### macOS / Linux

```bash
cd ep_backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
python seed.py --force      # first run only
python run.py               # serves http://localhost:8000
```

Confirm it is alive:

```bash
curl http://localhost:8000/api/health     # -> {"status":"ok"}
```

Interactive API docs (Swagger UI): **http://localhost:8000/docs**

The backend's own `start.ps1` / `start.sh` do all of the above in one command.

---

## Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Vite dev server on port 5173 with HMR and the `/api` proxy |
| `npm run build` | Type-checks with `tsc -b`, then emits a production bundle to `dist/` |
| `npm run preview` | Serves the built `dist/` locally |
| `npm run typecheck` | `tsc --noEmit` — types only, no output |
| `npm test` | Runs the Vitest unit tests once (`npx vitest` to watch) |

---

## Configuration

Copy `.env.example` to `.env` if you need to override anything. There is a single variable:

| Variable | Default | When to change it |
|---|---|---|
| `VITE_API_BASE_URL` | `/api` | Only when the frontend is deployed on a different origin from the API. In development, leave it alone and let the Vite proxy do the work. |

Deploying the SPA and the API separately, for example:

```bash
VITE_API_BASE_URL=https://api.example.com/api npm run build
```

---

## How the frontend reaches the API

In development the app always calls **relative** `/api/...` URLs. `vite.config.ts` proxies them:

```ts
server: {
  port: 5173,
  proxy: {
    '/api': { target: 'http://localhost:8000', changeOrigin: true },
  },
}
```

This keeps everything same-origin in the browser, so there are no CORS preflights in dev and the same relative base URL also works in production when the SPA is served behind the API (or behind a reverse proxy that routes `/api`).

`src/lib/api.ts` owns the single Axios instance and adds:

- an **auth interceptor** that attaches `Authorization: Bearer <token>` from the persisted auth store;
- a **401 interceptor** that clears the session and bounces to `/login?redirect=…`, except on the login/register/change-password endpoints where a 401 is a legitimate in-page error;
- `getErrorMessage(error)`, which normalises FastAPI's `{ detail: string }`, its validation-array form, and network/timeout failures into one readable sentence.

If the API is not running you will see the app's error states with a **Retry** action rather than a blank screen.

---

## Design token system

**Never hardcode a colour.** Every colour is a CSS custom property defined in `src/index.css` and exposed to Tailwind in `tailwind.config.js`.

Tokens are stored as **space-separated RGB channels**, not `#rrggbb`, so Tailwind's `<alpha-value>` placeholder works. That is what lets `bg-brand/10`, `ring-brand/20` and friends produce real translucency:

```js
const channel = (name) => `rgb(var(${name}) / <alpha-value>)`;
colors: { brand: channel('--brand'), /* … */ }
```

Dark mode is `class`-based: the `dark` class is toggled on `<html>` by the UI store, and the same token names are simply redefined under `.dark`. Because components only ever name tokens, **no component needs a `dark:` variant for colour** — the palette swaps underneath it.

### Palette

| Token | Tailwind classes | Role |
|---|---|---|
| `--bg` | `bg-bg` | Page background |
| `--surface` | `bg-surface` | Cards, panels, bars |
| `--surface-2` | `bg-surface-2` | Insets, table headers, hover fills |
| `--border` | `border-border` | All hairlines and dividers |
| `--text` | `text-text` | Primary type |
| `--muted` | `text-muted` | Secondary type, captions, placeholders |
| `--brand` | `bg-brand` `text-brand` | Primary actions, links, focus rings |
| `--brand-2` | `text-brand-2` | Gradient partner, hover states |
| `--accent` | `bg-accent` | Highlights and emphasis |
| `--on-accent` | `text-on-accent` | Type placed on accent fills |
| `--success` | `text-success` | Delivered, in stock, positive deltas |
| `--danger` | `text-danger` | Cancelled, destructive actions, negative deltas |
| `--warning` | `text-warning` | Pending, low stock |

Charts are the one exception: Recharts needs literal colour strings, so `CHART_COLORS` and `chartSeries` in `src/lib/constants.ts` are the **only** place hex values are permitted, and only inside Recharts props.

### Other scales

| Extension | Values |
|---|---|
| Fonts | `font-display` (Plus Jakarta Sans), `font-sans` (Inter) |
| Radii | `rounded-xl2` (1rem), `rounded-3xl` (1.75rem) |
| Shadows | `shadow-soft`, `shadow-lift`, `shadow-glow` |
| Gradients | `bg-brand-gradient`, `bg-grid-fade` |
| Animations | `animate-fade-up`, `animate-shimmer`, `animate-float`, `animate-marquee` |
| Easing | `ease-spring` — `cubic-bezier(0.16, 1, 0.3, 1)` |

---

## Folder structure

```
src/
├── App.tsx                  route table; every page is lazy-imported
├── main.tsx                 React root, providers, Router, Toaster
├── index.css                design tokens (light + dark) and base layer
│
├── types/index.ts           every API model as a TypeScript interface
│
├── lib/
│   ├── api.ts               Axios instance, interceptors, getErrorMessage()
│   ├── constants.ts         order statuses, payment methods, pricing rules, chart colours
│   ├── format.ts            formatPrice, formatDate, parseApiDate, formatRelative, …
│   ├── queryClient.ts       React Query client and its retry policy
│   └── utils.ts             cn, buildQuery, seedImage, readStorage, IMAGE_FALLBACK, …
│
├── hooks/
│   ├── useProducts.ts       products, product, featured, reviews, categories (+ query keys)
│   ├── useCart.ts           cart read + every mutation (+ query keys)
│   ├── useWishlist.ts       wishlist read, ids, toggle
│   ├── useDebounce.ts       value debouncing
│   ├── useDocumentTitle.ts  per-page browser tab title
│   ├── useMediaQuery.ts     useIsMobile / useIsDesktop / useReducedMotion
│   └── useTheme.ts          theme bootstrapping
│
├── store/
│   ├── auth.ts              user, token, login/register/logout, hydrate  (persisted)
│   └── ui.ts                theme, cart drawer, search dialog, mobile nav, sidebar
│
├── components/
│   ├── ui/                  the design-system primitives (see inventory)
│   ├── common/              PageHeader, SectionHeading, ErrorState, ErrorBoundary, LoadingScreen, ImageWithFallback
│   ├── layout/              Layout, AdminLayout, Navbar, Footer, CartDrawer, SearchDialog, route guards
│   ├── home/                landing-page sections
│   ├── shop/                filters, toolbar, product grid and skeletons
│   ├── product/             ProductCard
│   ├── pdp/                 gallery, info, tabs, reviews, related, sticky buy bar
│   ├── checkout/            address + card forms, payment methods, coupon box, order summary
│   ├── account/             account nav and tabs, order cards, timeline, invoice
│   └── admin/
│       ├── dashboard/       stat tiles, charts, recent orders, low stock
│       └── manage/          table shell, toolbars, badges, modals, pagination
│
└── pages/                   one file per route, each with a default export
```

---

## Routes

Pages are code-split — `App.tsx` lazy-imports each one, which is why every page file has a **default export**.

### Storefront — rendered inside `Layout`

| Path | Page | Access |
|---|---|---|
| `/` | `Home.tsx` | Public |
| `/shop` | `Shop.tsx` | Public |
| `/shop/:categorySlug` | `Shop.tsx` | Public |
| `/product/:slug` | `ProductDetail.tsx` | Public |
| `/cart` | `Cart.tsx` | Public |
| `/login` | `Login.tsx` | Public |
| `/register` | `Register.tsx` | Public |
| `/wishlist` | `Wishlist.tsx` | Signed in |
| `/checkout` | `Checkout.tsx` | Signed in |
| `/order-success/:orderNumber` | `OrderSuccess.tsx` | Signed in |
| `/orders` | `Orders.tsx` | Signed in |
| `/orders/:orderNumber` | `OrderDetail.tsx` | Signed in |
| `/account` | `Account.tsx` | Signed in |
| `*` | `NotFound.tsx` | Public |

### Admin — rendered inside `AdminRoute` → `AdminLayout`

| Path | Page |
|---|---|
| `/admin` | `admin/Dashboard.tsx` |
| `/admin/products` | `admin/AdminProducts.tsx` |
| `/admin/products/new` | `admin/ProductForm.tsx` |
| `/admin/products/:id/edit` | `admin/ProductForm.tsx` |
| `/admin/orders` | `admin/AdminOrders.tsx` |
| `/admin/orders/:orderNumber` | `admin/AdminOrderDetail.tsx` |
| `/admin/customers` | `admin/Customers.tsx` |
| `/admin/coupons` | `admin/Coupons.tsx` |

`ProtectedRoute` redirects anonymous visitors to `/login?redirect=<intended path>`; `AdminRoute` additionally requires `role === 'admin'`.

---

## Component inventory

### UI primitives — `src/components/ui/`

All are named exports from the barrel `@/components/ui`.

| Component | Purpose |
|---|---|
| `Badge` | Small status/label pill with semantic variants |
| `Breadcrumbs` | Navigation trail |
| `Button` | Primary action, with variants, sizes and a loading state |
| `Card` + `CardHeader` / `CardBody` / `CardFooter` / `CardTitle` | Surface container set |
| `Checkbox` | Labelled checkbox |
| `Drawer` | Slide-over panel (cart, filters, customer orders) |
| `EmptyState` | Icon + title + description + optional action |
| `IconButton` | Icon-only button; requires an `aria-label` |
| `Input` | Text field with label, hint and error states |
| `Modal` | Centred dialog built on `Overlay` |
| `Overlay` | `Backdrop` plus `useEscapeKey`, `useFocusTrap`, `useLockBodyScroll` |
| `Pagination` | Page navigation |
| `PriceTag` | Price with optional strike-through compare-at and discount badge |
| `QuantityStepper` | −/+ quantity control with bounds |
| `Rating` | Star display, optionally interactive |
| `Select` | Native select styled to the tokens |
| `Skeleton` + `SkeletonText` | Shimmer loading placeholders |
| `Spinner` | Inline busy indicator |
| `StatusPill` | Order-status pill coloured from `ORDER_STATUS_COLORS` |
| `Switch` | Toggle |
| `Tabs` | Accessible tab list and panels |
| `Textarea` | Multi-line field |
| `Tooltip` | Hover/focus tooltip |

### Common — `src/components/common/`

`PageHeader` · `SectionHeading` · `ErrorState` (message + retry) · `LoadingScreen` (Suspense fallback) · `ImageWithFallback` (lazy loads and falls back to `IMAGE_FALLBACK`).

### Layout — `src/components/layout/`

`Layout` · `AdminLayout` · `Navbar` · `Footer` · `CartDrawer` · `SearchDialog` · `ScrollToTop` · `ProtectedRoute` · `AdminRoute`. Pages render through `<Outlet />`.

### Feature components

| Folder | Components |
|---|---|
| `home/` | `Hero`, `CategoryGrid`, `FeaturedProducts`, `DealBanner`, `ValueProps`, `Testimonials`, `BrandMarquee`, `Newsletter` |
| `shop/` | `ShopFilters`, `FilterSidebar`, `FilterChips`, `PriceRangeFilter`, `ShopToolbar`, `ProductGrid`, `ProductListItem`, `ProductCardSkeleton` |
| `product/` | `ProductCard` |
| `pdp/` | `ProductGallery`, `ProductInfo`, `ProductTabs`, `ReviewsPanel`, `ReviewItem`, `ReviewForm`, `RelatedProducts`, `StickyBuyBar`, `ProductDetailSkeleton` |
| `checkout/` | `CheckoutSteps`, `AddressForm`, `AddressCard`, `PaymentMethods`, `CardForm`, `CouponBox`, `CartLineItem`, `OrderSummary` |
| `account/` | `AccountNav`, `ProfileTab`, `SecurityTab`, `AddressesTab`, `PreferencesTab`, `AddressCard`, `AddressFields`, `OrderCard`, `OrderTimeline`, `CancelOrderDialog`, `InvoiceDocument`, `PasswordInput`, `PasswordStrength`, `AuthLayout` |
| `admin/dashboard/` | `StatTiles`, `RevenueChart`, `StatusChart`, `TopProductsChart`, `RecentOrdersPanel`, `LowStockPanel`, `RangeToggle`, `ChartFrame` |
| `admin/manage/` | `TableShell`, `TableSkeleton`, `ManageToolbar`, `SearchField`, `PaginationBar`, `StockBadge`, `PaymentBadge`, `OrderStatusSelect`, `OrderTimeline`, `ProductPreviewCard`, `ImageUrlEditor`, `TagInput`, `CouponModal`, `ConfirmDialog`, `CustomerOrdersDrawer`, `StickyFormBar`, `Avatar` |

---

## Data layer

**Server state lives in TanStack Query; client state lives in Zustand.** They do not overlap.

Every hook exports its query-key factory so mutations can invalidate precisely:

```ts
import { useProducts, productKeys } from '@/hooks/useProducts';
import { useCart, useAddToCart, cartKeys } from '@/hooks/useCart';
import { useWishlist, useToggleWishlist, wishlistKeys } from '@/hooks/useWishlist';
```

Cart and wishlist mutations return the **full updated resource** from the server, which is written straight into the cache — so totals, discounts, shipping and tax are always the server's numbers, never recomputed in the browser. `FREE_SHIPPING_THRESHOLD`, `SHIPPING_FEE` and `TAX_RATE` in `lib/constants.ts` mirror the backend and are used only for *pre-checkout estimates and copy* ("₹X away from free shipping").

The paginated envelope is uniform across the API and mirrored by `Paginated<T>`:

```ts
{ items: T[]; total: number; page: number; page_size: number; pages: number }
```

`ProductListResponse` extends it with `facets`, and `ReviewList` extends it with `summary`.

---

## Conventions

These are enforced throughout the codebase:

1. **TypeScript strict.** No `any`, no `@ts-ignore`, no unused imports.
2. **Path alias.** Every cross-directory import uses `@/`.
3. **No hardcoded colours.** Design tokens only (charts excepted, as described above).
4. **Three states per data view.** A skeleton that matches the real layout, an error state with a retry action, and an empty state — never a bare spinner over the page.
5. **Money through `formatPrice()`.** Always INR, never a raw number or a hand-typed rupee sign.
6. **Accessibility.** Semantic landmarks, alt text on every image, `aria-label` on every icon-only button, visible focus rings, Escape closes dialogs, focus trapped in modals.
7. **Motion.** Framer Motion entrances (fade + ~12px rise, 0.05s stagger), always gated on `useReducedMotion()`.
8. **Images.** `ImageWithFallback`, or `<img loading="lazy">` with an `onError` fallback to `IMAGE_FALLBACK`.
9. **Default exports on pages**, because `App.tsx` lazy-imports them by path.
10. **API dates through `parseApiDate()`** or a `format*` helper. The API sends UTC without an offset, which `new Date()` reads as local time.
11. **A tab title on every page**, set with `useDocumentTitle()`.
12. **Tests sit next to the code** as `*.test.ts`.

---

## Production build

```bash
npm run build     # tsc -b && vite build  ->  dist/
npm run preview   # serve dist/ locally
```

`dist/` is a static bundle. Serve it behind any static host. Because the app calls relative `/api/...` URLs, the simplest deployment routes `/api` on the same origin to the FastAPI service; otherwise build with `VITE_API_BASE_URL` pointing at the API's public origin and add that origin to the backend's `CORS_ORIGINS`.

Route components are code-split per page, so the initial payload stays small and the admin dashboard's charting bundle only loads for admins.
