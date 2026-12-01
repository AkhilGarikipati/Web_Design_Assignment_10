import { createSlice } from '@reduxjs/toolkit';
import { login, sessionEnded } from './authSlice';
import { createJob } from './jobsSlice';

/**
 * Values and validation errors of every form in the app, kept in Redux
 * (read and updated with the useForm() hook in hooks/useForm.js).
 *
 *  login   - Login page
 *  addJob  - admin Add Job page (Company Name, Job Title, Description, Salary)
 *  contact - employee Contact page
 */

export const INITIAL_FORM_VALUES = {
  login: { email: '', password: '' },
  addJob: { companyName: '', title: '', description: '', salary: '' },
  contact: { name: '', email: '', subject: '', message: '' },
};

const emptyForm = (form, values = {}) => ({ values: { ...INITIAL_FORM_VALUES[form], ...values }, errors: {} });

const initialState = Object.fromEntries(Object.keys(INITIAL_FORM_VALUES).map((form) => [form, emptyForm(form)]));

const formsSlice = createSlice({
  name: 'forms',
  initialState,
  reducers: {
    /** A field was edited: store the value and clear that field's error. */
    fieldChanged(state, action) {
      const { form, name, value } = action.payload;
      state[form].values[name] = value;
      delete state[form].errors[name];
    },
    /** Validation result: { fieldName: 'message' } (an empty object means valid). */
    formErrorsSet(state, action) {
      const { form, errors } = action.payload;
      state[form].errors = errors;
    },
    /** Back to the initial values, optionally pre-filled (e.g. the contact form with the user's name). */
    formReset(state, action) {
      const { form, values } = action.payload;
      state[form] = emptyForm(form, values);
    },
  },
  extraReducers: (builder) => {
    builder
      // The password never stays in the store: cleared after every login attempt.
      .addCase(login.fulfilled, (state) => {
        state.login = emptyForm('login');
      })
      .addCase(login.rejected, (state) => {
        state.login.values.password = '';
      })
      .addCase(createJob.fulfilled, (state) => {
        state.addJob = emptyForm('addJob');
      })
      .addMatcher(sessionEnded, () => initialState);
  },
});

export const { fieldChanged, formErrorsSet, formReset } = formsSlice.actions;

export const selectForm = (form) => (state) => state.forms[form];

export default formsSlice.reducer;
