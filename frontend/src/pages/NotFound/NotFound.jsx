import { Link as RouterLink } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { Box, Button, Typography } from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import usePageTitle from '../../hooks/usePageTitle';
import { selectUserRole } from '../../store/slices/authSlice';
import { getHomePath } from '../../constants/navigation';

/** Shown for any URL that does not match a route (login required, like every other page). */
export default function NotFound() {
  usePageTitle('Page not found');
  const role = useSelector(selectUserRole);

  return (
    <Box
      sx={{ minHeight: '60vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center', p: 3 }}
    >
      <Typography variant="h1" component="p" color="primary" sx={{ fontSize: { xs: '5rem', md: '7rem' } }}>
        404
      </Typography>
      <Typography variant="h4" component="h1" gutterBottom>
        Page not found
      </Typography>
      <Typography color="text.secondary" sx={{ mb: 3, maxWidth: 440 }}>
        The page you are looking for doesn’t exist or has been moved.
      </Typography>
      <Button component={RouterLink} to={getHomePath(role)} variant="contained" startIcon={<ArrowBackIcon />}>
        Back to home
      </Button>
    </Box>
  );
}
