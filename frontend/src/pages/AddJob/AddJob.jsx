import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  Alert,
  AlertTitle,
  Box,
  Button,
  Card,
  CardContent,
  CircularProgress,
  Container,
  Grid,
  InputAdornment,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import PostAddIcon from '@mui/icons-material/PostAdd';
import RestartAltIcon from '@mui/icons-material/RestartAlt';
import VisibilityOutlinedIcon from '@mui/icons-material/VisibilityOutlined';
import usePageTitle from '../../hooks/usePageTitle';
import useForm from '../../hooks/useForm';
import PageHeader from '../../components/PageHeader';
import JobCard from '../../components/JobCard';
import {
  createErrorCleared,
  createJob,
  createSuccessDismissed,
  selectCreateJob,
} from '../../store/slices/jobsSlice';
import { formatSalary, parseSalaryInput } from '../../utils/format';

// Same rules as the API (backend/src/models/Job.js -> JOB_LIMITS)
const LIMITS = {
  companyName: { min: 2, max: 100 },
  title: { min: 2, max: 100 },
  description: { min: 20, max: 2000 },
  salary: { min: 1000, max: 10000000 },
};
const SALARY_PATTERN = /^\$?\s*[\d,]+$/;

const lengthError = (value, label, { min, max }) => {
  const length = value.trim().length;
  if (!length) return `${label} is required.`;
  if (length < min || length > max) return `${label} must be between ${min} and ${max.toLocaleString('en-US')} characters.`;
  return undefined;
};

function validate({ companyName, title, description, salary }) {
  const errors = {
    companyName: lengthError(companyName, 'Company name', LIMITS.companyName),
    title: lengthError(title, 'Job title', LIMITS.title),
    description: lengthError(description, 'Description', LIMITS.description),
  };

  const salaryText = salary.trim();
  if (!salaryText) errors.salary = 'Salary is required.';
  else if (!SALARY_PATTERN.test(salaryText)) errors.salary = 'Enter the annual salary as a whole number, e.g. 85,000.';
  else {
    const amount = parseSalaryInput(salaryText);
    if (amount < LIMITS.salary.min || amount > LIMITS.salary.max) {
      errors.salary = `Salary must be between ${formatSalary(LIMITS.salary.min)} and ${formatSalary(LIMITS.salary.max)}.`;
    }
  }

  return Object.fromEntries(Object.entries(errors).filter(([, message]) => message));
}

/**
 * Admin-only page (/add-job): form with Company Name, Job Title, Description and Salary.
 * On submit it calls POST /create/job. Form values, errors and the request status live in Redux.
 */
