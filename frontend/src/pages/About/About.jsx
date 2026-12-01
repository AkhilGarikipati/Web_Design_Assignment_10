import { Link as RouterLink } from 'react-router-dom';
import { Avatar, Box, Button, Card, CardContent, Chip, Container, Grid, Stack, Typography } from '@mui/material';
import { alpha } from '@mui/material/styles';
import FactCheckOutlinedIcon from '@mui/icons-material/FactCheckOutlined';
import PaidOutlinedIcon from '@mui/icons-material/PaidOutlined';
import VerifiedOutlinedIcon from '@mui/icons-material/VerifiedOutlined';
import ShieldOutlinedIcon from '@mui/icons-material/ShieldOutlined';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import usePageTitle from '../../hooks/usePageTitle';
import PageHeader from '../../components/PageHeader';
import { EMPLOYEE_LINKS, PATHS } from '../../constants/navigation';

const VALUES = [
  {
    title: 'Curated opportunities',
    text: 'Every listing is posted by a JobPortal admin, so you only see real, current openings.',
    icon: FactCheckOutlinedIcon,
  },
  {
    title: 'Transparent salaries',
    text: 'Each role shows its salary range up front, so there are no surprises.',
    icon: PaidOutlinedIcon,
  },
  {
    title: 'Trusted companies',
    text: 'Get to know employers through the Company Showcase before you apply.',
    icon: VerifiedOutlinedIcon,
  },
  {
    title: 'Private and secure',
    text: 'Passwords are hashed with bcrypt, sessions use an httpOnly cookie, and every page checks your account type.',
    icon: ShieldOutlinedIcon,
  },
];

const PAGE_DESCRIPTIONS = {
  [PATHS.home]: 'Your personalised starting point with the newest roles.',
  [PATHS.about]: 'Who we are and what we stand for (you are here).',
  [PATHS.jobs]: 'Every open position with the company, description and salary.',
  [PATHS.companies]: 'A gallery of the companies hiring on JobPortal.',
  [PATHS.contact]: 'Questions or feedback? Send us a message.',
};

const TECH_STACK = [
  'React',
  'Redux Toolkit',
  'React Router',
  'Material UI',
  'Axios',
  'Node.js',
  'Express',
  'MongoDB',
  'express-session',
];

/** About page: mission, values and an overview of the portal. */
export default function About() {
  usePageTitle('About');

  return (
    <>
      <PageHeader
        eyebrow="About us"
        title="Connecting talent with opportunity"
        subtitle="JobPortal helps job seekers discover meaningful roles and learn about the companies behind them, all in one place."
      />

      <Container maxWidth="lg" sx={{ mt: 8 }}>
        {/* Mission */}
        <Grid container spacing={6} sx={{ alignItems: 'center' }}>
          <Grid size={{ xs: 12, md: 6 }}>
            <Typography variant="overline" color="primary" sx={{ fontWeight: 700, letterSpacing: 2 }}>
              Our mission
            </Typography>
            <Typography variant="h4" component="h2" sx={{ mt: 1, mb: 2 }}>
              Make the job search simple, honest and human.
            </Typography>
            <Typography color="text.secondary" sx={{ mb: 2 }}>
              Searching for a job can feel overwhelming. We bring the essentials together: what the role is, which skills it
              requires, what it pays, and who is hiring. That way you can spend less time searching and more time preparing
              for the opportunity that fits you.
            </Typography>
            <Typography color="text.secondary">
              Whether you are a developer, designer, marketer, analyst or manager, JobPortal is built to help you take the next
              step with confidence.
            </Typography>
          </Grid>
          <Grid size={{ xs: 12, md: 6 }}>
            <Grid container spacing={2}>
              {VALUES.map(({ title, text, icon: Icon }) => (
                <Grid key={title} size={{ xs: 12, sm: 6 }}>
                  <Card sx={{ height: '100%' }}>
                    <CardContent>
                      <Avatar
                        variant="rounded"
                        sx={{ bgcolor: (theme) => alpha(theme.palette.secondary.main, 0.12), color: 'secondary.main', mb: 1.5 }}
                      >
                        <Icon />
                      </Avatar>
                      <Typography variant="subtitle1" component="h3" gutterBottom>
                        {title}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        {text}
                      </Typography>
                    </CardContent>
                  </Card>
                </Grid>
              ))}
            </Grid>
          </Grid>
        </Grid>

        {/* Site overview */}
        <Box component="section" sx={{ mt: 10 }}>
          <Typography variant="h4" component="h2" gutterBottom>
            What you can do here
          </Typography>
          <Grid container spacing={2}>
            {EMPLOYEE_LINKS.map(({ label, path, icon: Icon }) => (
              <Grid key={path} size={{ xs: 12, sm: 6, md: 4 }}>
                <Card sx={{ height: '100%' }}>
                  <CardContent>
                    <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center', mb: 1 }}>
                      <Icon color="primary" />
                      <Typography variant="subtitle1" component="h3">
                        {label}
                      </Typography>
                    </Stack>
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 1.5 }}>
                      {PAGE_DESCRIPTIONS[path]}
                    </Typography>
                    {path !== PATHS.about && (
                      <Button component={RouterLink} to={path} size="small" endIcon={<ArrowForwardIcon />}>
                        Open {label}
                      </Button>
                    )}
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>
        </Box>

        {/* Technology */}
        <Box component="section" sx={{ mt: 10 }}>
          <Typography variant="h4" component="h2" gutterBottom>
            Built with
          </Typography>
          <Typography color="text.secondary" sx={{ mb: 2 }}>
            A React single-page app with a Redux store, connected to a Node.js REST API.
          </Typography>
          <Stack direction="row" spacing={1} useFlexGap sx={{ flexWrap: 'wrap' }}>
            {TECH_STACK.map((tech) => (
              <Chip key={tech} label={tech} color="primary" variant="outlined" />
            ))}
          </Stack>
        </Box>
      </Container>
    </>
  );
}
