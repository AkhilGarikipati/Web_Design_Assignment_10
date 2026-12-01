import { Avatar, Box, Card, CardActionArea, CardContent, CardMedia, Stack, Typography } from '@mui/material';
import ZoomInIcon from '@mui/icons-material/ZoomIn';
import getInitials from '../../utils/getInitials';

/**
 * Gallery tile: a company image served by the backend and the company name. Click to enlarge.
 * Whether the image failed to load is kept in Redux (companies.failedImageIds) and passed in as `imageFailed`.
 */
export default function CompanyCard({ company, imageFailed, onSelect, onImageError }) {
  const { name, imageUrl } = company;

  return (
    <Card
      sx={{
        height: '100%',
        transition: 'box-shadow 0.2s ease, transform 0.2s ease',
        '&:hover': { boxShadow: 6, transform: 'translateY(-2px)' },
      }}
    >
      <CardActionArea onClick={() => onSelect(company)} sx={{ height: '100%' }} aria-label={`View ${name} image`}>
        {imageFailed ? (
          <Box sx={{ aspectRatio: '3 / 2', display: 'grid', placeItems: 'center', bgcolor: 'grey.100' }}>
            <Avatar sx={{ width: 64, height: 64, bgcolor: 'primary.main', fontSize: 24 }}>{getInitials(name)}</Avatar>
          </Box>
        ) : (
          <CardMedia
            component="img"
            image={imageUrl}
            alt={`${name} logo`}
            loading="lazy"
            onError={() => onImageError(company)}
            sx={{ aspectRatio: '3 / 2', objectFit: 'cover', bgcolor: 'grey.100' }}
          />
        )}
        <CardContent>
          <Stack direction="row" spacing={1} sx={{ alignItems: 'center', justifyContent: 'space-between' }}>
            <Typography variant="subtitle1" component="h3" noWrap sx={{ fontWeight: 700 }}>
              {name}
            </Typography>
            <ZoomInIcon color="action" fontSize="small" />
          </Stack>
        </CardContent>
      </CardActionArea>
    </Card>
  );
}
