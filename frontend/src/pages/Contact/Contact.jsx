import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Avatar, Box, Button, Card, CardContent, Container, Grid, MenuItem, Stack, TextField, Typography } from '@mui/material';
import { alpha } from '@mui/material/styles';
import EmailOutlinedIcon from '@mui/icons-material/EmailOutlined';
import PhoneOutlinedIcon from '@mui/icons-material/PhoneOutlined';
import PlaceOutlinedIcon from '@mui/icons-material/PlaceOutlined';
import ScheduleOutlinedIcon from '@mui/icons-material/ScheduleOutlined';
import SendIcon from '@mui/icons-material/Send';
import usePageTitle from '../../hooks/usePageTitle';
import useForm from '../../hooks/useForm';
import PageHeader from '../../components/PageHeader';
import { selectCurrentUser } from '../../store/slices/authSlice';
import { snackbarShown } from '../../store/slices/uiSlice';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MESSAGE_MIN_LENGTH = 10;

const SUBJECTS = ['General question', 'Help with a job application', 'Employer / partnership inquiry', 'Technical support', 'Feedback'];

const CONTACT_DETAILS = [
  { label: 'Email', value: 'support@jobportal.example.com', icon: EmailOutlinedIcon },
  { label: 'Phone', value: '+1 (617) 555-0142', icon: PhoneOutlinedIcon },
  { label: 'Office', value: 'Boston, Massachusetts', icon: PlaceOutlinedIcon },
  { label: 'Hours', value: 'Mon – Fri, 9:00 AM – 6:00 PM ET', icon: ScheduleOutlinedIcon },
];

function validate({ name, email, subject, message }) {
  const errors = {};
  if (!name.trim()) errors.name = 'Please enter your name.';
  if (!email.trim()) errors.email = 'Please enter your email.';
  else if (!EMAIL_PATTERN.test(email.trim())) errors.email = 'Enter a valid email address.';
  if (!subject) errors.subject = 'Please choose a subject.';
  if (message.trim().length < MESSAGE_MIN_LENGTH) {
    errors.message = `Your message must be at least ${MESSAGE_MIN_LENGTH} characters long.`;
  }
  return errors;
}

/**
 * Contact page (employee) with contact details and a validated contact form.
 * The form is handled in the frontend (no API endpoint is required); its values and errors live in Redux.
 */
export default function Contact() {
  usePageTitle('Contact');
  const dispatch = useDispatch();
  const user = useSelector(selectCurrentUser);
  const { values, errors, handleChange, setErrors, reset } = useForm('contact');

  // Each visit starts with a fresh form, with name and email pre-filled from the logged-in session.
  const fullName = user?.fullName ?? '';
  const email = user?.email ?? '';
  useEffect(() => {
    reset({ name: fullName, email });
  }, [reset, fullName, email]);

  const handleSubmit = (event) => {
    event.preventDefault();
    const validationErrors = validate(values);
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length) return;

    const firstName = values.name.trim().split(' ')[0];
    dispatch(
      snackbarShown({ message: `Thanks, ${firstName}! Your message has been received. We’ll reply to ${values.email.trim()}.` })
    );
    reset({ name: values.name, email: values.email });
  };

  return (
    <>
      <PageHeader
        eyebrow="Contact"
        title="We’d love to hear from you"
        subtitle="Questions about a listing, feedback on the portal, or interested in hiring through JobPortal? Get in touch."
      />

      <Container maxWidth="lg" sx={{ mt: 8 }}>
        <Grid container spacing={4}>
          {/* Contact details */}
          <Grid size={{ xs: 12, md: 5 }}>
            <Typography variant="h5" component="h2" gutterBottom>
              Get in touch
            </Typography>
            <Typography color="text.secondary" sx={{ mb: 3 }}>
              Our team usually replies within two business days.
            </Typography>
            <Stack spacing={2}>
              {CONTACT_DETAILS.map(({ label, value, icon: Icon }) => (
                <Card key={label}>
                  <CardContent sx={{ display: 'flex', alignItems: 'center', gap: 2, '&:last-child': { pb: 2 } }}>
                    <Avatar sx={{ bgcolor: (theme) => alpha(theme.palette.primary.main, 0.1), color: 'primary.main' }}>
                      <Icon />
                    </Avatar>
                    <Box sx={{ minWidth: 0 }}>
                      <Typography variant="body2" color="text.secondary">
                        {label}
                      </Typography>
                      <Typography variant="subtitle1" sx={{ overflowWrap: 'anywhere' }}>
                        {value}
                      </Typography>
                    </Box>
                  </CardContent>
                </Card>
              ))}
            </Stack>
          </Grid>

          {/* Contact form */}
          <Grid size={{ xs: 12, md: 7 }}>
            <Card>
              <CardContent sx={{ p: { xs: 3, sm: 4 } }}>
                <Typography variant="h5" component="h2" sx={{ mb: 3 }}>
                  Send us a message
                </Typography>
                <Box component="form" noValidate onSubmit={handleSubmit}>
                  <Grid container spacing={2.5}>
                    <Grid size={{ xs: 12, sm: 6 }}>
                      <TextField
                        label="Full name"
                        name="name"
                        autoComplete="name"
                        fullWidth
                        required
                        value={values.name}
                        onChange={handleChange}
                        error={Boolean(errors.name)}
                        helperText={errors.name}
                      />
                    </Grid>
                    <Grid size={{ xs: 12, sm: 6 }}>
                      <TextField
                        label="Email"
                        name="email"
                        type="email"
                        autoComplete="email"
                        fullWidth
                        required
                        value={values.email}
                        onChange={handleChange}
                        error={Boolean(errors.email)}
                        helperText={errors.email}
                      />
                    </Grid>
                    <Grid size={12}>
                      <TextField
                        select
                        label="Subject"
                        name="subject"
                        fullWidth
                        required
                        value={values.subject}
                        onChange={handleChange}
                        error={Boolean(errors.subject)}
                        helperText={errors.subject}
                      >
                        {SUBJECTS.map((subject) => (
                          <MenuItem key={subject} value={subject}>
                            {subject}
                          </MenuItem>
                        ))}
                      </TextField>
                    </Grid>
                    <Grid size={12}>
                      <TextField
                        label="Message"
                        name="message"
                        fullWidth
                        required
                        multiline
                        minRows={5}
                        value={values.message}
                        onChange={handleChange}
                        error={Boolean(errors.message)}
                        helperText={errors.message ?? `${values.message.trim().length} characters (minimum ${MESSAGE_MIN_LENGTH})`}
                      />
                    </Grid>
                    <Grid size={12}>
                      <Button type="submit" variant="contained" size="large" endIcon={<SendIcon />}>
                        Send message
                      </Button>
                    </Grid>
                  </Grid>
                </Box>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      </Container>
    </>
  );
}
