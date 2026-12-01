import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Box, Container, Dialog, DialogContent, DialogTitle, Grid, IconButton, Typography } from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import ImageNotSupportedOutlinedIcon from '@mui/icons-material/ImageNotSupportedOutlined';
import usePageTitle from '../../hooks/usePageTitle';
import PageHeader from '../../components/PageHeader';
import CompanyCard from '../../components/CompanyCard';
import LoadingSpinner from '../../components/LoadingSpinner';
import { EmptyState, ErrorMessage } from '../../components/StatusMessage';
import {
  companyDialogClosed,
  companyImageFailed,
  companySelected,
  fetchCompanies,
  selectCompaniesState,
  selectSelectedCompany,
} from '../../store/slices/companiesSlice';

const GRID_ITEM_SIZE = { xs: 12, sm: 6, md: 4, lg: 3 };

/**
 * Company Showcase (employee page): a gallery of company images fetched from the backend
 * (GET /user/images). The images are the ones uploaded through the Assignment 8
 * POST /user/uploadImage endpoint and are served from the API's /images folder.
 */
export default function CompanyShowcase() {
  usePageTitle('Company Showcase');
  const dispatch = useDispatch();
  const { items: companies, status, error, failedImageIds } = useSelector(selectCompaniesState);
  const selectedCompany = useSelector(selectSelectedCompany);

  useEffect(() => {
    const request = dispatch(fetchCompanies());
    return () => request.abort(); // cancel the request if the user leaves the page before it finishes
  }, [dispatch]);

  const closeDialog = () => dispatch(companyDialogClosed());

  return (
    <>
      <PageHeader
        eyebrow="Companies"
        title="Company Showcase"
        subtitle="Meet the companies hiring on JobPortal. Select a company to see its image in full size."
      />

      <Container maxWidth="lg" sx={{ mt: 6 }}>
        {(status === 'idle' || status === 'loading') && <LoadingSpinner message="Loading companies…" />}

        {status === 'failed' && <ErrorMessage message={error} onRetry={() => dispatch(fetchCompanies())} />}

        {status === 'succeeded' && companies.length === 0 && (
          <EmptyState icon={ImageNotSupportedOutlinedIcon} title="No company images yet">
            Images uploaded with the API (POST /user/uploadImage) appear here. Run <code>npm run seed</code> in the backend
            folder to add sample companies.
          </EmptyState>
        )}

        {status === 'succeeded' && companies.length > 0 && (
          <>
            <Typography color="text.secondary" sx={{ mb: 2 }}>
              {companies.length} {companies.length === 1 ? 'company' : 'companies'}
            </Typography>
            <Grid container spacing={3}>
              {companies.map((company) => (
                <Grid key={company.id} size={GRID_ITEM_SIZE}>
                  <CompanyCard
                    company={company}
                    imageFailed={failedImageIds.includes(company.id)}
                    onSelect={({ id }) => dispatch(companySelected(id))}
                    onImageError={({ id }) => dispatch(companyImageFailed(id))}
                  />
                </Grid>
              ))}
            </Grid>
          </>
        )}
      </Container>

      {/* Enlarged image */}
      <Dialog open={Boolean(selectedCompany)} onClose={closeDialog} maxWidth="md" fullWidth>
        {selectedCompany && (
          <>
            <DialogTitle sx={{ pr: 7 }}>{selectedCompany.name}</DialogTitle>
            <IconButton aria-label="Close" onClick={closeDialog} sx={{ position: 'absolute', right: 12, top: 12 }}>
              <CloseIcon />
            </IconButton>
            <DialogContent dividers sx={{ p: 0, bgcolor: 'grey.100' }}>
              <Box
                component="img"
                src={selectedCompany.imageUrl}
                alt={`${selectedCompany.name} logo`}
                sx={{ display: 'block', width: '100%', maxHeight: '70vh', objectFit: 'contain' }}
              />
            </DialogContent>
          </>
        )}
      </Dialog>
    </>
  );
}
