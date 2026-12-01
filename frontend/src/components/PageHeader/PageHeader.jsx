import { Box, Container, Typography } from '@mui/material';
import { brandGradient } from '../../theme/theme';

/** Coloured banner at the top of a page with an optional eyebrow, subtitle and extra content. */
export default function PageHeader({ eyebrow, title, subtitle, children }) {
  return (
    <Box sx={{ background: brandGradient, color: 'common.white', py: { xs: 6, md: 8 } }}>
      <Container maxWidth="lg">
        {eyebrow && (
          <Typography variant="overline" component="p" sx={{ opacity: 0.85, letterSpacing: 2, fontWeight: 600 }}>
            {eyebrow}
          </Typography>
        )}
        <Typography variant="h3" component="h1" sx={{ fontSize: { xs: '2rem', md: '2.75rem' } }}>
          {title}
        </Typography>
        {subtitle && (
          <Typography variant="h6" component="p" sx={{ mt: 1.5, opacity: 0.9, fontWeight: 400, maxWidth: 720 }}>
            {subtitle}
          </Typography>
        )}
        {children && <Box sx={{ mt: 3 }}>{children}</Box>}
      </Container>
    </Box>
  );
}
