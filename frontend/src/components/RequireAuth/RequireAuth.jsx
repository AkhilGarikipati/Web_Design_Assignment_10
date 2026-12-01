import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { selectAuth } from '../../store/slices/authSlice';
import LoadingScreen from '../LoadingScreen';
import { PATHS } from '../../constants/navigation';

/**
 * Login is required for every route except /login.
 * Renders the child routes only when there is an active session. Otherwise redirects to /login
 * and remembers the page the user wanted to open, so they return to it after logging in
 * (not after an explicit logout - then the user's own home page is used).
 */
export default function RequireAuth() {
  const { user, sessionStatus, loggedOutByUser } = useSelector(selectAuth);
  const location = useLocation();

  if (sessionStatus !== 'done') return <LoadingScreen message="Checking your session…" />;
  if (!user) {
    return <Navigate to={PATHS.login} replace state={loggedOutByUser ? undefined : { from: location }} />;
  }

  return <Outlet />;
}
