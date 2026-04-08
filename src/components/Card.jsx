import { Paper } from '@mui/material';

export default function Card({ children, sx }) {
  return (
    <Paper elevation={0} sx={{ p: 2.5, borderRadius: 2, ...sx }}>
      {children}
    </Paper>
  );
}

