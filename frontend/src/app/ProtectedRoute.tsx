import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuthStore } from '@/shared/store/authStore';
import { canAccessRole } from '@/shared/lib/roleRedirect';
import type { Role } from '@/shared/types';

interface ProtectedRouteProps {
  allowedRoles: Role[];
}

export function ProtectedRoute({ allowedRoles }: ProtectedRouteProps) {
  const { isAuthenticated, user } = useAuthStore();
  const location = useLocation();

  if (!isAuthenticated || !user) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  }

  if (!canAccessRole(user.role, allowedRoles)) {
    return <Navigate to="/login" replace />;
  }

  return <Outlet />;
}
