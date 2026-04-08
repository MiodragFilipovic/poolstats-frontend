import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  Box, Typography, Paper, Table, TableHead, TableRow, TableCell, TableBody,
  Grid, Avatar, Chip, Tabs, Tab, LinearProgress, TextField, InputAdornment,
  ToggleButtonGroup, ToggleButton, Tooltip, Autocomplete,
} from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import TrendingDownIcon from '@mui/icons-material/TrendingDown';
import EmojiEventsIcon from '@mui/icons-material/EmojiEvents';
import WhatshotIcon from '@mui/icons-material/Whatshot';
import SearchIcon from '@mui/icons-material/Search';
import { getPlayer, getPlayerStats, getPlayerH2H, getEligiblePartners, getClubs } from '../services/api';
import Spinner from '../components/Spinner';
import RatingChart from '../components/RatingChart';

function StatBox({ label, value, color }) {
  return (
    <Grid item xs={6} sm={4} md={2}>
      <Paper elevation={0} sx={{ p: 2, textAlign: 'center', borderRadius: 2 }}>
        <Typography fontWeight={700} fontSize={22} sx={{ color }}>{value ?? '—'}</Typography>
        <Typography variant="caption" color="text.secondary">{label}</Typography>
      </Paper>
    </Grid>
  );
}

function WinBar({ wins, total }) {
  const pct = total > 0 ? (wins / total) * 100 : 0;
  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, minWidth: 120 }}>
      <LinearProgress variant="determinate" value={pct}
        sx={{ flex: 1, height: 6, borderRadius: 3,
          bgcolor: 'error.dark',
          '& .MuiLinearProgress-bar': { bgcolor: pct >= 60 ? 'success.main' : pct >= 40 ? 'warning.main' : 'error.main' }
        }} />
      <Typography variant="caption" fontWeight={600} sx={{ minWidth: 36 }}>{pct.toFixed(0)}%</Typography>
    </Box>
  );
}

function H2HTable({ h2h, sortMode }) {
  const [search, setSearch] = useState('');

  const sorted = [...h2h]
    .filter(r => r.opponentName?.toLowerCase().includes(search.toLowerCase()))
    .sort((a, b) => {
      if (sortMode === 'matches') return b.totalMatches - a.totalMatches;
      if (sortMode === 'wins') return b.winPercentage - a.winPercentage;
      if (sortMode === 'losses') return a.winPercentage - b.winPercentage;
      return b.totalMatches - a.totalMatches;
    });

  return (
    <Box>
      <TextField size="small" placeholder="Search opponent..." value={search}
        onChange={e => setSearch(e.target.value)} sx={{ mb: 2, width: 260 }}
        InputProps={{ startAdornment: <InputAdornment position="start"><SearchIcon fontSize="small" /></InputAdornment> }} />
      <Table size="small">
        <TableHead>
          <TableRow>
            <TableCell>#</TableCell>
            <TableCell>Opponent</TableCell>
            <TableCell>Club</TableCell>
            <TableCell align="center">Played</TableCell>
            <TableCell align="center" sx={{ color: 'success.main' }}>W</TableCell>
            <TableCell align="center" sx={{ color: 'error.main' }}>L</TableCell>
            <TableCell>Win %</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {sorted.map((r, i) => (
            <TableRow key={r.opponentId} hover>
              <TableCell sx={{ color: 'text.secondary', width: 40 }}>{i + 1}</TableCell>
              <TableCell>
                <Typography component={Link} to={`/players/${r.opponentId}`} color="primary"
                  sx={{ textDecoration: 'none', fontWeight: 500 }}>{r.opponentName}</Typography>
              </TableCell>
              <TableCell sx={{ color: 'text.secondary', fontSize: 12 }}>{r.opponentClub ?? '—'}</TableCell>
              <TableCell align="center"><Chip label={r.totalMatches} size="small" /></TableCell>
              <TableCell align="center" sx={{ color: 'success.main', fontWeight: 600 }}>{r.wins}</TableCell>
              <TableCell align="center" sx={{ color: 'error.main', fontWeight: 600 }}>{r.losses}</TableCell>
              <TableCell sx={{ minWidth: 160 }}><WinBar wins={r.wins} total={r.totalMatches} /></TableCell>
            </TableRow>
          ))}
          {sorted.length === 0 && (
            <TableRow><TableCell colSpan={7}>
              <Typography color="text.secondary" p={2} textAlign="center">No results.</Typography>
            </TableCell></TableRow>
          )}
        </TableBody>
      </Table>
    </Box>
  );
}

