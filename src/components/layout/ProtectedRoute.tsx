import type { ReactNode } from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuthStore } from '@/store/auth';

export interface ProtectedRouteProps {
  children?: ReactNode;
}

/**
 * Gates a route behind authentication. Unauthenticated visitors are sent to
 * /login?redirect=<path> so they land back where they intended after signing in.
 */
export function ProtectedRoute({ children }: ProtectedRouteProps) {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const location = useLocation();

  if (!isAuthenticated) {
    const redirect = encodeURIComponent(`${location.pathname}${location.search}`);
    return <Navigate to={`/login?redirect=${redirect}`} replace />;
  }

  return <>{children ?? <Outlet />}</>;
}

export default ProtectedRoute;
