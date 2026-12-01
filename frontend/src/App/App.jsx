import { useEffect } from 'react';
import { Route, Routes } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { checkSession } from '../store/slices/authSlice';
import { PATHS, ROLES } from '../constants/navigation';
import Layout from '../components/Layout';
import RequireAuth from '../components/RequireAuth';
import RequireRole from '../components/RequireRole';
import Login from '../pages/Login';
import Home from '../pages/Home';
import About from '../pages/About';
import Jobs from '../pages/Jobs';
import CompanyShowcase from '../pages/CompanyShowcase';
import Contact from '../pages/Contact';
import Employees from '../pages/Employees';
import AddJob from '../pages/AddJob';
import NotFound from '../pages/NotFound';

/**
 * Route table.
 *  /login                       public login page (the only route without login)
 *
 *  Employee portal (type "employee") - the pages from the previous assignment
 *  /, /about, /jobs,
 *  /companies, /contact
 *
 *  Admin portal (type "admin")
 *  /employees                   all users (name, email, type) in a table
 *  /add-job                     form that calls POST /create/job
 *
 *  *                            404 page (also requires login)
 *
 * <RequireAuth> sends visitors without a session to /login; <RequireRole> shows "Access denied"
 * when a user opens a page of the other portal.
 */
export default function App() {
  const dispatch = useDispatch();

  // Restore the session from the cookie when the app loads (e.g. after a page refresh).
  useEffect(() => {
    dispatch(checkSession());
  }, [dispatch]);

  return (
    <Routes>
      <Route path={PATHS.login} element={<Login />} />

      <Route element={<RequireAuth />}>
        <Route element={<Layout />}>
          <Route element={<RequireRole role={ROLES.EMPLOYEE} />}>
            <Route path={PATHS.home} element={<Home />} />
            <Route path={PATHS.about} element={<About />} />
            <Route path={PATHS.jobs} element={<Jobs />} />
            <Route path={PATHS.companies} element={<CompanyShowcase />} />
            <Route path={PATHS.contact} element={<Contact />} />
          </Route>

          <Route element={<RequireRole role={ROLES.ADMIN} />}>
            <Route path={PATHS.employees} element={<Employees />} />
            <Route path={PATHS.addJob} element={<AddJob />} />
          </Route>

          <Route path="*" element={<NotFound />} />
        </Route>
      </Route>
    </Routes>
  );
}
