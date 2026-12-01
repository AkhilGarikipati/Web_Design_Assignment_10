import { Link as RouterLink, NavLink } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import {
  AppBar,
  Avatar,
  Box,
  Button,
  Chip,
  Container,
  Divider,
  Drawer,
  IconButton,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Toolbar,
  Typography,
} from '@mui/material';
import { alpha } from '@mui/material/styles';
import MenuIcon from '@mui/icons-material/Menu';
import LogoutIcon from '@mui/icons-material/Logout';
import WorkIcon from '@mui/icons-material/Work';
import AdminPanelSettingsOutlinedIcon from '@mui/icons-material/AdminPanelSettingsOutlined';
import BadgeOutlinedIcon from '@mui/icons-material/BadgeOutlined';
import { logout, selectAuth } from '../../store/slices/authSlice';
import { navDrawerClosed, navDrawerOpened, selectUi } from '../../store/slices/uiSlice';
import { ROLES, ROLE_LABELS, getHomePath, getNavLinks } from '../../constants/navigation';
import getInitials from '../../utils/getInitials';

const activeLinkSx = { color: 'primary.main', bgcolor: (theme) => alpha(theme.palette.primary.main, 0.08) };

function Brand({ to, isAdmin }) {
  return (
    <Box
      component={RouterLink}
      to={to}
      sx={{ display: 'flex', alignItems: 'center', gap: 1.25, color: 'inherit', textDecoration: 'none', mr: 3 }}
    >
      <Box
        sx={{
          width: 36,
          height: 36,
          borderRadius: 2.5,
          bgcolor: isAdmin ? 'secondary.main' : 'primary.main',
          color: 'primary.contrastText',
          display: 'grid',
          placeItems: 'center',
        }}
      >
        <WorkIcon fontSize="small" />
      </Box>
      <Typography variant="h6" component="span" sx={{ fontWeight: 800, letterSpacing: '-0.02em' }}>
        JobPortal
      </Typography>
      {isAdmin && (
        <Typography variant="overline" component="span" color="secondary" sx={{ fontWeight: 700, lineHeight: 1, mt: 0.25 }}>
          Admin
        </Typography>
      )}
    </Box>
  );
}

/** "Admin" / "Employee" badge for the logged-in user. */
function RoleChip({ role, size = 'small' }) {
  const isAdmin = role === ROLES.ADMIN;
  return (
    <Chip
      size={size}
      icon={isAdmin ? <AdminPanelSettingsOutlinedIcon /> : <BadgeOutlinedIcon />}
      label={ROLE_LABELS[role]}
      color={isAdmin ? 'secondary' : 'primary'}
      variant="outlined"
    />
  );
}

/**
 * Top navigation bar. Shows only the pages of the logged-in user's portal
 * (admin: Employees, Add Job - employee: Home, About, Jobs, Companies, Contact),
 * the user's name and type, and a logout button.
 */
export default function Navbar() {
  const dispatch = useDispatch();
  const { user, logoutStatus } = useSelector(selectAuth);
  const { navDrawerOpen } = useSelector(selectUi);

  const role = user?.type;
  const links = getNavLinks(role);
  const homePath = getHomePath(role);
  const initials = getInitials(user?.fullName);
  const loggingOut = logoutStatus === 'loading';

  // Ends the session on the server (POST /user/logout). Once the user is cleared,
  // <RequireAuth> sends the browser to the login page.
  const handleLogout = () => {
    dispatch(navDrawerClosed());
    dispatch(logout());
  };

  return (
    <AppBar
      position="sticky"
      color="inherit"
      sx={{
        bgcolor: (theme) => alpha(theme.palette.background.paper, 0.92),
        backdropFilter: 'blur(8px)',
        borderBottom: 1,
        borderColor: 'divider',
      }}
    >
      <Container maxWidth="lg">
        <Toolbar disableGutters sx={{ minHeight: { xs: 64 } }}>
          <Brand to={homePath} isAdmin={role === ROLES.ADMIN} />

          {/* Desktop links */}
          <Box component="nav" aria-label="Main navigation" sx={{ display: { xs: 'none', md: 'flex' }, gap: 0.5, flexGrow: 1 }}>
            {links.map(({ label, path }) => (
              <Button
                key={path}
                component={NavLink}
                to={path}
                end={path === '/'}
                sx={{ color: 'text.secondary', px: 1.5, '&:hover': { color: 'text.primary' }, '&.active': activeLinkSx }}
              >
                {label}
              </Button>
            ))}
          </Box>

          {/* Desktop user + logout */}
          <Box sx={{ display: { xs: 'none', md: 'flex' }, alignItems: 'center', gap: 1.5 }}>
            <Chip
              avatar={<Avatar>{initials}</Avatar>}
              label={user?.fullName}
              variant="outlined"
              sx={{ display: { md: 'none', lg: 'flex' }, maxWidth: 200 }}
            />
            <RoleChip role={role} />
            <Button variant="outlined" startIcon={<LogoutIcon />} onClick={handleLogout} disabled={loggingOut}>
              {loggingOut ? 'Logging out…' : 'Log out'}
            </Button>
          </Box>

          {/* Mobile menu button */}
          <Box sx={{ display: { xs: 'flex', md: 'none' }, ml: 'auto' }}>
            <IconButton edge="end" aria-label="Open navigation menu" onClick={() => dispatch(navDrawerOpened())}>
              <MenuIcon />
            </IconButton>
          </Box>
        </Toolbar>
      </Container>

      {/* Mobile navigation drawer */}
      <Drawer anchor="right" open={navDrawerOpen} onClose={() => dispatch(navDrawerClosed())}>
        <Box sx={{ width: 280, display: 'flex', flexDirection: 'column', height: '100%' }} role="presentation">
          <Box sx={{ p: 2.5, display: 'flex', alignItems: 'center', gap: 1.5 }}>
            <Avatar sx={{ bgcolor: 'primary.main' }}>{initials}</Avatar>
            <Box sx={{ minWidth: 0 }}>
              <Typography variant="subtitle1" noWrap>
                {user?.fullName}
              </Typography>
              <Typography variant="body2" color="text.secondary" noWrap>
                {user?.email}
              </Typography>
              <Box sx={{ mt: 0.75 }}>
                <RoleChip role={role} />
              </Box>
            </Box>
          </Box>
          <Divider />
          <List component="nav" aria-label="Main navigation" sx={{ flexGrow: 1 }}>
            {links.map(({ label, path, icon: Icon }) => (
              <ListItem key={path} disablePadding>
                <ListItemButton
                  component={NavLink}
                  to={path}
                  end={path === '/'}
                  onClick={() => dispatch(navDrawerClosed())}
                  sx={{ '&.active': activeLinkSx }}
                >
                  <ListItemIcon sx={{ color: 'inherit', minWidth: 40 }}>
                    <Icon />
                  </ListItemIcon>
                  <ListItemText primary={label} />
                </ListItemButton>
              </ListItem>
            ))}
          </List>
          <Divider />
          <Box sx={{ p: 2 }}>
            <Button fullWidth variant="outlined" startIcon={<LogoutIcon />} onClick={handleLogout} disabled={loggingOut}>
              {loggingOut ? 'Logging out…' : 'Log out'}
            </Button>
          </Box>
        </Box>
      </Drawer>
    </AppBar>
  );
}
