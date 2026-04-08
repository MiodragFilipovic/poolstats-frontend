import { useEffect, useState, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  Box, Typography, Paper, Table, TableHead, TableRow, TableCell, TableBody,
  Tabs, Tab, Chip, TablePagination, Skeleton,
} from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import TrendingDownIcon from '@mui/icons-material/TrendingDown';
import PlayCircleIcon from '@mui/icons-material/PlayCircle';
import CalendarTodayIcon from '@mui/icons-material/CalendarToday';
import HomeWorkIcon from '@mui/icons-material/HomeWork';
import { getTournament, getTournamentMatches, getTournamentStats } from '../services/api';
import Spinner from '../components/Spinner';

function posColor(pos) {
  if (pos === 1) return 'warning.main';
  if (pos === 2) return 'text.secondary';
  if (pos === 3) return 'error.light';
  return 'text.primary';
}

export default function TournamentDetail() {
  const { id } = useParams();
  const [tournament, setTournament] = useState(null);
  const [matchData, setMatchData] = useState({ content: [], totalElements: 0 });
  const [matchPage, setMatchPage] = useState(0);
  const [matchSize, setMatchSize] = useState(25);
  const [matchLoading, setMatchLoading] = useState(false);
  const [stats, setStats] = useState([]);
  const [tab, setTab] = useState(0);

  useEffect(() => {
    getTournament(id).then(r => setTournament(r.data));
    getTournamentStats(id).then(r => setStats(r.data)).catch(() => setStats([]));
  }, [id]);

  const fetchMatches = useCallback((p, sz) => {
    setMatchLoading(true);
    getTournamentMatches(id, { page: p, size: sz })
      .then(r => setMatchData(r.data))
      .catch(() => setMatchData({ content: [], totalElements: 0 }))
      .finally(() => setMatchLoading(false));
  }, [id]);

  useEffect(() => {
    if (tab === 1) fetchMatches(matchPage, matchSize);
  }, [tab, matchPage, matchSize, fetchMatches]);

  if (!tournament) return <Spinner />;

  return (
    <Box>
      <Typography component={Link} to="/tournaments" color="primary" sx={{ textDecoration: 'none', display: 'flex', alignItems: 'center', gap: 0.5, mb: 2, fontSize: 14 }}>
        <ArrowBackIcon fontSize="small" /> Back to Tournaments
      </Typography>

      <Typography variant="h5" fontWeight={700} mb={1}>{tournament.name}</Typography>
      <Box display="flex" gap={3} mb={3} flexWrap="wrap">
        <Box display="flex" alignItems="center" gap={0.5}><CalendarTodayIcon fontSize="small" color="action" /><Typography variant="body2" color="text.secondary">{tournament.date ?? '—'}</Typography></Box>
        <Box display="flex" alignItems="center" gap={0.5}><HomeWorkIcon fontSize="small" color="action" /><Typography variant="body2" color="text.secondary">{tournament.club?.name ?? '—'}</Typography></Box>
        <Chip label={tournament.single ? 'Singles' : 'Doubles'} size="small" color={tournament.single ? 'primary' : 'secondary'} />
        {tournament.schema && <Chip label={tournament.schema} size="small" variant="outlined" />}
      </Box>

      <Paper elevation={0} sx={{ borderRadius: 2 }}>
        <Tabs value={tab} onChange={(_, v) => setTab(v)} sx={{ borderBottom: 1, borderColor: 'divider', px: 2 }}>
          <Tab label={`Standings (${stats.length})`} />
          <Tab label={`Matches (${matchData.totalElements || '...'})`} />
        </Tabs>

        {tab === 0 && (
          <Table size="small">
            <TableHead><TableRow>{['Pos', 'Player', 'Club', 'Pts', 'GW', 'GL', 'MW', 'ML', 'Rating Δ', 'Final Rating'].map(h => <TableCell key={h}>{h}</TableCell>)}</TableRow></TableHead>
            <TableBody>
              {stats.map(s => (
                <TableRow key={s.id} hover>
                  <TableCell><Typography fontWeight={700} sx={{ color: posColor(s.position) }}>{s.position}</Typography></TableCell>
                  <TableCell><Typography component={Link} to={`/players/${s.player?.id}`} color="primary" sx={{ textDecoration: 'none' }}>{s.player?.fullName ?? '—'}</Typography></TableCell>
                  <TableCell>{s.player?.club?.name ?? '—'}</TableCell>
                  <TableCell sx={{ color: 'warning.main', fontWeight: 600 }}>{s.points}</TableCell>
                  <TableCell sx={{ color: 'success.main' }}>{s.gamesWon}</TableCell>
                  <TableCell sx={{ color: 'error.main' }}>{s.gamesLost}</TableCell>
                  <TableCell sx={{ color: 'success.main' }}>{s.matchesWon}</TableCell>
                  <TableCell sx={{ color: 'error.main' }}>{s.matchesLost}</TableCell>
                  <TableCell>
                    <Box display="flex" alignItems="center" gap={0.5} sx={{ color: s.ratingChange >= 0 ? 'success.main' : 'error.main', fontWeight: 600 }}>
                      {s.ratingChange >= 0 ? <TrendingUpIcon fontSize="small" /> : <TrendingDownIcon fontSize="small" />}
                      {s.ratingChange != null ? `${s.ratingChange >= 0 ? '+' : ''}${s.ratingChange.toFixed(2)}` : '—'}
                    </Box>
                  </TableCell>
                  <TableCell>{s.finalRating?.toFixed(2) ?? '—'}</TableCell>
                </TableRow>
              ))}
              {stats.length === 0 && <TableRow><TableCell colSpan={10}><Typography color="text.secondary" p={2} textAlign="center">No standings yet.</Typography></TableCell></TableRow>}
            </TableBody>
          </Table>
        )}

        {tab === 1 && (
          <>
          <Table size="small">
            <TableHead><TableRow>{['#', 'Date', 'Player 1', 'Result', 'Player 2', 'Table', 'Video', 'Rating Δ'].map(h => <TableCell key={h}>{h}</TableCell>)}</TableRow></TableHead>
            <TableBody>
              {matchLoading
                ? Array.from({ length: 10 }).map((_, i) => (
                    <TableRow key={i}>{Array.from({ length: 8 }).map((__, j) => <TableCell key={j}><Skeleton variant="text" /></TableCell>)}</TableRow>
                  ))
                : matchData.content.map(m => {
                    const p1won = m.winner?.id === m.player1?.id;
                    const p2won = m.winner?.id === m.player2?.id;
                    return (
                      <TableRow key={m.id} hover>
                        <TableCell sx={{ color: 'text.secondary' }}>{m.orderNumber}</TableCell>
                        <TableCell sx={{ whiteSpace: 'nowrap', color: 'text.secondary' }}>{m.date ? new Date(m.date).toLocaleString() : '—'}</TableCell>
                        <TableCell sx={{ fontWeight: p1won ? 700 : 400, color: p1won ? 'success.main' : 'text.primary' }}>
                          <Typography component={Link} to={`/players/${m.player1?.id}`} color="inherit" sx={{ textDecoration: 'none' }}>{m.player1?.fullName ?? '—'}</Typography>
                        </TableCell>
                        <TableCell><Typography fontWeight={700}>{m.result1} : {m.result2}</Typography></TableCell>
                        <TableCell sx={{ fontWeight: p2won ? 700 : 400, color: p2won ? 'success.main' : 'text.primary' }}>
                          <Typography component={Link} to={`/players/${m.player2?.id}`} color="inherit" sx={{ textDecoration: 'none' }}>{m.player2?.fullName ?? '—'}</Typography>
                        </TableCell>
                        <TableCell>{m.tableNumber > 0 ? `#${m.tableNumber}` : '—'}</TableCell>
                        <TableCell>
                          {m.videoLink ? (
                            <Box component="a" href={m.videoLink} target="_blank" rel="noreferrer"
                              sx={{ color: 'error.main', display: 'flex', alignItems: 'center', gap: 0.3, textDecoration: 'none' }}>
                              <PlayCircleIcon fontSize="small" /> Watch
                            </Box>
                          ) : '—'}
                        </TableCell>
                        <TableCell>
                          <Box display="flex" alignItems="center" gap={0.5}
                            sx={{ color: m.rating1 >= 0 ? 'success.main' : 'error.main', fontWeight: 600 }}>
                            {m.rating1 != null ? <>{m.rating1 >= 0 ? <TrendingUpIcon fontSize="small" /> : <TrendingDownIcon fontSize="small" />}{`${m.rating1 >= 0 ? '+' : ''}${m.rating1.toFixed(2)}`}</> : '—'}
                          </Box>
                        </TableCell>
                      </TableRow>
                    );
                  })
              }
              {!matchLoading && matchData.content.length === 0 && (
                <TableRow><TableCell colSpan={8}><Typography color="text.secondary" p={2} textAlign="center">No matches yet.</Typography></TableCell></TableRow>
              )}
            </TableBody>
          </Table>
          <TablePagination
            component="div"
            count={matchData.totalElements}
            page={matchPage}
            onPageChange={(_, p) => setMatchPage(p)}
            rowsPerPage={matchSize}
            onRowsPerPageChange={e => { setMatchSize(parseInt(e.target.value, 10)); setMatchPage(0); }}
            rowsPerPageOptions={[10, 25, 50]}
            labelRowsPerPage="Matches per page:"
          />
          </>
        )}
      </Paper>
    </Box>
  );
}
