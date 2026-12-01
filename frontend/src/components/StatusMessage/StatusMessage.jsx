import { Alert, Button, Paper, Typography } from '@mui/material';
import RefreshIcon from '@mui/icons-material/Refresh';

/** Error message with a Retry button (failed API request). */
export function ErrorMessage({ message, onRetry }) {
  return (
    <Alert
      severity="error"
      action={
        onRetry && (
          <Button color="inherit" size="small" startIcon={<RefreshIcon />} onClick={onRetry}>
            Retry
          </Button>
        )
      }
    >
      {message}
    </Alert>
  );
}

/** "Nothing here" panel with an icon, a title, a hint and an optional action. */
export function EmptyState({ icon: Icon, title, children, action }) {
  return (
    <Paper variant="outlined" sx={{ p: { xs: 4, sm: 6 }, textAlign: 'center', borderRadius: '16px' }}>
      {Icon && <Icon sx={{ fontSize: 48, color: 'text.disabled' }} />}
      <Typography variant="h6" component="p" sx={{ mt: 1 }}>
        {title}
      </Typography>
      {children && (
        <Typography color="text.secondary" sx={{ maxWidth: 520, mx: 'auto', mb: action ? 2 : 0 }}>
          {children}
        </Typography>
      )}
      {action}
    </Paper>
  );
}
