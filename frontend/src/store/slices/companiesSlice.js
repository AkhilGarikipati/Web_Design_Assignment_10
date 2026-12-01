import { createAsyncThunk, createSelector, createSlice } from '@reduxjs/toolkit';
import { getCompanies } from '../../services/companyService';
import { getErrorMessage, isRequestCancelled } from '../../services/apiClient';
import { sessionEnded } from './authSlice';

/** Company Showcase gallery (GET /user/images): the companies, the enlarged one, and images that failed to load. */

export const fetchCompanies = createAsyncThunk('companies/fetchCompanies', async (_, { signal, rejectWithValue }) => {
  try {
    return await getCompanies(signal);
  } catch (error) {
    if (isRequestCancelled(error)) throw error;
    return rejectWithValue(getErrorMessage(error, 'Could not load the companies.'));
  }
});

const initialState = {
  items: [], // [{ id, name, imageUrl }]
  status: 'idle', // 'idle' | 'loading' | 'succeeded' | 'failed'
  error: null,
  requestId: null,
  selectedId: null, // company shown enlarged in the dialog
  failedImageIds: [], // images that could not be loaded (shown as initials instead)
};

const companiesSlice = createSlice({
  name: 'companies',
  initialState,
  reducers: {
    companySelected(state, action) {
      state.selectedId = action.payload;
    },
    companyDialogClosed(state) {
      state.selectedId = null;
    },
    companyImageFailed(state, action) {
      if (!state.failedImageIds.includes(action.payload)) state.failedImageIds.push(action.payload);
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchCompanies.pending, (state, action) => {
        state.status = 'loading';
        state.error = null;
        state.requestId = action.meta.requestId;
        state.failedImageIds = [];
      })
      .addCase(fetchCompanies.fulfilled, (state, action) => {
        if (state.requestId !== action.meta.requestId) return;
        state.items = action.payload;
        state.status = 'succeeded';
      })
      .addCase(fetchCompanies.rejected, (state, action) => {
        if (action.meta.aborted || state.requestId !== action.meta.requestId) return;
        state.status = 'failed';
        state.error = action.payload ?? 'Could not load the companies.';
      })
      .addMatcher(sessionEnded, () => initialState);
  },
});

export const { companySelected, companyDialogClosed, companyImageFailed } = companiesSlice.actions;

// Selectors
export const selectCompaniesState = (state) => state.companies;
export const selectSelectedCompany = createSelector(
  [(state) => state.companies.items, (state) => state.companies.selectedId],
  (items, selectedId) => items.find((company) => company.id === selectedId) ?? null
);

export default companiesSlice.reducer;
