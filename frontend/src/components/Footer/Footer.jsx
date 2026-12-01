import { Link as RouterLink } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { Box, Container, Link, Stack, Typography } from '@mui/material';
import { selectUserRole } from '../../store/slices/authSlice';
import { getNavLinks } from '../../constants/navigation';

/** Site footer with quick links to the pages of the user's portal. */
export default function Footer() {
  const links = getNavLinks(useSelector(selectUserRole));

  return (
    <Box component="footer" sx={{ borderTop: 1, borderColor: 'divider', bgcolor: 'background.paper', py: 4, mt: 8 }}>
      <Container maxWidth="lg">
        <Stack
          direction={{ xs: 'column', md: 'row' }}
          spacing={2}
          sx={{ justifyContent: 'space-between', alignItems: { xs: 'flex-start', md: 'center' } }}
        >
          <Box>
            <Typography variant="subtitle1" sx={{ fontWeight: 800 }}>
              JobPortal
            </Typography>
            <Typography variant="body2" color="text.secondary">
              © {new Date().getFullYear()} JobPortal. Built with React, Redux Toolkit, Material UI and Axios.
            </Typography>
          </Box>
          <Stack component="nav" aria-label="Footer navigation" direction="row" spacing={2.5} useFlexGap sx={{ flexWrap: 'wrap' }}>
            {links.map(({ label, path }) => (
              <Link key={path} component={RouterLink} to={path} color="text.secondary" underline="hover" variant="body2">
                {label}
              </Link>
            ))}
          </Stack>
        </Stack>
      </Container>
    </Box>
  );
}
