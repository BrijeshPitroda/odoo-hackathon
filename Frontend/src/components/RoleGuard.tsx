import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { canAccessRoute, getDefaultRoute } from '../config/roles';

export default function RoleGuard({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const location = useLocation();

  if (!canAccessRoute(user?.role, location.pathname)) {
    return <Navigate to={getDefaultRoute(user?.role)} replace />;
  }

  return <>{children}</>;
}
