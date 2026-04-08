import { useState } from 'react';
import {
  Box, Typography, Paper, Button, TextField, Alert, Grid, Divider, Chip,
} from '@mui/material';
import SyncIcon from '@mui/icons-material/Sync';
import WarningAmberIcon from '@mui/icons-material/WarningAmber';
import {
  syncFull, syncClubs, syncPlayers,
  syncLatestTournaments, syncTournamentsForYear, syncAllTournaments,
  syncLatestMatches, syncMatchesForTournament,
  syncStatsForTournament, syncAllMatches, syncMatchesForAllDbTournaments, syncFixWinners,
  fixRatingHistoryForPlayer, fixRatingHistoryForAllPlayers,
  fixWinsLossesForPlayer, fixWinsLossesForAllPlayers,
} from '../services/api';

function SyncCard({ label, desc, onRun, danger }) {
  const [status, setStatus] = useState(null);
  const [message, setMessage] = useState('');

  async function run() {
    setStatus('running'); setMessage('');
    try {
      const res = await onRun();
      setMessage(res.data); setStatus('ok');
    } catch (e) {
      setMessage(e.message ?? 'Request failed'); setStatus('error');
    }
  }

  return (
    <Paper elevation={0} sx={{ p: 2.5, borderRadius: 2, height: '100%', display: 'flex', flexDirection: 'column', gap: 1.5 }}>
      <Box display="flex" justifyContent="space-between" alignItems="flex-start" gap={1}>
        <Box flex={1}>
          <Typography fontWeight={600} fontSize={14}>{label}</Typography>
          <Typography variant="caption" color="text.secondary">{desc}</Typography>
        </Box>
        <Button
          variant="contained" size="small" startIcon={<SyncIcon />}
          color={danger ? 'error' : 'primary'}
          disabled={status === 'running'}
          onClick={run}
          sx={{ whiteSpace: 'nowrap', flexShrink: 0 }}
        >
          {status === 'running' ? 'Running...' : 'Run'}
        </Button>
      </Box>
      {message && <Alert severity={status === 'ok' ? 'success' : 'error'} sx={{ py: 0.5 }}>{message}</Alert>}
    </Paper>
  );
}

function SyncCardWithInput({ label, desc, placeholder, onRun }) {
  const [value, setValue] = useState('');
  const [status, setStatus] = useState(null);
  const [message, setMessage] = useState('');

  async function run() {
    if (!value.trim()) return;
    setStatus('running'); setMessage('');
    try {
      const res = await onRun(value.trim());
      setMessage(res.data); setStatus('ok');
    } catch (e) {
      setMessage(e.message ?? 'Request failed'); setStatus('error');
    }
  }

  return (
    <Paper elevation={0} sx={{ p: 2.5, borderRadius: 2, height: '100%', display: 'flex', flexDirection: 'column', gap: 1.5 }}>
      <Box>
        <Typography fontWeight={600} fontSize={14}>{label}</Typography>
        <Typography variant="caption" color="text.secondary">{desc}</Typography>
      </Box>
      <Box display="flex" gap={1}>
        <TextField size="small" placeholder={placeholder} value={value}
          onChange={e => setValue(e.target.value)} sx={{ flex: 1 }} />
        <Button variant="contained" size="small" disabled={status === 'running' || !value.trim()} onClick={run} startIcon={<SyncIcon />}>
          {status === 'running' ? '...' : 'Run'}
        </Button>
      </Box>
      {message && <Alert severity={status === 'ok' ? 'success' : 'error'} sx={{ py: 0.5 }}>{message}</Alert>}
    </Paper>
  );
}

function Section({ title, children }) {
  return (
    <Box mb={4}>
      <Box display="flex" alignItems="center" gap={1} mb={2}>
        <Typography variant="overline" color="text.secondary" fontWeight={600}>{title}</Typography>
        <Divider sx={{ flex: 1 }} />
      </Box>
      <Grid container spacing={2}>{children}</Grid>
    </Box>
  );
}

