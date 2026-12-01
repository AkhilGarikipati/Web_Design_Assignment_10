import { Box, CircularProgress, Typography } from '@mui/material';

/** Spinner shown inside a page while an API request is running. */
export default function LoadingSpinner({ message = 'Loading…', minHeight = 240 }) {
  return (
    <Box
      role="status"
      aria-live="polite"
      sx={{ minHeight, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 2 }}
    >
      <CircularProgress />
      <Typography color="text.secondary">{message}</Typography>
    </Box>
  );
}
