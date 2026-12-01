import { createSlice } from '@reduxjs/toolkit';
import { login, sessionEnded } from './authSlice';
import { createJob } from './jobsSlice';

/** UI state shared across the app: the mobile navigation drawer, password visibility and the toast message. */

const initialState = {
  navDrawerOpen: false,
  passwordVisible: false,
  snackbar: { open: false, message: '', severity: 'success' },
};

const uiSlice = createSlice({
  name: 'ui',
  initialState,
  reducers: {
    navDrawerOpened(state) {
      state.navDrawerOpen = true;
    },
    navDrawerClosed(state) {
      state.navDrawerOpen = false;
    },
    passwordVisibilityToggled(state) {
      state.passwordVisible = !state.passwordVisible;
    },
    snackbarShown(state, action) {
      const { message, severity = 'success' } = action.payload;
      state.snackbar = { open: true, message, severity };
    },
    snackbarClosed(state) {
      state.snackbar.open = false;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(login.fulfilled, (state) => {
        state.passwordVisible = false;
      })
      .addCase(createJob.fulfilled, (state, action) => {
        state.snackbar = { open: true, message: `Job posted: ${action.payload.title}`, severity: 'success' };
      })
      .addMatcher(sessionEnded, () => initialState);
  },
});

export const { navDrawerOpened, navDrawerClosed, passwordVisibilityToggled, snackbarShown, snackbarClosed } =
  uiSlice.actions;

export const selectUi = (state) => state.ui;

export default uiSlice.reducer;
