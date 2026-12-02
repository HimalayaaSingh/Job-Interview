import { Navigate, Outlet } from 'react-router-dom';
import { useAuth, dashboardPath } from '../context/AuthContext.jsx';
import { Skeleton } from './ui/index.js';

export function ProtectedRoute({ roles }) {
  const { user, loading } = useAuth();
  if (loading) return <div className="mx-auto max-w-content space-y-4 py-10"><Skeleton className="h-9 w-64" /><Skeleton className="h-24 w-full" /></div>;
  if (!user) return <Navigate to="/login" replace />;
  if (roles && !roles.includes(user.role)) return <Navigate to={dashboardPath(user.role)} replace />;
  return <Outlet />;
}
