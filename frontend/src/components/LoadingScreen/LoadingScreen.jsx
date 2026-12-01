import { Box, CircularProgress, Typography } from '@mui/material';

/** Full-page spinner, e.g. while the saved session is being checked. */
export default function LoadingScreen({ message = 'Loading…' }) {
  return (
    <Box
      role="status"
      sx={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 2 }}
    >
      <CircularProgress />
      <Typography color="text.secondary">{message}</Typography>
    </Box>
  );
}
