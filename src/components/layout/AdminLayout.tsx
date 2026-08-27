import { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  ChevronDown,
  ChevronLeft,
  LayoutDashboard,
  LogOut,
  Menu,
  Moon,
  Package,
  Search,
  Store,
  Sun,
  Ticket,
  Users,
  ShoppingCart,
} from 'lucide-react';
import { IconButton, Drawer } from '@/components/ui';
import { LoadingScreen } from '@/components/common/LoadingScreen';
import { SearchDialog } from './SearchDialog';
import { useAuthStore } from '@/store/auth';
import { useUIStore } from '@/store/ui';
import { useTheme } from '@/hooks/useTheme';
import { cn, initials } from '@/lib/utils';

interface NavItem {
  to: string;
  label: string;
  icon: typeof LayoutDashboard;
  end?: boolean;
}

const NAV_ITEMS: NavItem[] = [
  { to: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/admin/products', label: 'Products', icon: Package },
  { to: '/admin/orders', label: 'Orders', icon: ShoppingCart },
  { to: '/admin/customers', label: 'Customers', icon: Users },
  { to: '/admin/coupons', label: 'Coupons', icon: Ticket },
];

const TITLES: { match: RegExp; title: string }[] = [
  { match: /^\/admin\/products\/new$/, title: 'New product' },
  { match: /^\/admin\/products\/\d+\/edit$/, title: 'Edit product' },
  { match: /^\/admin\/products/, title: 'Products' },
  { match: /^\/admin\/orders\/[^/]+$/, title: 'Order details' },
  { match: /^\/admin\/orders/, title: 'Orders' },
  { match: /^\/admin\/customers/, title: 'Customers' },
  { match: /^\/admin\/coupons/, title: 'Coupons' },
  { match: /^\/admin\/?$/, title: 'Dashboard' },
];

function SidebarNav({ collapsed, onNavigate }: { collapsed: boolean; onNavigate?: () => void }) {
  return (
    <nav aria-label="Admin" className="flex flex-1 flex-col gap-1 px-3 py-4">
      {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
        <NavLink
          key={to}
          to={to}
          end={end}
          onClick={onNavigate}
          title={collapsed ? label : undefined}
          className={({ isActive }) =>
            cn(
              'group relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors',
              'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-surface',
              collapsed && 'justify-center px-0',
              isActive
                ? 'bg-brand/10 text-brand'
                : 'text-muted hover:bg-surface-2 hover:text-text',
            )
          }
        >
          {({ isActive }) => (
            <>
              {isActive && (
                <span
                  aria-hidden="true"
                  className="absolute left-0 top-1/2 h-5 w-1 -translate-y-1/2 rounded-r-full bg-brand-gradient"
                />
              )}
              <Icon aria-hidden="true" className="h-[1.15rem] w-[1.15rem] shrink-0" />
              {!collapsed && <span className="truncate">{label}</span>}
            </>
          )}
        </NavLink>
      ))}

      <div className="mt-auto border-t border-border pt-3">
        <Link
          to="/"
          onClick={onNavigate}
          title={collapsed ? 'Back to store' : undefined}
          className={cn(
            'flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-muted transition-colors hover:bg-surface-2 hover:text-text',
            'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand',
            collapsed && 'justify-center px-0',
          )}
        >
          <Store aria-hidden="true" className="h-[1.15rem] w-[1.15rem] shrink-0" />
          {!collapsed && <span className="truncate">Back to store</span>}
        </Link>
      </div>
    </nav>
  );
}

function AdminAvatarMenu() {
  const user = useAuthStore((state) => state.user);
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

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label="Admin account menu"
        onClick={() => setOpen((prev) => !prev)}
        className="flex items-center gap-2 rounded-xl p-1 pr-2 transition-colors hover:bg-surface-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-bg"
      >
        <span
          aria-hidden="true"
          className="grid h-8 w-8 place-items-center rounded-full bg-brand-gradient text-xs font-bold text-white"
        >
          {initials(user.name)}
        </span>
        <span className="hidden max-w-[8rem] truncate text-sm font-medium text-text sm:block">
          {user.name}
        </span>
        <ChevronDown
          aria-hidden="true"
          className={cn('h-4 w-4 text-muted transition-transform', open && 'rotate-180')}
        />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            role="menu"
            initial={{ opacity: 0, y: 6, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 4, scale: 0.98 }}
            transition={{ duration: 0.15 }}
            className="absolute right-0 top-full z-50 mt-2 w-56 overflow-hidden rounded-2xl border border-border bg-surface p-1.5 shadow-lift"
          >
            <div className="border-b border-border px-3 py-2.5">
              <p className="truncate text-sm font-semibold text-text">{user.name}</p>
              <p className="truncate text-xs text-muted">{user.email}</p>
            </div>
            <Link
              to="/account"
              role="menuitem"
              onClick={() => setOpen(false)}
              className="mt-1 flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-text transition-colors hover:bg-surface-2"
            >
              <Users aria-hidden="true" className="h-4 w-4 text-muted" />
              My account
            </Link>
            <Link
              to="/"
              role="menuitem"
              onClick={() => setOpen(false)}
              className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-text transition-colors hover:bg-surface-2"
            >
              <ArrowLeft aria-hidden="true" className="h-4 w-4 text-muted" />
              Back to store
            </Link>
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                setOpen(false);
                logout();
                navigate('/');
              }}
              className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-danger transition-colors hover:bg-danger/8"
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

