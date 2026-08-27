import { Suspense } from 'react';
import { Outlet } from 'react-router-dom';
import { Navbar } from './Navbar';
import { Footer } from './Footer';
import { CartDrawer } from './CartDrawer';
import { SearchDialog } from './SearchDialog';
import { LoadingScreen } from '@/components/common/LoadingScreen';

/** Storefront shell: navbar, page outlet, footer, plus the global overlays. */
export function Layout() {
  return (
    <div className="flex min-h-screen flex-col bg-bg">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-[70] focus:rounded-xl focus:bg-surface focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-text focus:shadow-lift focus:ring-2 focus:ring-brand"
      >
        Skip to content
      </a>

      <Navbar />

      <main id="main-content" className="flex-1">
        <Suspense fallback={<LoadingScreen />}>
          <Outlet />
        </Suspense>
      </main>

      <Footer />

      <CartDrawer />
      <SearchDialog />
    </div>
  );
}

export default Layout;