function BestWorst({ h2h }) {
  const min5 = h2h.filter(r => r.totalMatches >= 3);
  const best = [...min5].sort((a, b) => b.winPercentage - a.winPercentage).slice(0, 5);
  const worst = [...min5].sort((a, b) => a.winPercentage - b.winPercentage).slice(0, 5);

  function MiniTable({ rows, label, color, icon }) {
    return (
      <Box flex={1} minWidth={280}>
        <Box display="flex" alignItems="center" gap={1} mb={1.5}>
          {icon}
          <Typography fontWeight={600} fontSize={14} sx={{ color }}>{label}</Typography>
          <Typography variant="caption" color="text.secondary">(min 3 matches)</Typography>
        </Box>
        <Table size="small">
          <TableHead>
            <TableRow>
              <TableCell>Opponent</TableCell>
              <TableCell align="center">W/L</TableCell>
              <TableCell>Win%</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {rows.length === 0
              ? <TableRow><TableCell colSpan={3}><Typography color="text.secondary" p={1} textAlign="center">Not enough data</Typography></TableCell></TableRow>
              : rows.map(r => (
                <TableRow key={r.opponentId} hover>
                  <TableCell>
                    <Typography component={Link} to={`/players/${r.opponentId}`} color="primary"
                      sx={{ textDecoration: 'none', fontSize: 13 }}>{r.opponentName}</Typography>
                  </TableCell>
                  <TableCell align="center">
                    <Typography fontSize={13}><b style={{ color: '#34d399' }}>{r.wins}</b> / <b style={{ color: '#f87171' }}>{r.losses}</b></Typography>
                  </TableCell>
                  <TableCell sx={{ minWidth: 130 }}><WinBar wins={r.wins} total={r.totalMatches} /></TableCell>
                </TableRow>
              ))
            }
          </TableBody>
        </Table>
      </Box>
    );
  }

  return (
    <Box display="flex" gap={3} flexWrap="wrap">
      <MiniTable rows={best} label="Best vs Opponents" color="success.main"
        icon={<WhatshotIcon color="success" fontSize="small" />} />
      <MiniTable rows={worst} label="Worst vs Opponents" color="error.main"
        icon={<TrendingDownIcon color="error" fontSize="small" />} />
    </Box>
  );
}

