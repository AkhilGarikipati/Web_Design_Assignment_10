import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import * as jobService from '../../services/jobService';
import { getErrorMessage, isRequestCancelled } from '../../services/apiClient';
import { sessionEnded } from './authSlice';

/**
 * Job postings.
 *  - list:     the employee Jobs page (GET /jobs with pagination + search)
 *  - featured: the newest jobs on the employee Home page
 *  - create:   the admin Add Job form (POST /create/job)
 */

export const JOBS_PAGE_SIZE = 6;
export const FEATURED_JOBS_COUNT = 3;

/** Turns a failed request into a readable message; cancelled requests stay "aborted". */
const toRejection = (error, rejectWithValue, fallback) => {
  if (isRequestCancelled(error)) throw error;
  return rejectWithValue(getErrorMessage(error, fallback));
};

export const fetchJobs = createAsyncThunk('jobs/fetchJobs', async ({ page, search }, { signal, rejectWithValue }) => {
  try {
    return await jobService.getJobs({ page, limit: JOBS_PAGE_SIZE, search }, signal);
  } catch (error) {
    return toRejection(error, rejectWithValue, 'Could not load the jobs.');
  }
});

export const fetchFeaturedJobs = createAsyncThunk('jobs/fetchFeaturedJobs', async (_, { signal, rejectWithValue }) => {
  try {
    return await jobService.getJobs({ page: 1, limit: FEATURED_JOBS_COUNT }, signal);
  } catch (error) {
    return toRejection(error, rejectWithValue, 'Could not load the latest jobs.');
  }
});

export const createJob = createAsyncThunk('jobs/createJob', async (job, { rejectWithValue }) => {
  try {
    return await jobService.createJob(job);
  } catch (error) {
    return rejectWithValue(getErrorMessage(error, 'Could not post the job. Please try again.'));
  }
});

const initialState = {
  list: {
    items: [],
    status: 'idle', // 'idle' | 'loading' | 'succeeded' | 'failed'
    error: null,
    page: 1,
    total: 0,
    totalPages: 0,
    requestId: null, // id of the latest request - older responses are ignored
  },
  search: '', // what the user is typing
  appliedSearch: '', // the (debounced) search sent to the API
  featured: { items: [], total: 0, status: 'idle', error: null, requestId: null },
  selectedJob: null, // job shown in the details dialog
  create: { status: 'idle', error: null, lastCreated: null },
};

const jobsSlice = createSlice({
  name: 'jobs',
  initialState,
  reducers: {
    searchChanged(state, action) {
      state.search = action.payload;
    },
    searchApplied(state) {
      state.appliedSearch = state.search.trim();
      state.list.page = 1;
    },
    searchCleared(state) {
      state.search = '';
      state.appliedSearch = '';
      state.list.page = 1;
    },
    pageChanged(state, action) {
      state.list.page = action.payload;
    },
    jobSelected(state, action) {
      state.selectedJob = action.payload;
    },
    jobDetailsClosed(state) {
      state.selectedJob = null;
    },
    createErrorCleared(state) {
      state.create.error = null;
      if (state.create.status === 'failed') state.create.status = 'idle';
    },
    createSuccessDismissed(state) {
      state.create.lastCreated = null;
      if (state.create.status === 'succeeded') state.create.status = 'idle';
    },
  },
  extraReducers: (builder) => {
    builder
      // Jobs page
      .addCase(fetchJobs.pending, (state, action) => {
        state.list.status = 'loading';
        state.list.error = null;
        state.list.requestId = action.meta.requestId;
      })
      .addCase(fetchJobs.fulfilled, (state, action) => {
        if (state.list.requestId !== action.meta.requestId) return;
        const { jobs, pagination } = action.payload;
        state.list.items = jobs;
        state.list.total = pagination.total;
        state.list.totalPages = pagination.totalPages;
        state.list.status = 'succeeded';
      })
      .addCase(fetchJobs.rejected, (state, action) => {
        if (action.meta.aborted || state.list.requestId !== action.meta.requestId) return;
        state.list.status = 'failed';
        state.list.error = action.payload ?? 'Could not load the jobs.';
      })

      // Home page
      .addCase(fetchFeaturedJobs.pending, (state, action) => {
        state.featured.status = 'loading';
        state.featured.error = null;
        state.featured.requestId = action.meta.requestId;
      })
      .addCase(fetchFeaturedJobs.fulfilled, (state, action) => {
        if (state.featured.requestId !== action.meta.requestId) return;
        state.featured.items = action.payload.jobs;
        state.featured.total = action.payload.pagination.total;
        state.featured.status = 'succeeded';
      })
      .addCase(fetchFeaturedJobs.rejected, (state, action) => {
        if (action.meta.aborted || state.featured.requestId !== action.meta.requestId) return;
        state.featured.status = 'failed';
        state.featured.error = action.payload ?? 'Could not load the latest jobs.';
      })

      // Add Job page
      .addCase(createJob.pending, (state) => {
        state.create.status = 'loading';
        state.create.error = null;
      })
      .addCase(createJob.fulfilled, (state, action) => {
        state.create.status = 'succeeded';
        state.create.lastCreated = action.payload;
      })
      .addCase(createJob.rejected, (state, action) => {
        state.create.status = 'failed';
        state.create.error = action.payload ?? 'Could not post the job. Please try again.';
      })

      // Logout / expired session: forget the previous user's data
      .addMatcher(sessionEnded, () => initialState);
  },
});

export const {
  searchChanged,
  searchApplied,
  searchCleared,
  pageChanged,
  jobSelected,
  jobDetailsClosed,
  createErrorCleared,
  createSuccessDismissed,
} = jobsSlice.actions;

// Selectors
export const selectJobList = (state) => state.jobs.list;
export const selectJobSearch = (state) => state.jobs.search;
export const selectAppliedJobSearch = (state) => state.jobs.appliedSearch;
export const selectFeaturedJobs = (state) => state.jobs.featured;
export const selectSelectedJob = (state) => state.jobs.selectedJob;
export const selectCreateJob = (state) => state.jobs.create;

export default jobsSlice.reducer;
