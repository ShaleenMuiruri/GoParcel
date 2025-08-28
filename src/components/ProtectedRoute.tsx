import { Navigate, useLocation } from 'react-router-dom';
import { getUserSession } from '@/utils/session';

interface ProtectedRouteProps {
  children: React.ReactNode;
}

export const ProtectedRoute = ({ children }: ProtectedRouteProps) => {
  const session = getUserSession();
  const location = useLocation();

  if (!session?.token) {
    return <Navigate to="/auth" replace />;
  }

  // Check if path matches user type
  const pathUserType = location.pathname.startsWith('/driver') ? 'driver' : 'client';
  if (session.userType && session.userType !== pathUserType) {
    return <Navigate to={`/${session.userType}`} replace />;
  }

  if (!session.userType) {
    return <Navigate to="/user-type" replace />;
  }

  return <>{children}</>;
};