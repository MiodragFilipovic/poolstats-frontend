import { useState } from 'react';
import {
  Box, Typography, TextField, IconButton, Tooltip,
  ToggleButtonGroup, ToggleButton, Button, Chip, Divider,
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import AddIcon from '@mui/icons-material/Add';
import LiveTvIcon from '@mui/icons-material/LiveTv';
import GridViewIcon from '@mui/icons-material/GridView';
import ViewStreamIcon from '@mui/icons-material/ViewStream';
import CropSquareIcon from '@mui/icons-material/CropSquare';
import VideoLibraryIcon from '@mui/icons-material/VideoLibrary';
import ContentPasteIcon from '@mui/icons-material/ContentPaste';
function extractYouTubeId(url) {
  if (!url) return null;
  const patterns = [
    /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/live\/|youtube\.com\/embed\/)([a-zA-Z0-9_-]{11})/,
    /^([a-zA-Z0-9_-]{11})$/,
  ];
  for (const p of patterns) {
    const m = url.match(p);
    if (m) return m[1];
  }
  return null;
}
function EmptySlot({ index, onAdd }) {
  const [input, setInput] = useState('');
  const [error, setError] = useState('');
  function submit(val) {
    const id = extractYouTubeId(val !== undefined ? val : input);
    if (!id) { setError('Invalid YouTube URL'); return; }
    setError(''); setInput('');
    onAdd(index, id);
  }
  async function paste() {
    try {
      const txt = await navigator.clipboard.readText();
      const id = extractYouTubeId(txt);
      if (id) { onAdd(index, id); }
      else { setInput(txt); setError('Not a valid YouTube URL'); }
    } catch (_) { setError('Clipboard denied - paste manually'); }
  }
  return (
    <Box sx={{
      width: '100%', height: '100%', display: 'flex', flexDirection: 'column',
      alignItems: 'center', justifyContent: 'center', gap: 2,
      bgcolor: 'background.paper', borderRadius: 2,
      border: '2px dashed', borderColor: 'divider', p: 3,
    }}>
      <VideoLibraryIcon sx={{ fontSize: 52, opacity: 0.2, color: 'text.secondary' }} />
      <Typography variant="body1" color="text.secondary" fontWeight={600}>
        Stream {index + 1}
      </Typography>
      <Box sx={{ width: '100%', maxWidth: 360, display: 'flex', flexDirection: 'column', gap: 1 }}>
        <Box display="flex" gap={1}>
          <TextField
            size="small" fullWidth
            placeholder="Paste YouTube URL..."
            value={input}
            onChange={e => { setInput(e.target.value); setError(''); }}
            onKeyDown={e => { if (e.key === 'Enter') submit(); }}
            error={Boolean(error)} helperText={error}
          />
          <Tooltip title="Paste from clipboard">
            <IconButton onClick={paste} size="small" color="primary"
              sx={{ border: 1, borderColor: 'divider' }}>
              <ContentPasteIcon fontSize="small" />
            </IconButton>
          </Tooltip>
        </Box>
        <Button variant="contained" size="small" startIcon={<AddIcon />}
          onClick={() => submit()} disabled={input.trim() === ''} fullWidth>
          Add Stream
        </Button>
      </Box>
    </Box>
  );
}
function FilledSlot({ videoId, index, onRemove }) {
  const embedUrl = 'https://www.youtube.com/embed/' + videoId + '?autoplay=1&rel=0';
  return (
    <Box sx={{ position: 'relative', width: '100%', height: '100%',
      bgcolor: '#000', borderRadius: 2, overflow: 'hidden' }}>
      <iframe
        src={embedUrl}
        title={'Stream ' + (index + 1)}
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
        allowFullScreen
        style={{ width: '100%', height: '100%', border: 'none', display: 'block' }}
      />
      <Chip
        label={'#' + (index + 1)}
        size="small"
        sx={{ position: 'absolute', top: 8, left: 8,
          bgcolor: 'rgba(0,0,0,0.75)', color: '#fff', fontSize: 11, fontWeight: 700 }}
      />
      <Tooltip title="Remove stream">
        <IconButton size="small" onClick={() => onRemove(index)}
          sx={{ position: 'absolute', top: 8, right: 8,
            bgcolor: 'rgba(0,0,0,0.75)', color: '#fff',
            '&:hover': { bgcolor: 'rgba(200,0,0,0.85)' } }}>
          <CloseIcon fontSize="small" />
        </IconButton>
      </Tooltip>
    </Box>
  );
}
const LAYOUTS = [
  { value: '1', label: '1 screen',  icon: <CropSquareIcon />, cols: 1, rows: 1, slots: 1, height: '74vh' },
  { value: '2', label: '2 screens', icon: <ViewStreamIcon />, cols: 2, rows: 1, slots: 2, height: '74vh' },
  { value: '4', label: '4 screens', icon: <GridViewIcon />,   cols: 2, rows: 2, slots: 4, height: '84vh' },
];
export default function LiveMatches() {
  const [slots, setSlots] = useState([null, null, null, null]);
  const [layout, setLayout] = useState('2');
  const cur = LAYOUTS.find(l => l.value === layout);
  const visible = slots.slice(0, cur.slots);
  const liveCount = visible.filter(Boolean).length;
  const addSlot = (i, id) => setSlots(s => { const n = [...s]; n[i] = id; return n; });
  const removeSlot = (i) => setSlots(s => { const n = [...s]; n[i] = null; return n; });
  const clearAll = () => setSlots([null, null, null, null]);
  return (
    <Box>
      <Box display="flex" alignItems="center" justifyContent="space-between" mb={2} flexWrap="wrap" gap={2}>
        <Box display="flex" alignItems="center" gap={1.5}>
          <LiveTvIcon color="error" sx={{ fontSize: 30 }} />
          <Typography variant="h5" fontWeight={700}>Live Matches</Typography>
          {liveCount > 0 && (
            <Chip size="small" color="error" label={liveCount + ' live'}
              sx={{ animation: 'lp 2s ease-in-out infinite' }} />
          )}
        </Box>
        <Box display="flex" alignItems="center" gap={2} flexWrap="wrap">
          <Typography variant="caption" color="text.secondary">Layout:</Typography>
          <ToggleButtonGroup value={layout} exclusive size="small"
            onChange={(_, v) => { if (v) setLayout(v); }}>
            {LAYOUTS.map(l => (
              <Tooltip key={l.value} title={l.label}>
                <ToggleButton value={l.value} sx={{ px: 1.5, gap: 0.5 }}>
                  {l.icon}
                  <Typography variant="caption">{l.value}</Typography>
                </ToggleButton>
              </Tooltip>
            ))}
          </ToggleButtonGroup>
          {liveCount > 0 && (
            <Button size="small" color="error" variant="outlined"
              startIcon={<CloseIcon />} onClick={clearAll}>
              Clear All
            </Button>
          )}
        </Box>
      </Box>
      <Divider sx={{ mb: 2 }} />
      <Box sx={{
        display: 'grid',
        gridTemplateColumns: 'repeat(' + cur.cols + ', 1fr)',
        gridTemplateRows: 'repeat(' + cur.rows + ', 1fr)',
        gap: 1.5,
        height: cur.height,
      }}>
        {visible.map((slot, i) =>
          slot
            ? <FilledSlot key={i} videoId={slot} index={i} onRemove={removeSlot} />
            : <EmptySlot key={i} index={i} onAdd={addSlot} />
        )}
      </Box>
      <Typography variant="caption" color="text.secondary" sx={{ mt: 1.5, display: 'block' }}>
        Tip: Paste URL then press Enter, or use the clipboard button.
        Supports: youtube.com/watch, youtu.be, youtube.com/live
      </Typography>
      <style>{'@keyframes lp { 0%,100%{opacity:1} 50%{opacity:.3} }'}</style>
    </Box>
  );
}
