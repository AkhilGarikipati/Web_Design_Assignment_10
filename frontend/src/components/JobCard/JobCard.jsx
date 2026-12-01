import { Avatar, Box, Button, Card, CardActions, CardContent, Divider, Stack, Typography } from '@mui/material';
import { alpha } from '@mui/material/styles';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import PaymentsOutlinedIcon from '@mui/icons-material/PaymentsOutlined';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import getInitials from '../../utils/getInitials';
import { formatRelativeTime, formatSalary } from '../../utils/format';

/**
 * One job posting (from GET /jobs): company, job title, description, salary and when it was posted.
 * `onViewDetails` is optional - without it (e.g. the Add Job preview) the button is hidden.
 */
export default function JobCard({ job, onViewDetails }) {
  const { companyName, title, description, salary, createdAt } = job;

  return (
    <Card
      component="article"
      sx={{
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        transition: 'box-shadow 0.2s ease, transform 0.2s ease',
        '&:hover': onViewDetails ? { boxShadow: 6, transform: 'translateY(-2px)' } : undefined,
      }}
    >
      <CardContent sx={{ flexGrow: 1, p: 3 }}>
        <Stack direction="row" spacing={2} sx={{ alignItems: 'flex-start' }}>
          <Avatar
            variant="rounded"
            sx={{
              bgcolor: (theme) => alpha(theme.palette.primary.main, 0.1),
              color: 'primary.main',
              width: 48,
              height: 48,
              fontWeight: 700,
            }}
          >
            {getInitials(companyName) || '?'}
          </Avatar>
          <Box sx={{ minWidth: 0 }}>
            <Typography variant="h6" component="h3" sx={{ lineHeight: 1.3, overflowWrap: 'anywhere' }}>
              {title || 'Job title'}
            </Typography>
            <Typography variant="body2" color="primary" sx={{ fontWeight: 600, overflowWrap: 'anywhere' }}>
              {companyName || 'Company name'}
            </Typography>
            <Stack direction="row" spacing={0.5} sx={{ alignItems: 'center', color: 'text.secondary', mt: 0.5 }}>
              <AccessTimeIcon sx={{ fontSize: 16 }} />
              <Typography variant="caption">Posted {formatRelativeTime(createdAt)}</Typography>
            </Stack>
          </Box>
        </Stack>

        <Typography
          variant="body2"
          color="text.secondary"
          sx={{
            mt: 2,
            display: '-webkit-box',
            WebkitLineClamp: 4,
            WebkitBoxOrient: 'vertical',
            overflow: 'hidden',
            whiteSpace: 'pre-line',
            overflowWrap: 'anywhere',
          }}
        >
          {description || 'The job description will appear here.'}
        </Typography>
      </CardContent>

      <Divider />

      <CardActions sx={{ px: 3, py: 2, justifyContent: 'space-between', gap: 1 }}>
        <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
          <PaymentsOutlinedIcon color="success" />
          <Box>
            <Typography variant="caption" color="text.secondary" component="p">
              Annual salary
            </Typography>
            <Typography variant="subtitle2" component="p" sx={{ whiteSpace: 'nowrap' }}>
              {salary ? formatSalary(salary) : '—'}
            </Typography>
          </Box>
        </Stack>
        {onViewDetails && (
          <Button
            variant="contained"
            onClick={() => onViewDetails(job)}
            endIcon={<ArrowForwardIcon fontSize="small" />}
            aria-label={`View details for ${title} at ${companyName}`}
          >
            View details
          </Button>
        )}
      </CardActions>
    </Card>
  );
}