export default function SyncPanel() {
  return (
    <Box>
      <Typography variant="h5" fontWeight={700} mb={1}>Sync Panel</Typography>
      <Typography color="text.secondary" variant="body2" mb={4}>
        Trigger data sync from the external billiards website. Backend must be running on port 8080.
      </Typography>

      <Section title="⚡ Quick Actions">
        <Grid item xs={12} md={6}><SyncCard label="1. Full Sync (Recommended)" desc="Clubs → Players → Latest Tournaments → Latest Matches" onRun={syncFull} /></Grid>
        <Grid item xs={12} md={6}><SyncCard label="2. Latest Tournament Only" desc="Latest tournaments + their matches" onRun={async () => { await syncLatestTournaments(); return syncLatestMatches(); }} /></Grid>
      </Section>

      <Section title="🗂️ Individual Sync">
        <Grid item xs={12} sm={6} md={3}><SyncCard label="3. Sync Clubs" desc="Fetch all clubs" onRun={syncClubs} /></Grid>
        <Grid item xs={12} sm={6} md={3}><SyncCard label="4. Sync Players" desc="Fetch all player profiles" onRun={syncPlayers} /></Grid>
        <Grid item xs={12} sm={6} md={3}><SyncCard label="5. Latest Tournaments" desc="Current year only" onRun={syncLatestTournaments} /></Grid>
        <Grid item xs={12} sm={6} md={3}><SyncCard label="8. Latest Matches" desc="Most recent tournament" onRun={syncLatestMatches} /></Grid>
      </Section>

      <Section title="🎯 Specific Sync">
        <Grid item xs={12} sm={6} md={4}><SyncCardWithInput label="6. Tournaments for Year" desc="Sync by year" placeholder="e.g. 2025" onRun={syncTournamentsForYear} /></Grid>
        <Grid item xs={12} sm={6} md={4}><SyncCardWithInput label="9. Matches for Tournament" desc="Sync by external ID" placeholder="e.g. 12345" onRun={syncMatchesForTournament} /></Grid>
        <Grid item xs={12} sm={6} md={4}><SyncCardWithInput label="10. Player Stats for Tournament" desc="Sync standings by external ID" placeholder="e.g. 12345" onRun={syncStatsForTournament} /></Grid>
        <Grid item xs={12} sm={6} md={4}><SyncCard label="12. Fix Winners" desc="Backfill winner field for all existing matches (based on scores)" onRun={syncFixWinners} /></Grid>
        <Grid item xs={12} sm={6} md={4}>
          <SyncCardWithInput
            label="14. Fix Rating History — Player"
            desc="Reconstruct finalRating per tournament for one player (enter DB player ID)"
            placeholder="e.g. 42"
            onRun={(id) => fixRatingHistoryForPlayer(id)}
          />
        </Grid>
        <Grid item xs={12} sm={6} md={4}>
          <SyncCardWithInput
            label="16. Fix Pobeda/Poraza — Player"
            desc="Poseti stranicu igrača na bilijar.club i osvježi broj pobeda i poraza (unesite DB ID igrača)"
            placeholder="e.g. 28"
            onRun={(id) => fixWinsLossesForPlayer(id)}
          />
        </Grid>
      </Section>

      <Section title="⚠️ Heavy Operations">
        <Grid item xs={12} sm={6}>
          <Paper elevation={0} sx={{ p: 2.5, borderRadius: 2, border: '1px solid', borderColor: 'error.dark' }}>
            <Box display="flex" alignItems="center" gap={1} mb={1}><WarningAmberIcon color="error" fontSize="small" /><Typography fontWeight={600} fontSize={14}>7. Sync ALL Tournaments (All Years)</Typography></Box>
            <Typography variant="caption" color="text.secondary" display="block" mb={1.5}>May take 30–60 minutes.</Typography>
            <SyncCard label="" desc="" onRun={syncAllTournaments} danger />
          </Paper>
        </Grid>
        <Grid item xs={12} sm={6}>
          <Paper elevation={0} sx={{ p: 2.5, borderRadius: 2, border: '1px solid', borderColor: 'error.dark' }}>
            <Box display="flex" alignItems="center" gap={1} mb={1}><WarningAmberIcon color="error" fontSize="small" /><Typography fontWeight={600} fontSize={14}>11. Sync ALL Matches</Typography></Box>
            <Typography variant="caption" color="text.secondary" display="block" mb={1.5}>May take 1–3 hours.</Typography>
            <SyncCard label="" desc="" onRun={syncAllMatches} danger />
          </Paper>
        </Grid>
        <Grid item xs={12} sm={6}>
          <Paper elevation={0} sx={{ p: 2.5, borderRadius: 2, border: '1px solid', borderColor: 'warning.dark' }}>
            <Box display="flex" alignItems="center" gap={1} mb={1}><WarningAmberIcon color="warning" fontSize="small" /><Typography fontWeight={600} fontSize={14}>13. Sync Matches for All DB Tournaments</Typography></Box>
            <Typography variant="caption" color="text.secondary" display="block" mb={1.5}>Prolazi kroz svaki turnir u bazi i scrapuje mečeve. Može trajati 1–3 sata.</Typography>
            <SyncCard label="" desc="" onRun={syncMatchesForAllDbTournaments} danger />
          </Paper>
        </Grid>
        <Grid item xs={12} sm={6}>
          <Paper elevation={0} sx={{ p: 2.5, borderRadius: 2, border: '1px solid', borderColor: 'info.dark' }}>
            <Box display="flex" alignItems="center" gap={1} mb={1}>
              <WarningAmberIcon color="info" fontSize="small" />
              <Typography fontWeight={600} fontSize={14}>15. Fix Rating History — ALL Players</Typography>
            </Box>
            <Typography variant="caption" color="text.secondary" display="block" mb={1.5}>
              Rekonstruiše finalRating po turniru za sve igrače (od trenutnog rejtinga unazad). Može trajati nekoliko minuta.
            </Typography>
            <SyncCard label="" desc="" onRun={fixRatingHistoryForAllPlayers} />
          </Paper>
        </Grid>
        <Grid item xs={12} sm={6}>
          <Paper elevation={0} sx={{ p: 2.5, borderRadius: 2, border: '1px solid', borderColor: 'info.dark' }}>
            <Box display="flex" alignItems="center" gap={1} mb={1}>
              <WarningAmberIcon color="info" fontSize="small" />
              <Typography fontWeight={600} fontSize={14}>17. Fix Pobeda/Poraza — SVI Igrači</Typography>
            </Box>
            <Typography variant="caption" color="text.secondary" display="block" mb={1.5}>
              Posjeti profilnu stranicu svakog igrača na bilijar.club i osvježi broj pobeda i poraza. Može trajati nekoliko minuta.
            </Typography>
            <SyncCard label="" desc="" onRun={fixWinsLossesForAllPlayers} />
          </Paper>
        </Grid>
      </Section>
    </Box>
  );
}
