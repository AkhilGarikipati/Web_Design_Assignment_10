import { Alert, Snackbar } from '@mui/material';
import { useDispatch, useSelector } from 'react-redux';
import { selectUi, snackbarClosed } from '../../store/slices/uiSlice';

/** App-wide toast message. Shown by dispatching snackbarShown({ message, severity }). */
export default function AppSnackbar() {
  const dispatch = useDispatch();
  const { snackbar } = useSelector(selectUi);

  const handleClose = (_, reason) => {
    if (reason === 'clickaway') return;
    dispatch(snackbarClosed());
  };

  return (
    <Snackbar
      open={snackbar.open}
      autoHideDuration={6000}
      onClose={handleClose}
      anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
    >
      <Alert severity={snackbar.severity} variant="filled" onClose={handleClose} sx={{ width: '100%' }}>
        {snackbar.message}
      </Alert>
    </Snackbar>
  );
}
