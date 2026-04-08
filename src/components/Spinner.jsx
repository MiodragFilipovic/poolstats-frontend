import { Box, CircularProgress, Typography } from '@mui/material';

export default function Spinner() {
  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', py: 8, gap: 2 }}>
      <CircularProgress size={36} />
      <Typography color="text.secondary" variant="body2">Loading...</Typography>
    </Box>
  );
}

