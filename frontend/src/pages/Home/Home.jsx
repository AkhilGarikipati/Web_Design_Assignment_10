import { useEffect } from 'react';
import { Link as RouterLink } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { Avatar, Box, Button, Card, CardContent, Container, Grid, Paper, Stack, Typography } from '@mui/material';
import { alpha } from '@mui/material/styles';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import WorkOutlineIcon from '@mui/icons-material/WorkOutlined';
import PaidOutlinedIcon from '@mui/icons-material/PaidOutlined';
import BoltOutlinedIcon from '@mui/icons-material/BoltOutlined';
import SearchIcon from '@mui/icons-material/Search';
import BusinessOutlinedIcon from '@mui/icons-material/BusinessOutlined';
import ArticleOutlinedIcon from '@mui/icons-material/ArticleOutlined';
import usePageTitle from '../../hooks/usePageTitle';
import JobCard from '../../components/JobCard';
import JobDetailsDialog from '../../components/JobDetailsDialog';
import LoadingSpinner from '../../components/LoadingSpinner';
import { EmptyState, ErrorMessage } from '../../components/StatusMessage';
import { selectCurrentUser } from '../../store/slices/authSlice';
import { fetchFeaturedJobs, jobSelected, selectFeaturedJobs } from '../../store/slices/jobsSlice';
import { PATHS } from '../../constants/navigation';
import { brandGradient } from '../../theme/theme';

const STEPS = [
  {
    title: 'Explore jobs',
    text: 'Browse every open position with the company, a description and the annual salary.',
    icon: SearchIcon,
    to: PATHS.jobs,
  },
  {
    title: 'Research companies',
    text: 'Get to know the companies hiring on JobPortal in the Company Showcase.',
    icon: BusinessOutlinedIcon,
    to: PATHS.companies,
  },
  {
    title: 'Read the details',
    text: 'Open any listing to read the full description before you reach out to the employer.',
    icon: ArticleOutlinedIcon,
    to: PATHS.jobs,
  },
];

