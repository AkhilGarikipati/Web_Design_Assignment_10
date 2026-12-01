import { Navigate, useLocation } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  CircularProgress,
  IconButton,
  InputAdornment,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import WorkIcon from '@mui/icons-material/Work';
import EmailOutlinedIcon from '@mui/icons-material/EmailOutlined';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import Visibility from '@mui/icons-material/Visibility';
import VisibilityOff from '@mui/icons-material/VisibilityOff';
import BadgeOutlinedIcon from '@mui/icons-material/BadgeOutlined';
import AdminPanelSettingsOutlinedIcon from '@mui/icons-material/AdminPanelSettingsOutlined';
import ShieldOutlinedIcon from '@mui/icons-material/ShieldOutlined';
import usePageTitle from '../../hooks/usePageTitle';
import useForm from '../../hooks/useForm';
import LoadingScreen from '../../components/LoadingScreen';
import { login, loginErrorCleared, noticeCleared, selectAuth } from '../../store/slices/authSlice';
import { passwordVisibilityToggled, selectUi } from '../../store/slices/uiSlice';
import { canAccessPath, getHomePath } from '../../constants/navigation';
import { brandGradient } from '../../theme/theme';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const HIGHLIGHTS = [
  { text: 'Employees: browse open jobs and the companies hiring', icon: BadgeOutlinedIcon },
  { text: 'Admins: view every employee and post new jobs', icon: AdminPanelSettingsOutlinedIcon },
  { text: 'One secure login - you only see the pages for your role', icon: ShieldOutlinedIcon },
];

function validate({ email, password }) {
  const errors = {};
  if (!email.trim()) errors.email = 'Email is required.';
  else if (!EMAIL_PATTERN.test(email.trim())) errors.email = 'Enter a valid email address.';
  if (!password) errors.password = 'Password is required.';
  return errors;
}

/**
 * Login page (the only page that does not require a session). Authenticates against the
 * users stored by the API (POST /user/login). The response includes the account type:
 * admins are sent to the admin portal, employees to the employee portal.
 */
export default function Login() {
  usePageTitle('Log in');
  const dispatch = useDispatch();
  const location = useLocation();
  const { user, sessionStatus, loginStatus, loginError, notice } = useSelector(selectAuth);
  const { passwordVisible } = useSelector(selectUi);
  const { values, errors, handleChange, setErrors } = useForm('login');
  const submitting = loginStatus === 'loading';

  if (sessionStatus !== 'done') return <LoadingScreen message="Checking your session…" />;

  // Logged in: go to the page the user originally asked for if their role may open it,
  // otherwise to the home page of their portal (admin -> Employees, employee -> Home).
  if (user) {
    const from = location.state?.from;
    const redirectTo =
      from && canAccessPath(user.type, from.pathname) ? `${from.pathname}${from.search ?? ''}` : getHomePath(user.type);
    return <Navigate to={redirectTo} replace />;
  }

  const handleFieldChange = (event) => {
    handleChange(event);
    if (loginError) dispatch(loginErrorCleared());
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    dispatch(noticeCleared());
    const validationErrors = validate(values);
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length) return;

    // On success the user is stored in Redux and the <Navigate> above redirects.
    dispatch(login({ email: values.email.trim(), password: values.password }));
  };

  return (
    <Box sx={{ minHeight: '100vh', display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' } }}>
      {/* Brand panel (hidden on small screens) */}
      <Box
        sx={{
          display: { xs: 'none', md: 'flex' },
          flexDirection: 'column',
          justifyContent: 'center',
          px: { md: 6, lg: 10 },
          background: brandGradient,
          color: 'common.white',
        }}
      >
        <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center', mb: 6 }}>
          <Box sx={{ width: 44, height: 44, borderRadius: 3, bgcolor: 'rgba(255,255,255,0.18)', display: 'grid', placeItems: 'center' }}>
            <WorkIcon />
          </Box>
          <Typography variant="h5" component="span" sx={{ fontWeight: 800 }}>
            JobPortal
          </Typography>
        </Stack>
        <Typography variant="h3" component="p" sx={{ mb: 2, maxWidth: 520 }}>
          One portal for admins and employees.
        </Typography>
        <Typography variant="h6" component="p" sx={{ fontWeight: 400, opacity: 0.9, mb: 4, maxWidth: 520 }}>
          Sign in and you are taken straight to the pages for your account type.
        </Typography>
        <Stack spacing={1.5}>
          {HIGHLIGHTS.map(({ text, icon: Icon }) => (
            <Stack key={text} direction="row" spacing={1.5} sx={{ alignItems: 'center' }}>
              <Icon sx={{ opacity: 0.9 }} />
              <Typography>{text}</Typography>
            </Stack>
          ))}
        </Stack>
      </Box>

      {/* Login form */}
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', p: { xs: 2, sm: 4 } }}>
        <Card sx={{ width: '100%', maxWidth: 440, boxShadow: { xs: 0, sm: 3 } }}>
          <CardContent sx={{ p: { xs: 3, sm: 5 } }}>
            <Typography variant="h4" component="h1" gutterBottom>
              Welcome back
            </Typography>
            <Typography color="text.secondary" sx={{ mb: 3 }}>
              Log in with the email and password of your admin or employee account.
            </Typography>

            {notice && (
              <Alert severity={notice.severity} onClose={() => dispatch(noticeCleared())} sx={{ mb: 2 }}>
                {notice.message}
              </Alert>
            )}
            {loginError && (
              <Alert severity="error" sx={{ mb: 2 }} role="alert">
                {loginError}
              </Alert>
            )}

            <Box component="form" noValidate onSubmit={handleSubmit}>
              <Stack spacing={2.5}>
                <TextField
                  label="Email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  autoFocus
                  fullWidth
                  value={values.email}
                  onChange={handleFieldChange}
                  error={Boolean(errors.email)}
                  helperText={errors.email}
                  slotProps={{
                    input: {
                      startAdornment: (
                        <InputAdornment position="start">
                          <EmailOutlinedIcon color="action" />
                        </InputAdornment>
                      ),
                    },
                  }}
                />
                <TextField
                  label="Password"
                  name="password"
                  type={passwordVisible ? 'text' : 'password'}
                  autoComplete="current-password"
                  fullWidth
                  value={values.password}
                  onChange={handleFieldChange}
                  error={Boolean(errors.password)}
                  helperText={errors.password}
                  slotProps={{
                    input: {
                      startAdornment: (
                        <InputAdornment position="start">
                          <LockOutlinedIcon color="action" />
                        </InputAdornment>
                      ),
                      endAdornment: (
                        <InputAdornment position="end">
                          <IconButton
                            aria-label={passwordVisible ? 'Hide password' : 'Show password'}
                            onClick={() => dispatch(passwordVisibilityToggled())}
                            edge="end"
                          >
                            {passwordVisible ? <VisibilityOff /> : <Visibility />}
                          </IconButton>
                        </InputAdornment>
                      ),
                    },
                  }}
                />
                <Button
                  type="submit"
                  variant="contained"
                  size="large"
                  fullWidth
                  disabled={submitting}
                  startIcon={submitting ? <CircularProgress size={18} color="inherit" /> : null}
                >
                  {submitting ? 'Logging in…' : 'Log in'}
                </Button>
              </Stack>
            </Box>
          </CardContent>
        </Card>
      </Box>
    </Box>
  );
}
