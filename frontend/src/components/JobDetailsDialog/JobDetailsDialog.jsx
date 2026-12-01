import { useDispatch, useSelector } from 'react-redux';
import {
  Avatar,
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  Stack,
  Typography,
} from '@mui/material';
import { alpha } from '@mui/material/styles';
import CloseIcon from '@mui/icons-material/Close';
import PaymentsOutlinedIcon from '@mui/icons-material/PaymentsOutlined';
import EventOutlinedIcon from '@mui/icons-material/EventOutlined';
import { jobDetailsClosed, selectSelectedJob } from '../../store/slices/jobsSlice';
import getInitials from '../../utils/getInitials';
import { formatDate, formatRelativeTime, formatSalary } from '../../utils/format';

function Detail({ icon: Icon, label, value }) {
  return (
    <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center' }}>
      <Icon color="action" />
      <Box>
        <Typography variant="caption" color="text.secondary" component="p">
          {label}
        </Typography>
        <Typography variant="subtitle2" component="p">
          {value}
        </Typography>
      </Box>
    </Stack>
  );
}

/** Full details of the job selected on the Jobs or Home page (state: jobs.selectedJob in Redux). */
export default function JobDetailsDialog() {
  const dispatch = useDispatch();
  const job = useSelector(selectSelectedJob);
  const close = () => dispatch(jobDetailsClosed());

  return (
    <Dialog open={Boolean(job)} onClose={close} maxWidth="sm" fullWidth aria-labelledby="job-details-title">
      {job && (
        <>
          <DialogTitle id="job-details-title" sx={{ pr: 7 }}>
            <Stack direction="row" spacing={2} sx={{ alignItems: 'center' }}>
              <Avatar
                variant="rounded"
                sx={{ bgcolor: (theme) => alpha(theme.palette.primary.main, 0.1), color: 'primary.main', fontWeight: 700 }}
              >
                {getInitials(job.companyName)}
              </Avatar>
              <Box sx={{ minWidth: 0 }}>
                <Typography variant="h6" component="span" sx={{ display: 'block', overflowWrap: 'anywhere' }}>
                  {job.title}
                </Typography>
                <Typography variant="body2" color="primary" component="span" sx={{ fontWeight: 600 }}>
                  {job.companyName}
                </Typography>
              </Box>
            </Stack>
          </DialogTitle>
          <IconButton aria-label="Close" onClick={close} sx={{ position: 'absolute', right: 12, top: 12 }}>
            <CloseIcon />
          </IconButton>
          <DialogContent dividers>
            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={{ xs: 2, sm: 5 }} sx={{ mb: 3 }}>
              <Detail icon={PaymentsOutlinedIcon} label="Annual salary" value={formatSalary(job.salary)} />
              <Detail
                icon={EventOutlinedIcon}
                label="Posted"
                value={`${formatDate(job.createdAt)} (${formatRelativeTime(job.createdAt)})`}
              />
            </Stack>
            <Typography variant="subtitle2" component="h3" gutterBottom>
              About the role
            </Typography>
            <Typography color="text.secondary" sx={{ whiteSpace: 'pre-line', overflowWrap: 'anywhere' }}>
              {job.description}
            </Typography>
          </DialogContent>
          <DialogActions sx={{ px: 3, py: 2 }}>
            <Button onClick={close}>Close</Button>
          </DialogActions>
        </>
      )}
    </Dialog>
  );
}
