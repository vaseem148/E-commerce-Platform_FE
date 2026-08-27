import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ChevronDown,
  Heart,
  LayoutDashboard,
  LogOut,
  Menu,
  Moon,
  Package,
  Search,
  ShoppingBag,
  Sun,
  User as UserIcon,
} from 'lucide-react';
import { Badge, Button, Drawer, IconButton, Skeleton } from '@/components/ui';
import { ImageWithFallback } from '@/components/common/ImageWithFallback';
import { useCategories } from '@/hooks/useProducts';
import { useCart } from '@/hooks/useCart';
import { useWishlist } from '@/hooks/useWishlist';
import { useAuthStore } from '@/store/auth';
import { useUIStore } from '@/store/ui';
import { useTheme } from '@/hooks/useTheme';
import { cn, initials } from '@/lib/utils';
import { APP_NAME } from '@/lib/constants';

const NAV_LINKS = [
  { to: '/', label: 'Home' },
  { to: '/shop', label: 'Shop' },
];

function Wordmark({ onClick }: { onClick?: () => void }) {
  return (
    <Link
      to="/"
      onClick={onClick}
      aria-label={`${APP_NAME} home`}
      className="group inline-flex shrink-0 items-center gap-2.5 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-bg"
    >
      <span
        aria-hidden="true"
        className="grid h-9 w-9 place-items-center rounded-xl bg-brand-gradient font-display text-lg font-extrabold text-white shadow-soft transition-transform duration-300 ease-spring group-hover:-rotate-6"
      >
        N
      </span>
      <span className="font-display text-xl font-extrabold tracking-tight text-text">
        NEXA
      </span>
    </Link>
  );
}

