import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  Box, Typography, Paper, Table, TableHead, TableRow, TableCell,
  TableBody, Tabs, Tab, Avatar, Chip,
} from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import PeopleIcon from '@mui/icons-material/People';
import EmojiEventsIcon from '@mui/icons-material/EmojiEvents';
import { getClub, getClubPlayers, getClubTournaments } from '../services/api';
import Spinner from '../components/Spinner';

export default function ClubDetail() {
  const { id } = useParams();
  const [club, setClub] = useState(null);
  const [players, setPlayers] = useState([]);
  const [tournaments, setTournaments] = useState([]);
  const [tab, setTab] = useState(0);

  useEffect(() => {
    getClub(id).then(r => setClub(r.data));
    getClubPlayers(id).then(r => setPlayers(r.data));
    getClubTournaments(id).then(r => setTournaments(r.data));
  }, [id]);

  if (!club) return <Spinner />;

  return (
    <Box>
      <Typography component={Link} to="/clubs" color="primary" sx={{ textDecoration: 'none', display: 'flex', alignItems: 'center', gap: 0.5, mb: 2, fontSize: 14 }}>
        <ArrowBackIcon fontSize="small" /> Back to Clubs
      </Typography>

      <Box display="flex" alignItems="center" gap={2} mb={3}>
        <Avatar src={club.imageURL} sx={{ width: 64, height: 64, bgcolor: 'primary.dark' }} imgProps={{ onError: e => e.target.style.display = 'none' }} />
        <Box>
          <Typography variant="h5" fontWeight={700}>{club.name}</Typography>
          <Typography color="text.secondary" variant="body2" mb={1}>{club.clubInfo}</Typography>
          <Box display="flex" gap={1} flexWrap="wrap">
            <Chip icon={<PeopleIcon />} size="small" color="primary" variant="outlined"
              label={club.plaуersCount != null ? `${club.plaуersCount} igrača (bilijar.club)` : '? igrača'} />
            <Chip icon={<EmojiEventsIcon />} size="small" color="warning" variant="outlined"
              label={club.tournamentsCount != null ? `${club.tournamentsCount} turnira (bilijar.club)` : '? turnira'} />
          </Box>
        </Box>
      </Box>

      <Paper elevation={0} sx={{ borderRadius: 2 }}>
        <Tabs value={tab} onChange={(_, v) => setTab(v)} sx={{ borderBottom: 1, borderColor: 'divider', px: 2 }}>
          <Tab label={`Players (${players.length})`} />
          <Tab label={`Tournaments (${tournaments.length})`} />
        </Tabs>

        {tab === 0 && (
          <Table size="small">
            <TableHead><TableRow>{['Name', 'Rating', 'W', 'L', 'Win%'].map(h => <TableCell key={h}>{h}</TableCell>)}</TableRow></TableHead>
            <TableBody>
              {players.map(p => (
                <TableRow key={p.id} hover>
                  <TableCell><Typography component={Link} to={`/players/${p.id}`} color="primary" sx={{ textDecoration: 'none', fontWeight: 500 }}>{p.fullName}</Typography></TableCell>
                  <TableCell sx={{ color: 'warning.main', fontWeight: 600 }}>{p.rating?.toFixed(2)}</TableCell>
                  <TableCell sx={{ color: 'success.main' }}>{p.wins}</TableCell>
                  <TableCell sx={{ color: 'error.main' }}>{p.losses}</TableCell>
                  <TableCell>{p.winPercentage?.toFixed(1)}%</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}

        {tab === 1 && (
          <Table size="small">
            <TableHead><TableRow>{['Name', 'Date', 'Type'].map(h => <TableCell key={h}>{h}</TableCell>)}</TableRow></TableHead>
            <TableBody>
              {tournaments.map(t => (
                <TableRow key={t.id} hover>
                  <TableCell><Typography component={Link} to={`/tournaments/${t.id}`} color="primary" sx={{ textDecoration: 'none', fontWeight: 500 }}>{t.name}</Typography></TableCell>
                  <TableCell>{t.date ?? '—'}</TableCell>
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