/** Employee landing page: welcome hero, quick stats, the newest jobs (GET /jobs) and how it works. */
export default function Home() {
  usePageTitle('Home');
  const dispatch = useDispatch();
  const user = useSelector(selectCurrentUser);
  const { items: featuredJobs, total, status, error } = useSelector(selectFeaturedJobs);
  const firstName = user?.fullName?.split(' ')[0] ?? 'there';

  useEffect(() => {
    const request = dispatch(fetchFeaturedJobs());
    return () => request.abort();
  }, [dispatch]);

  const loaded = status === 'succeeded';
  const stats = [
    { value: loaded ? total : '…', label: 'Open positions', icon: WorkOutlineIcon },
    { value: '100%', label: 'Listings show the salary', icon: PaidOutlinedIcon },
    { value: 'Live', label: 'New jobs appear instantly', icon: BoltOutlinedIcon },
  ];

  return (
    <>
      {/* Hero */}
      <Box sx={{ background: brandGradient, color: 'common.white', pt: { xs: 7, md: 10 }, pb: { xs: 10, md: 14 } }}>
        <Container maxWidth="lg">
          <Typography variant="overline" component="p" sx={{ letterSpacing: 2, opacity: 0.85, fontWeight: 600 }}>
            Welcome back, {firstName}
          </Typography>
          <Typography variant="h2" component="h1" sx={{ fontSize: { xs: '2.25rem', md: '3.5rem' }, maxWidth: 760, mt: 1 }}>
            Find the job that fits your future.
          </Typography>
          <Typography variant="h6" component="p" sx={{ fontWeight: 400, opacity: 0.9, maxWidth: 640, mt: 2 }}>
            Explore roles from innovative companies, see what each position pays, and read the full details in one click.
          </Typography>
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} sx={{ mt: 4 }}>
            <Button
              component={RouterLink}
              to={PATHS.jobs}
              size="large"
              variant="contained"
              endIcon={<ArrowForwardIcon />}
              sx={{ bgcolor: 'common.white', color: 'primary.dark', '&:hover': { bgcolor: 'grey.100' } }}
            >
              Browse jobs
            </Button>
            <Button
              component={RouterLink}
              to={PATHS.companies}
              size="large"
              variant="outlined"
              sx={{ color: 'common.white', borderColor: 'rgba(255,255,255,0.6)', '&:hover': { borderColor: 'common.white', bgcolor: 'rgba(255,255,255,0.08)' } }}
            >
              Explore companies
            </Button>
          </Stack>
        </Container>
      </Box>

      <Container maxWidth="lg">
        {/* Stats (overlapping the hero) */}
        <Grid container spacing={2} sx={{ mt: { xs: -6, md: -8 } }}>
          {stats.map(({ value, label, icon: Icon }) => (
            <Grid key={label} size={{ xs: 12, sm: 4 }}>
              <Paper variant="outlined" sx={{ p: 3, borderRadius: '16px', display: 'flex', alignItems: 'center', gap: 2, boxShadow: 2 }}>
                <Avatar sx={{ bgcolor: (theme) => alpha(theme.palette.primary.main, 0.1), color: 'primary.main', width: 52, height: 52 }}>
                  <Icon />
                </Avatar>
                <Box>
                  <Typography variant="h5" component="p">
                    {value}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {label}
                  </Typography>
                </Box>
              </Paper>
            </Grid>
          ))}
        </Grid>

        {/* Newest jobs */}
        <Box component="section" sx={{ mt: 10 }}>
          <Stack
            direction={{ xs: 'column', sm: 'row' }}
            spacing={2}
            sx={{ justifyContent: 'space-between', alignItems: { xs: 'flex-start', sm: 'flex-end' }, mb: 3 }}
          >
            <Box>
              <Typography variant="h4" component="h2">
                Newest jobs
              </Typography>
              <Typography color="text.secondary">The latest openings posted by our admins.</Typography>
            </Box>
            <Button component={RouterLink} to={PATHS.jobs} endIcon={<ArrowForwardIcon />}>
              {loaded ? `View all ${total} jobs` : 'View all jobs'}
            </Button>
          </Stack>

          {(status === 'idle' || status === 'loading') && <LoadingSpinner message="Loading the newest jobs…" />}
          {status === 'failed' && <ErrorMessage message={error} onRetry={() => dispatch(fetchFeaturedJobs())} />}
          {loaded && featuredJobs.length === 0 && (
            <EmptyState icon={WorkOutlineIcon} title="No open positions yet">
              New jobs appear here as soon as an admin posts them.
            </EmptyState>
          )}
          {loaded && featuredJobs.length > 0 && (
            <Grid container spacing={3}>
              {featuredJobs.map((job) => (
                <Grid key={job.id} size={{ xs: 12, md: 4 }}>
                  <JobCard job={job} onViewDetails={(selected) => dispatch(jobSelected(selected))} />
                </Grid>
              ))}
            </Grid>
          )}
        </Box>

        {/* How it works */}
        <Box component="section" sx={{ mt: 10 }}>
          <Typography variant="h4" component="h2" sx={{ textAlign: 'center' }}>
            How JobPortal works
          </Typography>
          <Typography color="text.secondary" sx={{ textAlign: 'center', mb: 4 }}>
            Three simple steps to your next role.
          </Typography>
          <Grid container spacing={3}>
            {STEPS.map(({ title, text, icon: Icon, to }, index) => (
              <Grid key={title} size={{ xs: 12, md: 4 }}>
                <Card sx={{ height: '100%' }}>
                  <CardContent sx={{ p: 3 }}>
                    <Stack direction="row" spacing={2} sx={{ alignItems: 'center', mb: 2 }}>
                      <Avatar sx={{ bgcolor: 'primary.main' }}>
                        <Icon />
                      </Avatar>
                      <Typography variant="overline" color="text.secondary" sx={{ fontWeight: 700 }}>
                        Step {index + 1}
                      </Typography>
                    </Stack>
                    <Typography variant="h6" component="h3" gutterBottom>
                      {title}
                    </Typography>
                    <Typography color="text.secondary" sx={{ mb: 2 }}>
                      {text}
                    </Typography>
                    <Button component={RouterLink} to={to} size="small" endIcon={<ArrowForwardIcon />}>
                      Go
                    </Button>
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>
        </Box>
      </Container>

      <JobDetailsDialog />
    </>
  );
}
