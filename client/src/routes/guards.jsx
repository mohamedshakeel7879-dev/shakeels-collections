import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import PageLoader from '../components/PageLoader';
import NotFound from '../pages/NotFound';

/** Logged-in customers only; others go to /login and come back afterwards. */
export function ProtectedRoute({ children }) {
  const { user, ready } = useAuth();
  const location = useLocation();
  if (!ready) return <PageLoader />;
  if (!user) {
    return <Navigate to={`/login?redirect=${encodeURIComponent(location.pathname + location.search)}`} replace />;
  }
  return children;
}

/**
 * Admins only. Everyone else sees a normal 404, so the admin area isn't advertised.
 * (The API enforces this too: this guard is only for the interface.)
 */
export function AdminRoute({ children }) {
  const { user, ready } = useAuth();
  const location = useLocation();
  if (!ready) return <PageLoader />;
  if (!user) return <Navigate to={`/login?redirect=${encodeURIComponent(location.pathname)}`} replace />;
  if (user.role !== 'admin') return <NotFound />;
  return children;
}

/** Only allow redirects inside this site (never to another domain). */
export function safeRedirect(value, fallback = '/') {
  return value && value.startsWith('/') && !value.startsWith('//') ? value : fallback;
}

/**
 * Login/register pages: logged-in users are sent on, to the page they came from
 * (?redirect=/checkout) or to their home page.
 */
export function GuestRoute({ children }) {
  const { user, ready } = useAuth();
  const location = useLocation();
  if (!ready) return <PageLoader />;
  if (user) {
    const redirect = new URLSearchParams(location.search).get('redirect');
    return <Navigate to={safeRedirect(redirect, user.role === 'admin' ? '/admin' : '/')} replace />;
  }
  return children;
}
