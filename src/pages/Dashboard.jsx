import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Box, Typography, Grid, Paper, Table, TableHead, TableRow,
  TableCell, TableBody, Chip,
} from '@mui/material';
import EmojiEventsIcon from '@mui/icons-material/EmojiEvents';
import HomeWorkIcon from '@mui/icons-material/HomeWork';
import GroupIcon from '@mui/icons-material/Group';
import { getClubs, getPlayers, getTournaments } from '../services/api';
import Spinner from '../components/Spinner';

function StatCard({ value, label, color, to, icon }) {
  return (
    <Grid item xs={12} sm={4}>
      <Paper component={Link} to={to} elevation={0}
        sx={{ display: 'block', textDecoration: 'none', borderRadius: 2, p: 3, textAlign: 'center', transition: 'border-color .2s', '&:hover': { borderColor: 'primary.main' } }}>
        <Box sx={{ color, mb: 1 }}>{icon}</Box>
        <Typography variant="h3" fontWeight={700} sx={{ color }}>{value ?? '—'}</Typography>
        <Typography variant="body2" color="text.secondary" mt={0.5}>{label}</Typography>
      </Paper>
    </Grid>
  );
}

export default function Dashboard() {
  const [clubs, setClubs] = useState(null);
  const [playerCount, setPlayerCount] = useState(null);
  const [tournamentCount, setTournamentCount] = useState(null);
  const [latestTournaments, setLatestTournaments] = useState(null);

  useEffect(() => {
    getClubs().then(r => setClubs(r.data)).catch(() => setClubs([]));
    // Page response - just need totalElements for counts, content for latest
    getPlayers({ page: 0, size: 1 }).then(r => setPlayerCount(r.data.totalElements)).catch(() => setPlayerCount(0));
    getTournaments({ page: 0, size: 5 }).then(r => {
      setTournamentCount(r.data.totalElements);
      setLatestTournaments(r.data.content);
    }).catch(() => { setTournamentCount(0); setLatestTournaments([]); });
  }, []);

  const latest = latestTournaments ?? [];

  return (
    <Box>
      <Typography variant="h5" fontWeight={700} mb={3}>Dashboard</Typography>
      <Grid container spacing={2} mb={3}>
        <StatCard value={clubs?.length} label="Clubs" color="primary.main" to="/clubs" icon={<HomeWorkIcon fontSize="large" />} />
        <StatCard value={playerCount} label="Players" color="success.main" to="/players" icon={<GroupIcon fontSize="large" />} />
        <StatCard value={tournamentCount} label="Tournaments" color="warning.main" to="/tournaments" icon={<EmojiEventsIcon fontSize="large" />} />
      </Grid>
      <Paper elevation={0} sx={{ borderRadius: 2 }}>
        <Box sx={{ p: 2.5, borderBottom: 1, borderColor: 'divider' }}>
          <Typography fontWeight={600} display="flex" alignItems="center" gap={1}>
            <EmojiEventsIcon fontSize="small" color="warning" /> Latest Tournaments
          </Typography>
        </Box>
        {!latestTournaments ? <Spinner /> : latest.length === 0 ? (
          <Typography color="text.secondary" p={3}>No tournaments yet. Run a sync first.</Typography>
        ) : (
          <Table size="small">
            <TableHead>
              <TableRow>{['Name', 'Date', 'Club', 'Type'].map(h => <TableCell key={h}>{h}</TableCell>)}</TableRow>
            </TableHead>
            <TableBody>
              {latest.map(t => (
                <TableRow key={t.id} hover>
                  <TableCell><Typography component={Link} to={`/tournaments/${t.id}`} color="primary" sx={{ textDecoration: 'none', fontWeight: 500 }}>{t.name}</Typography></TableCell>
                  <TableCell>{t.date ?? '—'}</TableCell>
                  <TableCell>{t.club?.name ?? '—'}</TableCell>
                  <TableCell><Chip label={t.single ? 'Singles' : 'Doubles'} size="small" color={t.single ? 'primary' : 'secondary'} /></TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </Paper>
    </Box>
  );
}
