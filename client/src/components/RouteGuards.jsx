import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { EmptyState, ErrorMessage, Loading } from './Feedback.jsx';

// These guards only decide what to show. The API checks every request itself.

export function RequireAuth() {
  const { user, loading, loadError, retry } = useAuth();
  const location = useLocation();

  if (loading) return <Loading />;
  if (loadError) return <ErrorMessage error={loadError} onRetry={retry} />;
  if (!user) {
    return <Navigate to="/login" replace state={{ from: location.pathname + location.search }} />;
  }
  return <Outlet />;
}

export function GuestOnly() {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) return <Loading />;
  return user ? <Navigate to={location.state?.from ?? '/'} replace /> : <Outlet />;
}

export function RequireAdmin() {
  const { isAdmin } = useAuth();
  if (!isAdmin) {
    return <EmptyState title="Admins only">Ask an admin if you need access to this page.</EmptyState>;
  }
  return <Outlet />;
}
