import type { ReactNode } from 'react';
import { Link, Navigate, Outlet, useLocation } from 'react-router-dom';
import { ShieldAlert } from 'lucide-react';
import { useAuthStore } from '@/store/auth';
import { Button, EmptyState } from '@/components/ui';

export interface AdminRouteProps {
  children?: ReactNode;
}

/**
 * Admin-only gate. Signed-out visitors go to login; signed-in non-admins get a
 * clear "not permitted" screen rather than a silent redirect loop.
 */
export function AdminRoute({ children }: AdminRouteProps) {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const isAdmin = useAuthStore((state) => state.isAdmin);
  const location = useLocation();

  if (!isAuthenticated) {
    const redirect = encodeURIComponent(`${location.pathname}${location.search}`);
    return <Navigate to={`/login?redirect=${redirect}`} replace />;
  }

  if (!isAdmin) {
    return (
      <main className="mx-auto w-full max-w-3xl px-4 py-24 sm:px-6 lg:px-8">
        <EmptyState
          icon={<ShieldAlert />}
          title="Admin access only"
          description="This area is restricted to store administrators. Sign in with an admin account to continue."
          action={
            <>
              <Link to="/">
                <Button>Back to store</Button>
              </Link>
              <Link to="/account">
                <Button variant="outline">Go to my account</Button>
              </Link>
            </>
          }
        />
      </main>
    );
  }

  return <>{children ?? <Outlet />}</>;
}

export default AdminRoute;
