import { createAsyncThunk, createSelector, createSlice } from '@reduxjs/toolkit';
import * as userService from '../../services/userService';
import { getErrorMessage, isRequestCancelled } from '../../services/apiClient';
import { sessionEnded } from './authSlice';

/** All users (GET /users) for the admin's Employees page, plus the table's search / filter / paging. */

export const fetchUsers = createAsyncThunk('users/fetchUsers', async (_, { signal, rejectWithValue }) => {
  try {
    return await userService.getUsers(signal);
  } catch (error) {
    if (isRequestCancelled(error)) throw error;
    return rejectWithValue(getErrorMessage(error, 'Could not load the users.'));
  }
});

export const USER_TYPE_FILTERS = ['all', 'admin', 'employee'];

const initialState = {
  items: [],
  status: 'idle', // 'idle' | 'loading' | 'succeeded' | 'failed'
  error: null,
  requestId: null,
  search: '',
  typeFilter: 'all', // 'all' | 'admin' | 'employee'
  page: 0, // MUI TablePagination pages start at 0
  rowsPerPage: 10,
};

const usersSlice = createSlice({
  name: 'users',
  initialState,
  reducers: {
    userSearchChanged(state, action) {
      state.search = action.payload;
      state.page = 0;
    },
    typeFilterChanged(state, action) {
      state.typeFilter = action.payload;
      state.page = 0;
    },
    usersPageChanged(state, action) {
      state.page = action.payload;
    },
    rowsPerPageChanged(state, action) {
      state.rowsPerPage = action.payload;
      state.page = 0;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchUsers.pending, (state, action) => {
        state.status = 'loading';
        state.error = null;
        state.requestId = action.meta.requestId;
      })
      .addCase(fetchUsers.fulfilled, (state, action) => {
        if (state.requestId !== action.meta.requestId) return;
        state.items = action.payload;
        state.status = 'succeeded';
      })
      .addCase(fetchUsers.rejected, (state, action) => {
        if (action.meta.aborted || state.requestId !== action.meta.requestId) return;
        state.status = 'failed';
        state.error = action.payload ?? 'Could not load the users.';
      })
      .addMatcher(sessionEnded, () => initialState);
  },
});

export const { userSearchChanged, typeFilterChanged, usersPageChanged, rowsPerPageChanged } = usersSlice.actions;

// Selectors
export const selectUsersState = (state) => state.users;
const selectUserItems = (state) => state.users.items;
const selectUserSearch = (state) => state.users.search;
const selectTypeFilter = (state) => state.users.typeFilter;

/** Number of users per type: { all, admin, employee } */
export const selectUserCounts = createSelector([selectUserItems], (users) => ({
  all: users.length,
  admin: users.filter((u) => u.type === 'admin').length,
  employee: users.filter((u) => u.type === 'employee').length,
}));

/** Users matching the search text (name or email) and the selected type. */
export const selectFilteredUsers = createSelector(
  [selectUserItems, selectUserSearch, selectTypeFilter],
  (users, search, typeFilter) => {
    const query = search.trim().toLowerCase();
    return users.filter(
      (u) =>
        (typeFilter === 'all' || u.type === typeFilter) &&
        (!query || u.fullName.toLowerCase().includes(query) || u.email.toLowerCase().includes(query))
    );
  }
);

export default usersSlice.reducer;