/** Admin shell: collapsible sidebar (drawer under lg) plus a sticky topbar. */
export function AdminLayout() {
  const collapsed = useUIStore((state) => state.sidebarCollapsed);
  const toggleSidebar = useUIStore((state) => state.toggleSidebar);
  const setSearchOpen = useUIStore((state) => state.setSearchOpen);
  const { isDark, toggleTheme } = useTheme();

  const location = useLocation();
  const [drawerOpen, setDrawerOpen] = useState(false);

  useEffect(() => {
    setDrawerOpen(false);
  }, [location.pathname]);

  const pageTitle = useMemo(() => {
    const found = TITLES.find((entry) => entry.match.test(location.pathname));
    return found?.title ?? 'Admin';
  }, [location.pathname]);

  return (
    <div className="flex min-h-screen bg-bg">
      <aside
        className={cn(
          'sticky top-0 hidden h-screen shrink-0 flex-col border-r border-border bg-surface transition-[width] duration-300 ease-spring lg:flex',
          collapsed ? 'w-[4.5rem]' : 'w-64',
        )}
      >
        <div
          className={cn(
            'flex h-16 items-center border-b border-border px-3',
            collapsed ? 'justify-center' : 'justify-between',
          )}
        >
          <Link
            to="/admin"
            aria-label="Nexa admin dashboard"
            className="flex items-center gap-2.5 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
          >
            <span
              aria-hidden="true"
              className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-brand-gradient font-display text-lg font-extrabold text-white"
            >
              N
            </span>
            {!collapsed && (
              <span className="font-display text-sm font-bold uppercase tracking-widest text-text">
                Admin
              </span>
            )}
          </Link>

          {!collapsed && (
            <IconButton label="Collapse sidebar" size="sm" onClick={toggleSidebar}>
              <ChevronLeft />
            </IconButton>
          )}
        </div>

        {collapsed && (
          <div className="flex justify-center pt-3">
            <IconButton label="Expand sidebar" size="sm" onClick={toggleSidebar}>
              <Menu />
            </IconButton>
          </div>
        )}

        <SidebarNav collapsed={collapsed} />
      </aside>

      <Drawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        side="left"
        title="Nexa admin"
        widthClassName="w-[80vw] max-w-xs"
      >
        <SidebarNav collapsed={false} onNavigate={() => setDrawerOpen(false)} />
      </Drawer>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 border-b border-border bg-surface/70 backdrop-blur-xl">
          <div className="flex h-16 items-center gap-3 px-4 sm:px-6">
            <IconButton
              label="Open admin menu"
              className="lg:hidden"
              onClick={() => setDrawerOpen(true)}
            >
              <Menu />
            </IconButton>

            <h1 className="truncate font-display text-lg font-bold tracking-tight text-text">
              {pageTitle}
            </h1>

            <div className="ml-auto flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setSearchOpen(true)}
                className="hidden h-10 items-center gap-2 rounded-xl border border-border bg-surface-2 px-3 text-sm text-muted transition-colors hover:border-brand/40 hover:text-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand md:flex"
              >
                <Search className="h-4 w-4" aria-hidden="true" />
                <span className="pr-4">Search catalogue</span>
                <kbd className="rounded border border-border bg-surface px-1.5 py-0.5 font-sans text-[0.625rem]">
                  Ctrl K
                </kbd>
              </button>

              <IconButton
                label="Search catalogue"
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

              <AdminAvatarMenu />
            </div>
          </div>
        </header>

        <main className="flex-1 px-4 py-6 sm:px-6 lg:py-8">
          <Suspense fallback={<LoadingScreen inline />}>
            <Outlet />
          </Suspense>
        </main>
      </div>

      <SearchDialog />
    </div>
  );
}

export default AdminLayout;
