import { configureStore } from '@reduxjs/toolkit';
import authReducer, { sessionExpired } from './slices/authSlice';
import jobsReducer from './slices/jobsSlice';
import usersReducer from './slices/usersSlice';
import companiesReducer from './slices/companiesSlice';
import formsReducer from './slices/formsSlice';
import uiReducer from './slices/uiSlice';
import { onSessionExpired } from '../services/apiClient';

/**
 * The Redux store - the single place where the app's state lives.
 *
 *   auth       logged-in user + type (admin / employee), session check, login / logout
 *   jobs       employee Jobs page (pagination, search), Home featured jobs, admin Add Job request
 *   users      admin Employees page (all users, search, type filter, table paging)
 *   companies  employee Company Showcase gallery
 *   forms      values + validation errors of the Login, Add Job and Contact forms
 *   ui         navigation drawer, password visibility, toast messages
 *
 * Components read state with useSelector() and change it by dispatching actions / thunks.
 */
const store = configureStore({
  reducer: {
    auth: authReducer,
    jobs: jobsReducer,
    users: usersReducer,
    companies: companiesReducer,
    forms: formsReducer,
    ui: uiReducer,
  },
});

// Any API request answered with 401 (session expired, logged out in another tab, ...) logs the user out.
onSessionExpired(() => store.dispatch(sessionExpired()));

export default store;
