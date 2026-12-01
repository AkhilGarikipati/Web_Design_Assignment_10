import { Link as RouterLink } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { Avatar, Box, Button, Container, Typography } from '@mui/material';
import { alpha } from '@mui/material/styles';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import usePageTitle from '../../hooks/usePageTitle';
import { selectUserRole } from '../../store/slices/authSlice';
import { ROLES, getHomePath } from '../../constants/navigation';

const ROLE_WITH_ARTICLE = { [ROLES.ADMIN]: 'an admin', [ROLES.EMPLOYEE]: 'an employee' };
const PORTAL_NAME = { [ROLES.ADMIN]: 'Admin portal', [ROLES.EMPLOYEE]: 'Employee portal' };

/** Shown by <RequireRole> when a user opens a page of the other portal (e.g. an employee opening /add-job). */
export default function AccessDenied({ requiredRole }) {
  usePageTitle('Access denied');
  const role = useSelector(selectUserRole);

  return (
    <Container maxWidth="sm">
      <Box sx={{ minHeight: '60vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center', py: 8 }}>
        <Avatar sx={{ width: 72, height: 72, mb: 2, bgcolor: (theme) => alpha(theme.palette.error.main, 0.1), color: 'error.main' }}>
          <LockOutlinedIcon sx={{ fontSize: 36 }} />
        </Avatar>
        <Typography variant="overline" color="error" sx={{ fontWeight: 700, letterSpacing: 2 }}>
          Error 403
        </Typography>
        <Typography variant="h4" component="h1" gutterBottom>
          Access denied
        </Typography>
        <Typography color="text.secondary" sx={{ mb: 3 }}>
          This page is only available to {requiredRole} accounts. You are logged in as {ROLE_WITH_ARTICLE[role]}, so you
          can only use the {PORTAL_NAME[role]}.
        </Typography>
        <Button component={RouterLink} to={getHomePath(role)} variant="contained" startIcon={<ArrowBackIcon />}>
          Go to the {PORTAL_NAME[role]}
        </Button>
      </Box>
    </Container>
  );
}