function CategoriesMenu() {
  const { data: categories, isLoading } = useCategories();
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const closeTimer = useRef<number | undefined>(undefined);

  useEffect(() => {
    const onPointerDown = (event: MouseEvent) => {
      if (!containerRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onPointerDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onPointerDown);
      document.removeEventListener('keydown', onKey);
      window.clearTimeout(closeTimer.current);
    };
  }, []);

  const openNow = () => {
    window.clearTimeout(closeTimer.current);
    setOpen(true);
  };

  const closeSoon = () => {
    window.clearTimeout(closeTimer.current);
    closeTimer.current = window.setTimeout(() => setOpen(false), 140);
  };

  return (
    <div
      ref={containerRef}
      className="relative"
      onMouseEnter={openNow}
      onMouseLeave={closeSoon}
    >
      <button
        type="button"
        aria-expanded={open}
        aria-haspopup="true"
        onClick={() => setOpen((prev) => !prev)}
        className={cn(
          'inline-flex items-center gap-1 rounded-xl px-3 py-2 text-sm font-medium transition-colors',
          'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-bg',
          open ? 'text-brand' : 'text-muted hover:text-text',
        )}
      >
        Categories
        <ChevronDown
          aria-hidden="true"
          className={cn('h-4 w-4 transition-transform duration-200', open && 'rotate-180')}
        />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 4 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            className="absolute left-1/2 top-full z-50 w-[min(46rem,90vw)] -translate-x-1/2 pt-3"
          >
            <div className="overflow-hidden rounded-3xl border border-border bg-surface p-4 shadow-lift">
              {isLoading ? (
                <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
                  {Array.from({ length: 6 }).map((_, index) => (
                    <div key={index} className="flex items-center gap-3">
                      <Skeleton className="h-12 w-12 rounded-xl" />
                      <div className="flex-1 space-y-1.5">
                        <Skeleton className="h-3.5 w-2/3" />
                        <Skeleton className="h-3 w-1/3" />
                      </div>
                    </div>
                  ))}
                </div>
              ) : categories && categories.length > 0 ? (
                <>
                  <div className="grid grid-cols-2 gap-2 md:grid-cols-3">
                    {categories.map((category) => (
                      <Link
                        key={category.id}
                        to={`/shop/${category.slug}`}
                        onClick={() => setOpen(false)}
                        className="group flex items-center gap-3 rounded-2xl p-2 transition-colors hover:bg-surface-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
                      >
                        <ImageWithFallback
                          src={category.image_url}
                          alt=""
                          aria-hidden="true"
                          wrapperClassName="h-12 w-12 shrink-0 rounded-xl border border-border"
                        />
                        <span className="min-w-0">
                          <span className="block truncate text-sm font-semibold text-text group-hover:text-brand">
                            {category.name}
                          </span>
                          <span className="block text-xs text-muted">
                            {category.product_count} products
                          </span>
                        </span>
                      </Link>
                    ))}
                  </div>
                  <div className="mt-3 border-t border-border pt-3">
                    <Link
                      to="/shop"
                      onClick={() => setOpen(false)}
                      className="inline-flex items-center gap-1.5 rounded-lg text-sm font-semibold text-brand hover:text-brand-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
                    >
                      Browse the full catalogue
                    </Link>
                  </div>
                </>
              ) : (
                <p className="px-2 py-6 text-center text-sm text-muted">
                  Categories will appear here once the catalogue is stocked.
                </p>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function AccountMenu() {
  const user = useAuthStore((state) => state.user);
  const isAdmin = useAuthStore((state) => state.isAdmin);
  const logout = useAuthStore((state) => state.logout);
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onPointerDown = (event: MouseEvent) => {
      if (!ref.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onPointerDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onPointerDown);
      document.removeEventListener('keydown', onKey);
    };
  }, []);

  if (!user) return null;

  const links = [
    { to: '/account', label: 'My account', icon: UserIcon },
    { to: '/orders', label: 'Orders', icon: Package },
    { to: '/wishlist', label: 'Wishlist', icon: Heart },
    ...(isAdmin ? [{ to: '/admin', label: 'Admin dashboard', icon: LayoutDashboard }] : []),
  ];

  const handleLogout = () => {
    setOpen(false);
    logout();
    navigate('/');
  };

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label="Account menu"
        onClick={() => setOpen((prev) => !prev)}
        className="flex items-center gap-2 rounded-xl p-1 transition-colors hover:bg-surface-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-bg"
      >
        {user.avatar_url ? (
          <ImageWithFallback
            src={user.avatar_url}
            alt=""
            aria-hidden="true"
            wrapperClassName="h-8 w-8 rounded-full border border-border"
          />
        ) : (
          <span
            aria-hidden="true"
            className="grid h-8 w-8 place-items-center rounded-full bg-brand-gradient text-xs font-bold text-white"
          >
            {initials(user.name)}
          </span>
        )}
        <ChevronDown
          aria-hidden="true"
          className={cn('h-4 w-4 text-muted transition-transform', open && 'rotate-180')}
        />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            role="menu"
            initial={{ opacity: 0, y: 8, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 4, scale: 0.98 }}
            transition={{ duration: 0.16 }}
            className="absolute right-0 top-full z-50 mt-2 w-60 overflow-hidden rounded-2xl border border-border bg-surface p-1.5 shadow-lift"
          >
            <div className="border-b border-border px-3 py-2.5">
              <p className="truncate text-sm font-semibold text-text">{user.name}</p>
              <p className="truncate text-xs text-muted">{user.email}</p>
              {isAdmin && (
                <Badge variant="brand" className="mt-1.5">
                  Admin
                </Badge>
              )}
            </div>

            <div className="py-1">
              {links.map(({ to, label, icon: Icon }) => (
                <Link
                  key={to}
                  to={to}
                  role="menuitem"
                  onClick={() => setOpen(false)}
                  className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-text transition-colors hover:bg-surface-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
                >
                  <Icon aria-hidden="true" className="h-4 w-4 text-muted" />
                  {label}
                </Link>
              ))}
            </div>

            <button
              type="button"
              role="menuitem"
              onClick={handleLogout}
              className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-danger transition-colors hover:bg-danger/8 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-danger"
            >
              <LogOut aria-hidden="true" className="h-4 w-4" />
              Sign out
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();

  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const setCartOpen = useUIStore((state) => state.setCartOpen);
  const setSearchOpen = useUIStore((state) => state.setSearchOpen);
  const mobileNavOpen = useUIStore((state) => state.mobileNavOpen);
  const setMobileNavOpen = useUIStore((state) => state.setMobileNavOpen);
  const { isDark, toggleTheme } = useTheme();

  const { data: cart } = useCart();
  const { data: wishlist } = useWishlist();
  const { data: categories } = useCategories();

  const cartCount = cart?.count ?? 0;
  const wishlistCount = wishlist?.length ?? 0;

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMobileNavOpen(false);
  }, [location.pathname, setMobileNavOpen]);

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    cn(
      'rounded-xl px-3 py-2 text-sm font-medium transition-colors',
      'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-bg',
      isActive ? 'text-brand' : 'text-muted hover:text-text',
    );

  return (
    <>
      <header
        className={cn(
          'sticky top-0 z-40 w-full border-b border-border bg-surface/70 backdrop-blur-xl transition-shadow duration-300',
          scrolled && 'shadow-soft',
        )}
      >
        <div className="mx-auto flex h-16 max-w-7xl items-center gap-3 px-4 sm:px-6 lg:h-[4.5rem] lg:gap-6 lg:px-8">
          <IconButton
            label="Open menu"
            className="lg:hidden"
            onClick={() => setMobileNavOpen(true)}
          >
            <Menu />
          </IconButton>

          <Wordmark />

          <nav aria-label="Main" className="hidden items-center gap-1 lg:flex">
            {NAV_LINKS.map((link) => (
              <NavLink key={link.to} to={link.to} end={link.to === '/'} className={navLinkClass}>
                {link.label}
              </NavLink>
            ))}
            <CategoriesMenu />
          </nav>

          <div className="ml-auto flex items-center gap-1 sm:gap-1.5">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label="Search products"
              className="hidden h-10 items-center gap-2 rounded-xl border border-border bg-surface-2 px-3 text-sm text-muted transition-colors hover:border-brand/40 hover:text-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-bg md:flex"
            >
              <Search className="h-4 w-4" aria-hidden="true" />
              <span className="pr-6">Search products</span>
              <kbd className="rounded border border-border bg-surface px-1.5 py-0.5 font-sans text-[0.625rem]">
                Ctrl K
              </kbd>
            </button>

            <IconButton
              label="Search products"
              className="md:hidden"
              onClick={() => setSearchOpen(true)}
            >
              <Search />
            </IconButton>

            <IconButton
              label={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
              onClick={toggleTheme}
            >
              {isDark ? <Sun /> : <Moon />}
            </IconButton>

            <Link
              to="/wishlist"
              aria-label={`Wishlist${wishlistCount ? `, ${wishlistCount} items` : ''}`}
              className="relative hidden h-10 w-10 items-center justify-center rounded-xl text-muted transition-colors hover:bg-surface-2 hover:text-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-bg sm:inline-flex"
            >
              <Heart className="h-[1.15rem] w-[1.15rem]" aria-hidden="true" />
              {wishlistCount > 0 && (
                <span className="absolute -right-0.5 -top-0.5 grid h-4 min-w-4 place-items-center rounded-full bg-danger px-1 text-[0.625rem] font-bold text-white">
                  {wishlistCount > 9 ? '9+' : wishlistCount}
                </span>
              )}
            </Link>

            <button
              type="button"
              onClick={() => setCartOpen(true)}
              aria-label={`Open cart${cartCount ? `, ${cartCount} items` : ''}`}
              className="relative inline-flex h-10 w-10 items-center justify-center rounded-xl text-muted transition-colors hover:bg-surface-2 hover:text-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-bg"
            >
              <ShoppingBag className="h-[1.15rem] w-[1.15rem]" aria-hidden="true" />
              <AnimatePresence>
                {cartCount > 0 && (
                  <motion.span
                    key={cartCount}
                    initial={{ scale: 0.4, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0.4, opacity: 0 }}
                    transition={{ type: 'spring', stiffness: 520, damping: 22 }}
                    className="absolute -right-0.5 -top-0.5 grid h-[1.15rem] min-w-[1.15rem] place-items-center rounded-full bg-brand-gradient px-1 text-[0.625rem] font-bold text-white shadow-soft"
                  >
                    {cartCount > 99 ? '99+' : cartCount}
                  </motion.span>
                )}
              </AnimatePresence>
            </button>

            {isAuthenticated ? (
              <div className="ml-1">
                <AccountMenu />
              </div>
            ) : (
              <div className="ml-1 hidden items-center gap-2 sm:flex">
                <Link to="/login">
                  <Button variant="ghost" size="sm">
                    Sign in
                  </Button>
                </Link>
                <Link to="/register">
                  <Button size="sm">Create account</Button>
                </Link>
              </div>
            )}
          </div>
        </div>
      </header>

      <Drawer
        open={mobileNavOpen}
        onClose={() => setMobileNavOpen(false)}
        side="left"
        title="Menu"
        widthClassName="w-[85vw] max-w-xs"
      >
        <nav aria-label="Mobile" className="flex flex-col gap-1 p-4">
          {NAV_LINKS.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.to === '/'}
              onClick={() => setMobileNavOpen(false)}
              className={({ isActive }) =>
                cn(
                  'rounded-xl px-3 py-2.5 text-sm font-medium transition-colors',
                  isActive ? 'bg-brand/10 text-brand' : 'text-text hover:bg-surface-2',
                )
              }
            >
              {link.label}
            </NavLink>
          ))}

          <Link
            to="/wishlist"
            onClick={() => setMobileNavOpen(false)}
            className="flex items-center justify-between rounded-xl px-3 py-2.5 text-sm font-medium text-text transition-colors hover:bg-surface-2"
          >
            Wishlist
            {wishlistCount > 0 && <Badge variant="danger">{wishlistCount}</Badge>}
          </Link>

          <p className="mt-4 px-3 text-xs font-semibold uppercase tracking-wider text-muted">
            Categories
          </p>
          <div className="flex flex-col">
            {(categories ?? []).map((category) => (
              <Link
                key={category.id}
                to={`/shop/${category.slug}`}
                onClick={() => setMobileNavOpen(false)}
                className="flex items-center justify-between rounded-xl px-3 py-2.5 text-sm text-text transition-colors hover:bg-surface-2"
              >
                <span className="truncate">{category.name}</span>
                <span className="text-xs text-muted">{category.product_count}</span>
              </Link>
            ))}
            {(categories ?? []).length === 0 && (
              <p className="px-3 py-2 text-sm text-muted">No categories yet.</p>
            )}
          </div>

          {!isAuthenticated && (
            <div className="mt-6 grid gap-2 border-t border-border pt-4">
              <Link to="/login" onClick={() => setMobileNavOpen(false)}>
                <Button fullWidth>Sign in</Button>
              </Link>
              <Link to="/register" onClick={() => setMobileNavOpen(false)}>
                <Button variant="outline" fullWidth>
                  Create account
                </Button>
              </Link>
            </div>
          )}
        </nav>
      </Drawer>
    </>
  );
}

export default Navbar;
