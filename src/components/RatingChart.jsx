import { useMemo } from 'react';
import {
  ResponsiveContainer, LineChart, Line, XAxis, YAxis, CartesianGrid,
  Tooltip, ReferenceArea, ReferenceLine, Dot,
} from 'recharts';
import { Box, Typography, Paper } from '@mui/material';
import TrendingUpIcon   from '@mui/icons-material/TrendingUp';
import TrendingDownIcon from '@mui/icons-material/TrendingDown';

// ── Rating categories (from the image) ───────────────────────────────────────
const CATEGORIES = [
  { label: 'A***', min: 700, max: 9999, fill: 'rgba(15,15,15,0.65)',   textColor: '#fff' },
  { label: 'A**',  min: 672, max: 699,  fill: 'rgba(30,30,30,0.65)',   textColor: '#eee' },
  { label: 'A*',   min: 645, max: 671,  fill: 'rgba(50,50,50,0.65)',   textColor: '#ddd' },
  { label: 'B***', min: 618, max: 644,  fill: 'rgba(160,20,20,0.55)',  textColor: '#fdd' },
  { label: 'B**',  min: 590, max: 617,  fill: 'rgba(190,40,40,0.55)',  textColor: '#fdd' },
  { label: 'B*',   min: 563, max: 589,  fill: 'rgba(210,65,65,0.55)',  textColor: '#fee' },
  { label: 'C***', min: 536, max: 562,  fill: 'rgba(25,90,170,0.55)',  textColor: '#ddf' },
  { label: 'C**',  min: 509, max: 535,  fill: 'rgba(40,115,200,0.55)', textColor: '#ddf' },
  { label: 'C*',   min: 481, max: 508,  fill: 'rgba(65,140,220,0.55)', textColor: '#eef' },
  { label: 'D***', min: 454, max: 480,  fill: 'rgba(180,155,10,0.55)', textColor: '#ffd' },
  { label: 'D**',  min: 427, max: 453,  fill: 'rgba(200,175,20,0.55)', textColor: '#ffd' },
  { label: 'D*',   min: 0,   max: 426,  fill: 'rgba(215,195,40,0.55)', textColor: '#554400' },
];

function getCategory(rating) {
  return CATEGORIES.find(c => rating >= c.min && rating <= c.max) ?? CATEGORIES[CATEGORIES.length - 1];
}

// ── Custom Tooltip ────────────────────────────────────────────────────────────
function CustomTooltip({ active, payload }) {
  if (!active || !payload?.length) return null;
  const d = payload[0].payload;
  const cat = getCategory(d.rating);
  const up  = d.change >= 0;

  return (
    <Paper elevation={4} sx={{ p: 1.5, minWidth: 210, fontSize: 13, border: '1px solid', borderColor: 'divider' }}>
      <Typography fontWeight={700} fontSize={13} mb={0.5} noWrap>{d.tournamentName}</Typography>
      {d.date && (
        <Typography variant="caption" color="text.secondary" display="block" mb={0.5}>
          📅 {d.date}
        </Typography>
      )}
      <Box display="flex" alignItems="center" gap={1} mt={0.5}>
        <Typography fontSize={13}><b>Rating:</b> {d.rating.toFixed(2)}</Typography>
        <Box
          sx={{ px: 1, py: 0.2, borderRadius: 1, fontSize: 11, fontWeight: 700,
            bgcolor: cat.fill, color: cat.textColor, border: '1px solid rgba(255,255,255,0.2)' }}>
          {cat.label}
        </Box>
      </Box>
      <Box display="flex" alignItems="center" gap={0.5} mt={0.25}
        sx={{ color: up ? 'success.main' : 'error.main', fontWeight: 600, fontSize: 13 }}>
        {up ? <TrendingUpIcon fontSize="small" /> : <TrendingDownIcon fontSize="small" />}
        {d.change != null ? `${up ? '+' : ''}${d.change.toFixed(2)}` : '—'}
      </Box>
    </Paper>
  );
}

// ── Custom Dot – colour changes with category ────────────────────────────────
function CategoryDot(props) {
  const { cx, cy, payload } = props;
  const cat = getCategory(payload.rating);
  // extract just the hue colour (strip alpha)
  const solidColor = cat.fill.replace(/[\d.]+\)$/, '1)');
  return <circle cx={cx} cy={cy} r={4} stroke="#fff" strokeWidth={1.5} fill={solidColor} />;
}