export default function AddJob() {
  usePageTitle('Add Job');
  const dispatch = useDispatch();
  const { values, errors, handleChange, setErrors, reset } = useForm('addJob');
  const { status, error, lastCreated } = useSelector(selectCreateJob);
  const submitting = status === 'loading';

  // Leave no old success / error message behind for the next visit.
  useEffect(
    () => () => {
      dispatch(createSuccessDismissed());
      dispatch(createErrorCleared());
    },
    [dispatch]
  );

  const handleSubmit = (event) => {
    event.preventDefault();
    const validationErrors = validate(values);
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length) return;

    dispatch(
      createJob({
        companyName: values.companyName.trim(),
        title: values.title.trim(),
        description: values.description.trim(),
        salary: parseSalaryInput(values.salary),
      })
    );
  };

  const handleClear = () => {
    reset();
    dispatch(createErrorCleared());
  };

  const descriptionLength = values.description.trim().length;
  const previewSalary = SALARY_PATTERN.test(values.salary.trim()) ? parseSalaryInput(values.salary) : '';

  return (
    <>
      <PageHeader
        eyebrow="Admin portal"
        title="Add a job"
        subtitle="Post a new opening. As soon as it is saved, employees can see it on their Jobs page."
      />

      <Container maxWidth="lg" sx={{ mt: 6 }}>
        <Grid container spacing={4}>
          {/* Form */}
          <Grid size={{ xs: 12, md: 7 }}>
            <Card>
              <CardContent sx={{ p: { xs: 3, sm: 4 } }}>
                <Typography variant="h5" component="h2" sx={{ mb: 3 }}>
                  Job details
                </Typography>

                {status === 'succeeded' && lastCreated && (
                  <Alert severity="success" sx={{ mb: 3 }} onClose={() => dispatch(createSuccessDismissed())}>
                    <AlertTitle>Job posted</AlertTitle>
                    “{lastCreated.title}” at {lastCreated.companyName} ({formatSalary(lastCreated.salary)} per year) is now
                    visible to employees.
                  </Alert>
                )}
                {status === 'failed' && error && (
                  <Alert severity="error" sx={{ mb: 3 }} role="alert" onClose={() => dispatch(createErrorCleared())}>
                    {error}
                  </Alert>
                )}

                <Box component="form" noValidate onSubmit={handleSubmit}>
                  <Grid container spacing={2.5}>
                    <Grid size={{ xs: 12, sm: 6 }}>
                      <TextField
                        label="Company Name"
                        name="companyName"
                        fullWidth
                        required
                        autoComplete="organization"
                        value={values.companyName}
                        onChange={handleChange}
                        error={Boolean(errors.companyName)}
                        helperText={errors.companyName}
                        slotProps={{ htmlInput: { maxLength: LIMITS.companyName.max } }}
                      />
                    </Grid>
                    <Grid size={{ xs: 12, sm: 6 }}>
                      <TextField
                        label="Job Title"
                        name="title"
                        fullWidth
                        required
                        value={values.title}
                        onChange={handleChange}
                        error={Boolean(errors.title)}
                        helperText={errors.title}
                        slotProps={{ htmlInput: { maxLength: LIMITS.title.max } }}
                      />
                    </Grid>
                    <Grid size={12}>
                      <TextField
                        label="Description"
                        name="description"
                        fullWidth
                        required
                        multiline
                        minRows={6}
                        value={values.description}
                        onChange={handleChange}
                        error={Boolean(errors.description)}
                        helperText={
                          errors.description ??
                          `${descriptionLength.toLocaleString('en-US')} / ${LIMITS.description.max.toLocaleString('en-US')} characters (minimum ${LIMITS.description.min})`
                        }
                        slotProps={{ htmlInput: { maxLength: LIMITS.description.max } }}
                      />
                    </Grid>
                    <Grid size={{ xs: 12, sm: 6 }}>
                      <TextField
                        label="Salary"
                        name="salary"
                        fullWidth
                        required
                        value={values.salary}
                        onChange={handleChange}
                        error={Boolean(errors.salary)}
                        helperText={errors.salary ?? 'Annual salary in US dollars, e.g. 85,000'}
                        slotProps={{
                          htmlInput: { inputMode: 'numeric' },
                          input: {
                            startAdornment: <InputAdornment position="start">$</InputAdornment>,
                            endAdornment: <InputAdornment position="end">per year</InputAdornment>,
                          },
                        }}
                      />
                    </Grid>
                    <Grid size={12}>
                      <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5}>
                        <Button
                          type="submit"
                          variant="contained"
                          size="large"
                          disabled={submitting}
                          startIcon={submitting ? <CircularProgress size={18} color="inherit" /> : <PostAddIcon />}
                        >
                          {submitting ? 'Posting job…' : 'Post job'}
                        </Button>
                        <Button size="large" startIcon={<RestartAltIcon />} onClick={handleClear} disabled={submitting}>
                          Clear form
                        </Button>
                      </Stack>
                    </Grid>
                  </Grid>
                </Box>
              </CardContent>
            </Card>
          </Grid>

          {/* Live preview */}
          <Grid size={{ xs: 12, md: 5 }}>
            <Box sx={{ position: { md: 'sticky' }, top: { md: 88 } }}>
              <Stack direction="row" spacing={1} sx={{ alignItems: 'center', mb: 1.5, color: 'text.secondary' }}>
                <VisibilityOutlinedIcon fontSize="small" />
                <Typography variant="subtitle2" component="h2">
                  Preview: how employees will see it
                </Typography>
              </Stack>
              <JobCard
                job={{
                  companyName: values.companyName.trim(),
                  title: values.title.trim(),
                  description: values.description.trim(),
                  salary: previewSalary,
                  createdAt: new Date().toISOString(),
                }}
              />
            </Box>
          </Grid>
        </Grid>
      </Container>
    </>
  );
}
