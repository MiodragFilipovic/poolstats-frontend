import { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  Box, Typography, Paper, Table, TableHead, TableRow, TableCell, TableBody,
  TextField, InputAdornment, TablePagination, Chip, Skeleton,
} from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import { getTournaments } from '../services/api';

const PAGE_SIZES = [10, 20, 50];

export default function Tournaments() {
  const [data, setData] = useState({ content: [], totalElements: 0 });
  const [loading, setLoading] = useState(true);
  const [searchInput, setSearchInput] = useState('');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(0);
  const [size, setSize] = useState(20);

  const fetchTournaments = useCallback((s, p, sz) => {
    setLoading(true);
    getTournaments({ search: s, page: p, size: sz })
      .then(r => setData(r.data))
      .catch(() => setData({ content: [], totalElements: 0 }))
      .finally(() => setLoading(false));
  }, []);

  // debounce search
  useEffect(() => {
    const t = setTimeout(() => { setSearch(searchInput); setPage(0); }, 400);
    return () => clearTimeout(t);
  }, [searchInput]);

  useEffect(() => {
    fetchTournaments(search, page, size);
  }, [search, page, size, fetchTournaments]);

  return (
    <Box>
      <Typography variant="h5" fontWeight={700} mb={3}>Tournaments</Typography>
      <Box display="flex" gap={2} mb={3} alignItems="center" flexWrap="wrap">
        <TextField
          placeholder="Search tournaments..." size="small" value={searchInput}
          onChange={e => setSearchInput(e.target.value)} sx={{ width: 320 }}
          InputProps={{ startAdornment: <InputAdornment position="start"><SearchIcon fontSize="small" /></InputAdornment> }}
        />
        <Typography variant="body2" color="text.secondary">{data.totalElements} tournaments total</Typography>
      </Box>

      <Paper elevation={0} sx={{ borderRadius: 2 }}>
        <Table size="small">
          <TableHead>
            <TableRow>{['Name', 'Date', 'Club', 'Type', 'Schema'].map(h => <TableCell key={h}>{h}</TableCell>)}</TableRow>
          </TableHead>
          <TableBody>
            {loading
              ? Array.from({ length: 10 }).map((_, i) => (
                  <TableRow key={i}>
                    {Array.from({ length: 5 }).map((__, j) => <TableCell key={j}><Skeleton variant="text" /></TableCell>)}
                  </TableRow>
                ))
              : data.content.map(t => (
                  <TableRow key={t.id} hover>
                    <TableCell>
                      <Typography component={Link} to={`/tournaments/${t.id}`} color="primary"
                        sx={{ textDecoration: 'none', fontWeight: 500 }}>{t.name}</Typography>
                    </TableCell>
                    <TableCell>{t.date ?? '—'}</TableCell>
                    <TableCell>{t.club?.name ?? '—'}</TableCell>
                    <TableCell><Chip label={t.single ? 'Singles' : 'Doubles'} size="small" color={t.single ? 'primary' : 'secondary'} /></TableCell>
                    <TableCell>{t.schema ?? '—'}</TableCell>
                  </TableRow>
                ))
            }
          </TableBody>
        </Table>

        <TablePagination
          component="div"
          count={data.totalElements}
          page={page}
          onPageChange={(_, p) => setPage(p)}
          rowsPerPage={size}
          onRowsPerPageChange={e => { setSize(parseInt(e.target.value, 10)); setPage(0); }}
          rowsPerPageOptions={PAGE_SIZES}
          labelRowsPerPage="Per page:"
        />
      </Paper>
    </Box>
  );
}