export default function PlayerDetail() {
  const { id } = useParams();
  const [player, setPlayer] = useState(null);
  const [stats, setStats] = useState([]);
  const [h2h, setH2H] = useState(null);
  const [partners, setPartners] = useState(null);
  const [clubs, setClubs] = useState([]);
  const [selectedClubs, setSelectedClubs] = useState([]);
  const [tab, setTab] = useState(0);
  const [h2hSort, setH2HSort] = useState('matches');

  // Load clubs once
  useEffect(() => {
    getClubs().then(r => setClubs(r.data?.content ?? r.data ?? [])).catch(() => {});
  }, []);

  useEffect(() => {
    setPlayer(null); setStats([]); setH2H(null); setPartners(null); setSelectedClubs([]);
    getPlayer(id).then(r => setPlayer(r.data));
    getPlayerStats(id).then(r => setStats(r.data)).catch(() => setStats([]));
    getPlayerH2H(id).then(r => setH2H(r.data)).catch(() => setH2H([]));
    getEligiblePartners(id, []).then(r => setPartners(r.data)).catch(() => setPartners([]));
  }, [id]);

  if (!player) return <Spinner />;

  const firstPlaces  = stats.filter(s => s.position === 1).length;
  const secondPlaces = stats.filter(s => s.position === 2).length;
  const thirdPlaces  = stats.filter(s => s.position === 3).length;

  return (
    <Box>
      <Typography component={Link} to="/players" color="primary"
        sx={{ textDecoration: 'none', display: 'flex', alignItems: 'center', gap: 0.5, mb: 2, fontSize: 14 }}>
        <ArrowBackIcon fontSize="small" /> Back to Players
      </Typography>

      {/* Player header */}
      <Box display="flex" alignItems="center" gap={2.5} mb={3}>
        <Avatar src={player.imageURL} sx={{ width: 72, height: 72, bgcolor: 'primary.dark', fontSize: 26 }}
          imgProps={{ onError: e => e.target.style.display = 'none' }}>
          {player.fullName?.[0]}
        </Avatar>
        <Box>
          <Typography variant="h5" fontWeight={700}>{player.fullName}</Typography>
          <Typography color="text.secondary" variant="body2" mt={0.5}>
            {player.club?.name ?? 'Independent'}{player.country ? ` · ${player.country}` : ''}
          </Typography>
        </Box>
      </Box>

      {/* Stat boxes */}
      <Grid container spacing={2} mb={3}>
        <StatBox label="Rating"      value={player.rating?.toFixed(2)}              color="warning.main" />
        <StatBox label="Wins"        value={player.wins}                             color="success.main" />
        <StatBox label="Losses"      value={player.losses}                           color="error.main" />
        <StatBox label="Win %"       value={`${player.winPercentage?.toFixed(1)}%`}  color="primary.main" />
        <StatBox label="Tournaments" value={player.tournamentCount}                  color="secondary.main" />
        <StatBox label="Titles"      value={player.tournamentsWins}                  color="warning.main" />
      </Grid>

      {/* Medal boxes */}
      {(firstPlaces + secondPlaces + thirdPlaces) > 0 && (
        <Box display="flex" gap={2} mb={3} flexWrap="wrap">
          {firstPlaces > 0 && (
            <Paper elevation={0} sx={{ px: 3, py: 1.5, borderRadius: 2, display: 'flex', alignItems: 'center', gap: 1.5, border: '1px solid', borderColor: '#FFD700' }}>
              <Typography fontSize={28}>🥇</Typography>
              <Box>
                <Typography fontWeight={700} fontSize={22} sx={{ color: '#FFD700' }}>{firstPlaces}</Typography>
                <Typography variant="caption" color="text.secondary">1st Place</Typography>
              </Box>
            </Paper>
          )}
          {secondPlaces > 0 && (
            <Paper elevation={0} sx={{ px: 3, py: 1.5, borderRadius: 2, display: 'flex', alignItems: 'center', gap: 1.5, border: '1px solid', borderColor: '#C0C0C0' }}>
              <Typography fontSize={28}>🥈</Typography>
              <Box>
                <Typography fontWeight={700} fontSize={22} sx={{ color: '#C0C0C0' }}>{secondPlaces}</Typography>
                <Typography variant="caption" color="text.secondary">2nd Place</Typography>
              </Box>
            </Paper>
          )}
          {thirdPlaces > 0 && (
            <Paper elevation={0} sx={{ px: 3, py: 1.5, borderRadius: 2, display: 'flex', alignItems: 'center', gap: 1.5, border: '1px solid', borderColor: '#CD7F32' }}>
              <Typography fontSize={28}>🥉</Typography>
              <Box>
                <Typography fontWeight={700} fontSize={22} sx={{ color: '#CD7F32' }}>{thirdPlaces}</Typography>
                <Typography variant="caption" color="text.secondary">3rd Place</Typography>
              </Box>
            </Paper>
          )}
        </Box>
      )}

      {/* Tabs */}
      <Paper elevation={0} sx={{ borderRadius: 2 }}>
        <Tabs value={tab} onChange={(_, v) => setTab(v)} sx={{ borderBottom: 1, borderColor: 'divider', px: 2 }}>
          <Tab label={`Tournament History (${stats.length})`} />
          <Tab label={`Head to Head (${h2h?.length ?? '...'})`} />
          <Tab label="Best / Worst Opponents" />
          <Tab label="📈 Rating History" />
          <Tab label={`🤝 Doubles Partners (${partners?.length ?? '...'})`} />
        </Tabs>

        <Box p={2}>
          {/* --- Tournament History --- */}
          {tab === 0 && (
            stats.length === 0
              ? <Typography color="text.secondary" p={2} textAlign="center">No tournament stats yet.</Typography>
              : <Table size="small">
                  <TableHead>
                    <TableRow>{['Tournament', 'Pos', 'Pts', 'GW', 'GL', 'MW', 'ML', 'Rating Δ', 'Final Rating'].map(h => <TableCell key={h}>{h}</TableCell>)}</TableRow>
                  </TableHead>
                  <TableBody>
                    {stats.map(s => (
                      <TableRow key={s.id} hover>
                        <TableCell>
                          <Typography component={Link} to={`/tournaments/${s.tournament?.id}`} color="primary"
                            sx={{ textDecoration: 'none' }}>{s.tournament?.name ?? '—'}</Typography>
                        </TableCell>
                        <TableCell>
                          <Chip label={s.position} size="small"
                            color={s.position === 1 ? 'warning' : s.position <= 3 ? 'success' : 'default'} />
                        </TableCell>
                        <TableCell sx={{ color: 'warning.main', fontWeight: 600 }}>{s.points}</TableCell>
                        <TableCell sx={{ color: 'success.main' }}>{s.gamesWon}</TableCell>
                        <TableCell sx={{ color: 'error.main' }}>{s.gamesLost}</TableCell>
                        <TableCell sx={{ color: 'success.main' }}>{s.matchesWon}</TableCell>
                        <TableCell sx={{ color: 'error.main' }}>{s.matchesLost}</TableCell>
                        <TableCell>
                          <Box display="flex" alignItems="center" gap={0.5}
                            sx={{ color: s.ratingChange >= 0 ? 'success.main' : 'error.main', fontWeight: 600 }}>
                            {s.ratingChange >= 0 ? <TrendingUpIcon fontSize="small" /> : <TrendingDownIcon fontSize="small" />}
                            {s.ratingChange != null ? `${s.ratingChange >= 0 ? '+' : ''}${s.ratingChange.toFixed(2)}` : '—'}
                          </Box>
                        </TableCell>
                        <TableCell>{s.finalRating?.toFixed(2) ?? '—'}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
          )}

          {/* --- Head to Head --- */}
          {tab === 1 && (
            h2h === null ? <Spinner /> : (
              <Box>
                <Box display="flex" alignItems="center" gap={2} mb={2}>
                  <Typography variant="caption" color="text.secondary">Sort by:</Typography>
                  <ToggleButtonGroup value={h2hSort} exclusive size="small"
                    onChange={(_, v) => v && setH2HSort(v)}>
                    <ToggleButton value="matches">Most Played</ToggleButton>
                    <ToggleButton value="wins">Best Win %</ToggleButton>
                    <ToggleButton value="losses">Worst Win %</ToggleButton>
                  </ToggleButtonGroup>
                </Box>
                <H2HTable h2h={h2h} sortMode={h2hSort} />
              </Box>
            )
          )}

          {/* --- Best / Worst --- */}
          {tab === 2 && (
            h2h === null ? <Spinner /> : <BestWorst h2h={h2h} />
          )}

          {/* --- Rating History Chart --- */}
          {tab === 3 && (
            <RatingChart stats={stats} />
          )}

          {/* --- Eligible Doubles Partners --- */}
          {tab === 4 && (
            partners === null ? <Spinner /> : (
              <Box>
                {/* Info chips */}
                <Box display="flex" flexWrap="wrap" gap={1} mb={2}>
                  <Typography variant="body2" color="text.secondary" alignSelf="center">
                    Pravila: zbir rejtinga ≤ <b>1150</b> · bar jedan igrač mora biti <b>C** ili niži (≤ 535)</b>
                  </Typography>
                  {player?.rating > 535
                    ? <Chip size="small" color="warning" label={`Ti si iznad C** (${player.rating.toFixed(2)}) — partner mora biti ≤ 535`} />
                    : <Chip size="small" color="success" label={`Ti si C** ili niže (${player.rating.toFixed(2)}) — uslov ispunjen`} />
                  }
                </Box>

                {/* Club filter */}
                <Box display="flex" gap={2} mb={2} alignItems="flex-end" flexWrap="wrap">
                  <Autocomplete
                    multiple
                    options={clubs}
                    getOptionLabel={c => c.name ?? ''}
                    isOptionEqualToValue={(a, b) => a.id === b.id}
                    value={selectedClubs}
                    onChange={(_, newVal) => {
                      setSelectedClubs(newVal);
                      setPartners(null);
                      const ids = newVal.map(c => c.id);
                      getEligiblePartners(id, ids)
                        .then(r => setPartners(r.data))
                        .catch(() => setPartners([]));
                    }}
                    renderInput={params => (
                      <TextField {...params} size="small" label="Filtriraj po klubu" placeholder="Svi klubovi" />
                    )}
                    sx={{ minWidth: 320, maxWidth: 600 }}
                    ChipProps={{ size: 'small' }}
                  />
                  {selectedClubs.length > 0 && (
                    <Chip
                      label="Ukloni filter"
                      size="small"
                      onDelete={() => {
                        setSelectedClubs([]);
                        setPartners(null);
                        getEligiblePartners(id, []).then(r => setPartners(r.data)).catch(() => setPartners([]));
                      }}
                    />
                  )}
                </Box>

                {partners === null
                  ? <Spinner />
                  : partners.length === 0
                    ? <Typography color="text.secondary" p={2} textAlign="center">Nema dostupnih partnera za ovog igrača{selectedClubs.length > 0 ? ' u izabranim klubovima' : ''}.</Typography>
                    : <Table size="small">
                        <TableHead>
                          <TableRow>
                            <TableCell>#</TableCell>
                            <TableCell>Igrač</TableCell>
                            <TableCell>Klub</TableCell>
                            <TableCell align="right">Rating</TableCell>
                            <TableCell align="right">Zbir</TableCell>
                            <TableCell align="center">C2 ili niži</TableCell>
                          </TableRow>
                        </TableHead>
                        <TableBody>
                          {partners.map((p, i) => (
                            <TableRow key={p.id} hover>
                              <TableCell sx={{ color: 'text.secondary', width: 40 }}>{i + 1}</TableCell>
                              <TableCell>
                                <Typography component={Link} to={`/players/${p.id}`} color="primary"
                                  sx={{ textDecoration: 'none', fontWeight: 500 }}>{p.fullName}</Typography>
                              </TableCell>
                              <TableCell sx={{ color: 'text.secondary', fontSize: 12 }}>{p.club ?? '—'}</TableCell>
                              <TableCell align="right" sx={{ color: 'warning.main', fontWeight: 600 }}>
                                {p.rating?.toFixed(2)}
                              </TableCell>
                              <TableCell align="right">
                                <Chip size="small"
                                  label={p.combinedRating?.toFixed(2)}
                                  color={p.combinedRating <= 1100 ? 'success' : p.combinedRating <= 1130 ? 'warning' : 'default'}
                                />
                              </TableCell>
                              <TableCell align="center">
                                {p.isLowPlayer
                                  ? <Chip size="small" color="info" label="✓ C2 ili niži" />
                                  : <Typography color="text.disabled" fontSize={12}>—</Typography>
                                }
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                }
              </Box>
            )
          )}
        </Box>
      </Paper>
    </Box>
  );
}
