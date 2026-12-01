import { useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fieldChanged, formErrorsSet, formReset, selectForm } from '../store/slices/formsSlice';

/**
 * Connects a form to its state in the Redux store (store/slices/formsSlice.js).
 *
 *   const { values, errors, handleChange, setErrors, reset } = useForm('addJob');
 *   <TextField name="title" value={values.title} onChange={handleChange} error={Boolean(errors.title)} />
 */
export default function useForm(form) {
  const dispatch = useDispatch();
  const { values, errors } = useSelector(selectForm(form));

  const handleChange = useCallback(
    (event) => dispatch(fieldChanged({ form, name: event.target.name, value: event.target.value })),
    [dispatch, form]
  );
  const setErrors = useCallback((nextErrors) => dispatch(formErrorsSet({ form, errors: nextErrors })), [dispatch, form]);
  const reset = useCallback((initialValues) => dispatch(formReset({ form, values: initialValues })), [dispatch, form]);

  return { values, errors, handleChange, setErrors, reset };
}
