/**
 * TypeScript mirrors of every model in the Nexa API contract.
 * Backend: FastAPI + SQLAlchemy 2.0. Base URL: /api
 */

/* ------------------------------------------------------------------ */
/* Shared envelopes                                                    */
/* ------------------------------------------------------------------ */

export interface Paginated<T> {
  items: T[];
  total: number;
  page: number;
  page_size: number;
  pages: number;
}

export interface ApiError {
  detail: string;
}

export interface MessageResponse {
  detail: string;
}

/* ------------------------------------------------------------------ */
/* Enums                                                               */
/* ------------------------------------------------------------------ */

export type UserRole = 'user' | 'admin';

export type OrderStatus =
  | 'pending'
  | 'confirmed'
  | 'packed'
  | 'shipped'
  | 'delivered'
  | 'cancelled';

export type PaymentMethod = 'cod' | 'card' | 'upi' | 'netbanking';

export type PaymentStatus = 'pending' | 'paid' | 'failed' | 'refunded';

export type CouponType = 'percent' | 'flat';

export type SortOption =
  | 'newest'
  | 'price_asc'
  | 'price_desc'
  | 'rating'
  | 'popular'
  | 'name_asc';

export type Theme = 'light' | 'dark';

/* ------------------------------------------------------------------ */
/* Core models                                                         */
/* ------------------------------------------------------------------ */

export interface User {
  id: number;
  name: string;
  email: string;
  phone: string | null;
  avatar_url: string | null;
  role: UserRole;
  created_at: string;
}

export interface Category {
  id: number;
  name: string;
  slug: string;
  description: string;
  image_url: string;
  product_count: number;
}

export interface Product {
  id: number;
  name: string;
  slug: string;
  description: string;
  price: number;
  compare_at_price: number | null;
  discount_percent: number;
  stock: number;
  brand: string;
  rating: number;
  review_count: number;
  images: string[];
  category: Category;
  is_featured: boolean;
  is_active: boolean;
  tags: string[];
  created_at: string;
}

export interface ReviewAuthor {
  id: number;
  name: string;
  avatar_url: string | null;
}

export interface Review {
  id: number;
  rating: number;
  title: string;
  comment: string;
  created_at: string;
  user: ReviewAuthor;
}

/** Distribution of star ratings, keyed by star value as a string. */
export type RatingBreakdown = Record<string, number>;

export interface ReviewSummary {
  average: number;
  count: number;
  breakdown: RatingBreakdown;
}

export interface ReviewList extends Paginated<Review> {
  summary: ReviewSummary;
}

export interface ProductDetail extends Product {
  related: Product[];
  rating_breakdown: RatingBreakdown;
}

/* ------------------------------------------------------------------ */
/* Cart                                                                */
/* ------------------------------------------------------------------ */

export interface CartCoupon {
  code: string;
  type: CouponType;
  value: number;
}

export interface CartItem {
  id: number;
  product: Product;
  quantity: number;
  line_total: number;
}

export interface Cart {
  items: CartItem[];
  count: number;
  subtotal: number;
  discount: number;
  shipping: number;
  tax: number;
  total: number;
  coupon: CartCoupon | null;
}

/* ------------------------------------------------------------------ */
/* Addresses and orders                                                */
/* ------------------------------------------------------------------ */

export interface Address {
  id: number;
  full_name: string;
  phone: string;
  line1: string;
  line2: string | null;
  city: string;
  state: string;
  pincode: string;
  is_default: boolean;
}

export type AddressInput = Omit<Address, 'id'>;

export interface OrderItem {
  id: number;
  product_id: number;
  name: string;
  slug: string;
  image: string;
  price: number;
  quantity: number;
  line_total: number;
}

export interface OrderTimelineEntry {
  status: OrderStatus;
  at: string;
  note: string;
}

export interface Order {
  id: number;
  order_number: string;
  status: OrderStatus;
  payment_method: PaymentMethod;
  payment_status: PaymentStatus;
  items: OrderItem[];
  subtotal: number;
  discount: number;
  shipping: number;
  tax: number;
  total: number;
  address: Address;
  coupon_code: string | null;
  created_at: string;
  timeline: OrderTimelineEntry[];
}

export interface CreateOrderPayload {
  address_id: number;
  payment_method: PaymentMethod;
  notes?: string;
}

/* ------------------------------------------------------------------ */
/* Coupons                                                             */
/* ------------------------------------------------------------------ */

export interface Coupon {
  id: number;
  code: string;
  type: CouponType;
  value: number;
  min_order: number;
  max_discount: number | null;
  is_active: boolean;
  expires_at: string | null;
  used_count: number;
}

export type CouponInput = Omit<Coupon, 'id' | 'used_count'>;

/* ------------------------------------------------------------------ */
/* Auth                                                                */
/* ------------------------------------------------------------------ */

export interface AuthResponse {
  access_token: string;
  token_type: string;
  user: User;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface RegisterPayload {
  name: string;
  email: string;
  password: string;
}

export interface UpdateProfilePayload {
  name?: string;
  phone?: string;
  avatar_url?: string;
}

export interface ChangePasswordPayload {
  current_password: string;
  new_password: string;
}

/* ------------------------------------------------------------------ */
/* Product listing: filters and facets                                 */
/* ------------------------------------------------------------------ */

export interface BrandFacet {
  name: string;
  count: number;
}

export interface CategoryFacet {
  slug: string;
  name: string;
  count: number;
}

export interface ProductFacets {
  brands: BrandFacet[];
  categories: CategoryFacet[];
  price_min: number;
  price_max: number;
}

export interface ProductListResponse extends Paginated<Product> {
  facets: ProductFacets;
}

export interface ProductQuery {
  search?: string;
  category?: string[];
  brand?: string[];
  min_price?: number;
  max_price?: number;
  min_rating?: number;
  in_stock?: boolean;
  featured?: boolean;
  on_sale?: boolean;
  tag?: string;
  sort?: SortOption;
  page?: number;
  page_size?: number;
}

/* ------------------------------------------------------------------ */
/* Admin                                                               */
/* ------------------------------------------------------------------ */

export interface RevenuePoint {
  date: string;
  revenue: number;
  orders: number;
}

export interface StatusBreakdownEntry {
  status: OrderStatus;
  count: number;
}

export interface TopProduct {
  id: number;
  name: string;
  slug: string;
  image: string;
  units_sold: number;
  revenue: number;
}

export interface TopCategory {
  name: string;
  revenue: number;
}

export interface AdminStats {
  revenue: number;
  revenue_delta_pct: number;
  orders: number;
  orders_delta_pct: number;
  customers: number;
  customers_delta_pct: number;
  products: number;
  avg_order_value: number;
  pending_orders: number;
  revenue_series: RevenuePoint[];
  status_breakdown: StatusBreakdownEntry[];
  top_products: TopProduct[];
  top_categories: TopCategory[];
  recent_orders: Order[];
  low_stock: Product[];
}

export interface AdminCustomer extends User {
  orders_count: number;
  total_spent: number;
  last_order_at: string | null;
}

export interface AdminProductPayload {
  name: string;
  description: string;
  price: number;
  compare_at_price: number | null;
  stock: number;
  brand: string;
  category_id: number;
  images: string[];
  tags: string[];
  is_featured: boolean;
  is_active: boolean;
}

export interface AdminOrderUpdatePayload {
  status?: OrderStatus;
  payment_status?: PaymentStatus;
}

export interface CategoryPayload {
  name: string;
  description: string;
  image_url: string;
  slug?: string;
}
