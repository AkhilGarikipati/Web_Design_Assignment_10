import { createAsyncThunk, createSlice, isAnyOf } from '@reduxjs/toolkit';
import * as authService from '../../services/authService';
import { getErrorMessage } from '../../services/apiClient';

/**
 * Authentication state: who is logged in and with which account type (role).
 *
 * - checkSession() runs when the app starts (and after every page refresh): it asks the
 *   API whether the session cookie is still valid (GET /user/session) and restores the user.
 * - login() / logout() call the API and update the user.
 * - sessionExpired() is dispatched by the Axios interceptor when the API answers 401.
 *
 * user = { fullName, email, type } where type is "admin" or "employee".
 */

export const checkSession = createAsyncThunk(
  'auth/checkSession',
  async (_, { rejectWithValue }) => {
    try {
      return await authService.getCurrentSession();
    } catch (error) {
      return rejectWithValue(getErrorMessage(error));
    }
  },
  // Only once per page load (React StrictMode runs effects twice in development).
  { condition: (_, { getState }) => getState().auth.sessionStatus === 'idle' }
);

export const login = createAsyncThunk('auth/login', async ({ email, password }, { rejectWithValue }) => {
  try {
    return await authService.login(email, password);
  } catch (error) {
    return rejectWithValue(getErrorMessage(error, 'Login failed. Please try again.'));
  }
});

/** Always ends the session locally; `serverReached` tells whether the API confirmed it. */
export const logout = createAsyncThunk('auth/logout', async () => {
  try {
    await authService.logout();
    return { serverReached: true };
  } catch {
    return { serverReached: false };
  }
});

const initialState = {
  user: null,
  sessionStatus: 'idle', // 'idle' | 'checking' | 'done'  (done = we know whether a session exists)
  loginStatus: 'idle', // 'idle' | 'loading' | 'failed'
  loginError: null,
  logoutStatus: 'idle', // 'idle' | 'loading'
  notice: null, // message for the login page: { severity, message }
  loggedOutByUser: false, // true after "Log out" was clicked (vs. an expired session)
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    sessionExpired(state) {
      if (!state.user) return; // already logged out
      state.user = null;
      state.loggedOutByUser = false;
      state.notice = { severity: 'warning', message: 'Your session has expired. Please log in again.' };
    },
    noticeCleared(state) {
      state.notice = null;
    },
    loginErrorCleared(state) {
      state.loginError = null;
      if (state.loginStatus === 'failed') state.loginStatus = 'idle';
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(checkSession.pending, (state) => {
        state.sessionStatus = 'checking';
      })
      .addCase(checkSession.fulfilled, (state, action) => {
        state.user = action.payload;
        state.sessionStatus = 'done';
      })
      .addCase(checkSession.rejected, (state) => {
        state.user = null; // API unreachable - the login page shows the error when the user tries to log in
        state.sessionStatus = 'done';
      })

      .addCase(login.pending, (state) => {
        state.loginStatus = 'loading';
        state.loginError = null;
        state.notice = null;
      })
      .addCase(login.fulfilled, (state, action) => {
        state.user = action.payload;
        state.loginStatus = 'idle';
        state.loggedOutByUser = false;
      })
      .addCase(login.rejected, (state, action) => {
        state.loginStatus = 'failed';
        state.loginError = action.payload ?? 'Login failed. Please try again.';
      })

      .addCase(logout.pending, (state) => {
        state.logoutStatus = 'loading';
      })
      .addCase(logout.fulfilled, (state, action) => {
        state.user = null;
        state.logoutStatus = 'idle';
        state.loggedOutByUser = true;
        state.notice = action.payload.serverReached
          ? { severity: 'success', message: 'You have been logged out successfully.' }
          : {
              severity: 'warning',
              message: 'You were logged out on this device, but the server could not be reached to end the session.',
            };
      });
  },
});

export const { sessionExpired, noticeCleared, loginErrorCleared } = authSlice.actions;

/** Matches every action that ends the session, so other slices can clear the previous user's data. */
export const sessionEnded = isAnyOf(logout.fulfilled, sessionExpired);

// Selectors
export const selectAuth = (state) => state.auth;
export const selectCurrentUser = (state) => state.auth.user;
export const selectUserRole = (state) => state.auth.user?.type ?? null;

export default authSlice.reducer;
