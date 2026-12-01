import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Box, Button, Container, Grid, IconButton, InputAdornment, Pagination, Paper, Stack, TextField, Typography } from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import ClearIcon from '@mui/icons-material/Clear';
import SearchOffIcon from '@mui/icons-material/SearchOff';
import WorkOffOutlinedIcon from '@mui/icons-material/WorkOffOutlined';
import usePageTitle from '../../hooks/usePageTitle';
import PageHeader from '../../components/PageHeader';
import JobCard from '../../components/JobCard';
import JobDetailsDialog from '../../components/JobDetailsDialog';
import LoadingSpinner from '../../components/LoadingSpinner';
import { EmptyState, ErrorMessage } from '../../components/StatusMessage';
import {
  JOBS_PAGE_SIZE,
  fetchJobs,
  jobSelected,
  pageChanged,
  searchApplied,
  searchChanged,
  searchCleared,
  selectAppliedJobSearch,
  selectJobList,
  selectJobSearch,
} from '../../store/slices/jobsSlice';

const SEARCH_DELAY_MS = 350;

/**
 * Employee-only Jobs page (/jobs): job postings fetched from GET /jobs, shown as cards,
 * with server-side search and pagination. All state (page, search, results, status) is in Redux.
 */
export default function Jobs() {
  usePageTitle('Jobs');
  const dispatch = useDispatch();
  const { items, status, error, page, total, totalPages } = useSelector(selectJobList);
  const search = useSelector(selectJobSearch);
  const appliedSearch = useSelector(selectAppliedJobSearch);

  // Fetch the current page whenever the page or the (debounced) search changes.
  useEffect(() => {
    const request = dispatch(fetchJobs({ page, search: appliedSearch }));
    return () => request.abort(); // cancel the old request (new page, or the user left)
  }, [dispatch, page, appliedSearch]);

  // Send the search to the API once the user stops typing.
  useEffect(() => {
    if (search.trim() === appliedSearch) return undefined;
    const timer = setTimeout(() => dispatch(searchApplied()), SEARCH_DELAY_MS);
    return () => clearTimeout(timer);
  }, [dispatch, search, appliedSearch]);

  // If the current page no longer exists (e.g. jobs were removed), show the last one.
  useEffect(() => {
    if (status === 'succeeded' && totalPages > 0 && page > totalPages) dispatch(pageChanged(totalPages));
  }, [dispatch, status, page, totalPages]);

  const handlePageChange = (_, nextPage) => {
    dispatch(pageChanged(nextPage));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const retry = () => dispatch(fetchJobs({ page, search: appliedSearch }));
  const firstShown = total === 0 ? 0 : (page - 1) * JOBS_PAGE_SIZE + 1;
  const lastShown = Math.min(page * JOBS_PAGE_SIZE, total);
  const loading = status === 'idle' || status === 'loading';

  return (
    <>
      <PageHeader
        eyebrow="Careers"
        title="Jobs"
        subtitle="Open positions posted by our admins. Each listing shows the company, the role and the annual salary."
      />

      <Container maxWidth="lg" sx={{ mt: { xs: -4, md: -5 } }}>
        <Paper variant="outlined" sx={{ p: { xs: 2, sm: 2.5 }, borderRadius: '16px', boxShadow: 2 }}>
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} sx={{ alignItems: { sm: 'center' } }}>
            <TextField
              fullWidth
              value={search}
              onChange={(event) => dispatch(searchChanged(event.target.value))}
              onKeyDown={(event) => event.key === 'Enter' && dispatch(searchApplied())}
              placeholder="Search by job title, company or keyword (e.g. Engineer, Northwind, Python)"
              slotProps={{
                htmlInput: { 'aria-label': 'Search jobs', maxLength: 100 },
                input: {
                  startAdornment: (
                    <InputAdornment position="start">
                      <SearchIcon color="action" />
                    </InputAdornment>
                  ),
                  endAdornment: search ? (
                    <InputAdornment position="end">
                      <IconButton aria-label="Clear search" onClick={() => dispatch(searchCleared())} edge="end" size="small">
                        <ClearIcon fontSize="small" />
                      </IconButton>
                    </InputAdornment>
                  ) : null,
                },
              }}
            />
            <Typography color="text.secondary" sx={{ whiteSpace: 'nowrap', minWidth: 150 }} aria-live="polite">
              {status === 'succeeded' ? `${firstShown}–${lastShown} of ${total} jobs` : ' '}
            </Typography>
          </Stack>
        </Paper>

        <Box sx={{ mt: 4 }}>
          {loading && <LoadingSpinner message="Loading jobs…" />}

          {status === 'failed' && <ErrorMessage message={error} onRetry={retry} />}

          {status === 'succeeded' && items.length === 0 && appliedSearch && (
            <EmptyState
              icon={SearchOffIcon}
              title={`No jobs match “${appliedSearch}”`}
              action={
                <Button variant="outlined" onClick={() => dispatch(searchCleared())}>
                  Clear search
                </Button>
              }
            >
              Try a different keyword or clear the search to see every position.
            </EmptyState>
          )}

          {status === 'succeeded' && items.length === 0 && !appliedSearch && (
            <EmptyState icon={WorkOffOutlinedIcon} title="No open positions yet">
              New jobs appear here as soon as an admin posts them.
            </EmptyState>
          )}

          {status === 'succeeded' && items.length > 0 && (
            <>
              <Grid container spacing={3}>
                {items.map((job) => (
                  <Grid key={job.id} size={{ xs: 12, md: 6, lg: 4 }}>
                    <JobCard job={job} onViewDetails={(selected) => dispatch(jobSelected(selected))} />
                  </Grid>
                ))}
              </Grid>

              {totalPages > 1 && (
                <Stack sx={{ mt: 5, alignItems: 'center' }}>
                  <Pagination
                    count={totalPages}
                    page={page}
                    onChange={handlePageChange}
                    color="primary"
                    shape="rounded"
                    size="large"
                    aria-label="Job listing pages"
                  />
                </Stack>
              )}
            </>
          )}
        </Box>
      </Container>

      <JobDetailsDialog />
    </>
  );
}
