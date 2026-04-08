import { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  Box, Typography, Paper, Table, TableHead, TableRow, TableCell, TableBody,
  TextField, InputAdornment, Select, MenuItem, FormControl, InputLabel,
  TablePagination, Skeleton, Tooltip,
} from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import EmojiEventsIcon from '@mui/icons-material/EmojiEvents';
import { getPlayers } from '../services/api';
const PAGE_SIZES = [10, 20, 50, 100];
const SORT_OPTIONS = [
  { value: 'rating',          label: 'Rating' },
  { value: 'tournamentsWins', label: '\U0001f3c6 Tournament Wins' },
  { value: 'wins',            label: 'Match Wins' },
  { value: 'losses',          label: 'Match Losses' },
];
export default function Players() {
  const [data, setData] = useState({ content: [], totalElements: 0 });
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(0);
  const [size, setSize] = useState(20);
  const [sort, setSort] = useState('rating');
  const [searchInput, setSearchInput] = useState('');
  const fetchPlayers = useCallback((s, p, sz, srt) => {
    setLoading(true);
    getPlayers({ search: s, page: p, size: sz, sort: srt })
      .then(r => setData(r.data))
      .catch(() => setData({ content: [], totalElements: 0 }))
      .finally(() => setLoading(false));
  }, []);
  useEffect(() => {
    const t = setTimeout(() => { setSearch(searchInput); setPage(0); }, 400);
    return () => clearTimeout(t);
  }, [searchInput]);
  useEffect(() => {
    fetchPlayers(search, page, size, sort);
  }, [search, page, size, sort, fetchPlayers]);
  const handleChangePage = (_, newPage) => setPage(newPage);
  const handleChangeSize = (e) => { setSize(parseInt(e.target.value, 10)); setPage(0); };
  const handleSortChange = (e) => { setSort(e.target.value); setPage(0); };
  return (
    <Box>
      <Typography variant="h5" fontWeight={700} mb={3}>Players</Typography>
      <Box display="flex" gap={2} mb={3} flexWrap="wrap" alignItems="center">
        <TextField
          placeholder="Search players..." size="small" value={searchInput}
          onChange={e => setSearchInput(e.target.value)} sx={{ width: 280 }}
          InputProps={{ startAdornment: <InputAdornment position="start"><SearchIcon fontSize="small" /></InputAdornment> }}
        />
        <FormControl size="small" sx={{ minWidth: 200 }}>
          <InputLabel>Sort by</InputLabel>
          <Select value={sort} label="Sort by" onChange={handleSortChange}>
            {SORT_OPTIONS.map(o => <MenuItem key={o.value} value={o.value}>{o.label}</MenuItem>)}
          </Select>
        </FormControl>
        <Typography variant="body2" color="text.secondary">{data.totalElements} players total</Typography>
      </Box>
      <Paper elevation={0} sx={{ borderRadius: 2 }}>
        <Table size="small">
          <TableHead>
            <TableRow>
              <TableCell>#</TableCell>
              <TableCell>Name</TableCell>
              <TableCell>Club</TableCell>
              <TableCell>Rating</TableCell>
              <TableCell sx={{ color: 'success.main' }}>W</TableCell>
              <TableCell sx={{ color: 'error.main' }}>L</TableCell>
              <TableCell>Win%</TableCell>
              <TableCell>
                <Tooltip title="Tournament wins (1st place)">
                  <Box display="flex" alignItems="center" gap={0.5}>
                    <EmojiEventsIcon fontSize="small" sx={{ color: '#FFD700' }} />
                    Titles
                  </Box>
                </Tooltip>
              </TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {loading
              ? Array.from({ length: Math.min(size, 10) }).map((_, i) => (
                  <TableRow key={i}>
                    {Array.from({ length: 8 }).map((__, j) => (
                      <TableCell key={j}><Skeleton variant="text" /></TableCell>
                    ))}
                  </TableRow>
                ))
              : data.content.map((p, i) => (
                  <TableRow key={p.id} hover>
                    <TableCell sx={{ color: 'text.secondary', width: 50 }}>{page * size + i + 1}</TableCell>
                    <TableCell>
                      <Typography component={Link} to={`/players/${p.id}`} color="primary"
                        sx={{ textDecoration: 'none', fontWeight: 500 }}>{p.fullName}</Typography>
                    </TableCell>
                    <TableCell>{p.club?.name ?? '\u2014'}</TableCell>
                    <TableCell sx={{ color: 'warning.main', fontWeight: 600 }}>{p.rating?.toFixed(2)}</TableCell>
                    <TableCell sx={{ color: 'success.main' }}>{p.wins}</TableCell>
                    <TableCell sx={{ color: 'error.main' }}>{p.losses}</TableCell>
                    <TableCell>{p.winPercentage?.toFixed(1)}%</TableCell>
                    <TableCell>
                      {p.tournamentsWins > 0
                        ? <Box display="flex" alignItems="center" gap={0.5}>
                            <EmojiEventsIcon fontSize="small" sx={{ color: '#FFD700' }} />
                            <Typography fontWeight={600}>{p.tournamentsWins}</Typography>
                          </Box>
                        : <Typography color="text.disabled">\u2014</Typography>
                      }
                    </TableCell>
                  </TableRow>
                ))
            }
          </TableBody>
        </Table>
        <TablePagination
          component="div" count={data.totalElements} page={page}
          onPageChange={handleChangePage} rowsPerPage={size}
          onRowsPerPageChange={handleChangeSize} rowsPerPageOptions={PAGE_SIZES}
          labelRowsPerPage="Players per page:"
        />
      </Paper>
    </Box>
  );
}