// ── Main Component ────────────────────────────────────────────────────────────
export default function RatingChart({ stats }) {
  const data = useMemo(() => {
    if (!stats || stats.length === 0) return [];

    // Deduplicate: one entry per tournament_id (keep first occurrence)
    const uniqueMap = new Map();
    for (const s of stats) {
      const key = s.tournament?.id ?? s.id;
      if (!uniqueMap.has(key)) uniqueMap.set(key, s);
    }

    return Array.from(uniqueMap.values())
      .filter(s => s.finalRating != null)
      .sort((a, b) => {
        const da = a.tournament?.date ?? '';
        const db = b.tournament?.date ?? '';
        if (da && db) return da < db ? -1 : da > db ? 1 : 0;
        return (a.tournament?.id ?? 0) - (b.tournament?.id ?? 0);
      })
      .map(s => ({
        rating:         s.finalRating,
        change:         s.ratingChange,
        tournamentName: s.tournament?.name ?? '—',
        date:           s.tournament?.date
          ? new Date(s.tournament.date).toLocaleDateString('sr-RS', { day: '2-digit', month: 'short', year: 'numeric' })
          : null,
        // Include day so every tournament gets a unique X position
        label: s.tournament?.date
          ? new Date(s.tournament.date).toLocaleDateString('sr-RS', { day: '2-digit', month: 'short' })
          : `#${s.tournament?.id ?? '?'}`,
      }));
  }, [stats]);

  if (data.length === 0) {
    return (
      <Box p={4} textAlign="center">
        <Typography color="text.secondary">No rating history available yet.</Typography>
      </Box>
    );
  }

  const ratings  = data.map(d => d.rating);
  const minR     = Math.min(...ratings);
  const maxR     = Math.max(...ratings);
  const padding  = 20;

  // Show only categories that overlap the player's range (+ 1 tier buffer)
  const yMin = Math.max(0,    minR - padding);
  const yMax = Math.min(9999, maxR + padding);

  // Visible categories (those that overlap [yMin, yMax])
  const visibleCats = CATEGORIES.filter(c => c.max >= yMin && c.min <= yMax);

  // Boundaries between categories (for subtle reference lines)
  const boundaries = [...new Set(visibleCats.flatMap(c => [c.min, Math.min(c.max + 1, 9999)]))].filter(
    v => v > yMin && v < yMax
  );

  return (
    <Box>
      <Typography fontWeight={600} fontSize={14} mb={1} color="text.secondary">
        Rating History ({data.length} tournaments)
      </Typography>
      <ResponsiveContainer width="100%" height={340}>
        <LineChart data={data} margin={{ top: 8, right: 24, left: 0, bottom: 40 }}>

          {/* ── Category background bands ── */}
          {visibleCats.map(cat => (
            <ReferenceArea
              key={cat.label}
              y1={Math.max(cat.min, yMin)}
              y2={Math.min(cat.max === 9999 ? yMax : cat.max, yMax)}
              fill={cat.fill}
              fillOpacity={1}
              label={{
                value: cat.label,
                position: 'insideLeft',
                offset: 6,
                fontSize: 10,
                fontWeight: 700,
                fill: cat.textColor,
                opacity: 0.85,
              }}
            />
          ))}

          {/* ── Subtle lines at category boundaries ── */}
          {boundaries.map(v => (
            <ReferenceLine key={v} y={v} stroke="rgba(255,255,255,0.25)" strokeDasharray="4 3" />
          ))}

          <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.08)" vertical={false} />

          <XAxis
            dataKey="label"
            tick={{ fontSize: 10, fill: '#aaa' }}
            angle={-45}
            textAnchor="end"
            interval={data.length > 30 ? Math.floor(data.length / 15) : 0}
            tickLine={false}
            axisLine={{ stroke: 'rgba(255,255,255,0.15)' }}
          />
          <YAxis
            domain={[yMin, yMax]}
            tick={{ fontSize: 11, fill: '#aaa' }}
            tickLine={false}
            axisLine={false}
            width={52}
            tickFormatter={v => v.toFixed(0)}
          />

          <Tooltip content={CustomTooltip} cursor={{ stroke: 'rgba(255,255,255,0.3)', strokeWidth: 1 }} />

          <Line
            type="monotone"
            dataKey="rating"
            stroke="#60a5fa"
            strokeWidth={2.5}
            dot={CategoryDot}
            activeDot={{ r: 6, stroke: '#fff', strokeWidth: 2 }}
            isAnimationActive={data.length < 200}
          />
        </LineChart>
      </ResponsiveContainer>
    </Box>
  );
}

