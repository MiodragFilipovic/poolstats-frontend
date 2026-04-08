import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Box, Typography, Grid, Paper, TextField, InputAdornment, Avatar,
} from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import HomeWorkIcon from '@mui/icons-material/HomeWork';
import PeopleIcon from '@mui/icons-material/People';
import EmojiEventsIcon from '@mui/icons-material/EmojiEvents';
import { getClubs } from '../services/api';
import Spinner from '../components/Spinner';

export default function Clubs() {
  const [clubs, setClubs] = useState(null);
  const [search, setSearch] = useState('');

  useEffect(() => {
    getClubs().then(r => setClubs(r.data)).catch(() => setClubs([]));
  }, []);

  const filtered = clubs?.filter(c => c.name?.toLowerCase().includes(search.toLowerCase())) ?? [];

  return (
    <Box>
      <Typography variant="h5" fontWeight={700} mb={3}>Clubs</Typography>
      <TextField
        placeholder="Search clubs..." size="small" value={search}
        onChange={e => setSearch(e.target.value)}
        InputProps={{ startAdornment: <InputAdornment position="start"><SearchIcon fontSize="small" /></InputAdornment> }}
        sx={{ mb: 3, width: 320 }}
      />
      {!clubs ? <Spinner /> : (
        <Grid container spacing={2}>
          {filtered.map(club => (
            <Grid item xs={12} sm={6} md={4} key={club.id}>
              <Paper
                component={Link} to={`/clubs/${club.id}`} elevation={0}
                sx={{ display: 'block', textDecoration: 'none', borderRadius: 2, p: 2.5, height: '100%', transition: 'border-color .2s', '&:hover': { borderColor: 'primary.main' } }}
              >
                <Box display="flex" alignItems="center" gap={1.5} mb={2}>
                  <Avatar src={club.imageURL} sx={{ width: 48, height: 48, bgcolor: 'primary.dark' }}
                    imgProps={{ onError: e => e.target.style.display = 'none' }}>
                    <HomeWorkIcon />
                  </Avatar>
                  <Box>
                    <Typography fontWeight={600} fontSize={15}>{club.name}</Typography>
                    <Typography variant="caption" color="text.secondary">{club.clubInfo ?? ''}</Typography>
                  </Box>
                </Box>
                <Box display="flex" gap={3}>
                  <Box display="flex" alignItems="center" gap={0.5}>
                    <PeopleIcon fontSize="small" color="primary" />
                    <Typography variant="caption" color="text.secondary">{club.plaуersCount ?? '?'} players</Typography>
                  </Box>
                  <Box display="flex" alignItems="center" gap={0.5}>
                    <EmojiEventsIcon fontSize="small" color="warning" />
                    <Typography variant="caption" color="text.secondary">{club.tournamentsCount ?? '?'} tournaments</Typography>
                  </Box>
                </Box>
              </Paper>
            </Grid>
          ))}
          {filtered.length === 0 && <Grid item xs={12}><Typography color="text.secondary">No clubs found.</Typography></Grid>}
        </Grid>
      )}
    </Box>
  );
}
