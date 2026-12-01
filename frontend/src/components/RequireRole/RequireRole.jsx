import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { selectUserRole } from '../../store/slices/authSlice';
import { PATHS, getHomePath } from '../../constants/navigation';
import AccessDenied from '../../pages/AccessDenied';

/**
 * Role-based routing: renders the child routes only for users of the given type.
 *  - admins can only open the admin pages
 *  - employees can only open the employee pages
 * Anyone else sees the "Access denied" page, except at the site root ("/"), which simply
 * takes the user to their own home page.
 *
 * Usage: <Route element={<RequireRole role="admin" />}> ...admin routes... </Route>
 */
export default function RequireRole({ role }) {
  const userRole = useSelector(selectUserRole);
  const { pathname } = useLocation();

  if (userRole === role) return <Outlet />;
  if (pathname === PATHS.home) return <Navigate to={getHomePath(userRole)} replace />;
  return <AccessDenied requiredRole={role} />;
}
