import { useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { Box } from '@mui/material';
import Navbar from '../Navbar';
import Footer from '../Footer';
import AppSnackbar from '../AppSnackbar';

/** Shared page frame for the logged-in pages: navigation bar (links for the user's role), page content, footer. */
export default function Layout() {
  const { pathname } = useLocation();

  // Start each page at the top when navigating between pages.
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
      <Navbar />
      <Box component="main" sx={{ flexGrow: 1 }}>
        <Outlet />
      </Box>
      <Footer />
      <AppSnackbar />
    </Box>
  );
}
