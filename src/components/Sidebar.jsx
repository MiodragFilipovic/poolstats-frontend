import { Link, useLocation } from 'react-router-dom';
import {
  Box, List, ListItem, ListItemButton, ListItemIcon, ListItemText,
  Typography, Divider, IconButton, Tooltip,
} from '@mui/material';
import DashboardIcon from '@mui/icons-material/Dashboard';
import GroupIcon from '@mui/icons-material/Group';
import HomeWorkIcon from '@mui/icons-material/HomeWork';
import EmojiEventsIcon from '@mui/icons-material/EmojiEvents';
import SyncIcon from '@mui/icons-material/Sync';
import DarkModeIcon from '@mui/icons-material/DarkMode';
import LightModeIcon from '@mui/icons-material/LightMode';
import LiveTvIcon from '@mui/icons-material/LiveTv';
import SportsIcon from '@mui/icons-material/Sports';
import { useThemeMode } from '../context/ThemeContext';
import { useTheme } from '@mui/material/styles';

const NAV = [
  { to: '/', label: 'Dashboard', icon: <DashboardIcon fontSize="small" /> },
  { to: '/clubs', label: 'Clubs', icon: <HomeWorkIcon fontSize="small" /> },
  { to: '/players', label: 'Players', icon: <GroupIcon fontSize="small" /> },
  { to: '/tournaments', label: 'Tournaments', icon: <EmojiEventsIcon fontSize="small" /> },
  { to: '/live', label: 'Live Matches', icon: <LiveTvIcon fontSize="small" /> },
  { to: '/sync', label: 'Sync Panel', icon: <SyncIcon fontSize="small" /> },
];

export default function Sidebar() {
  const { pathname } = useLocation();
  const { mode, toggleTheme } = useThemeMode();
  const theme = useTheme();
  const sidebarBg = theme.custom.background.sidebar;

  return (
    <Box sx={{
      width: 220, minHeight: '100vh', bgcolor: sidebarBg,
      display: 'flex', flexDirection: 'column',
      position: 'fixed', top: 0, left: 0, zIndex: 100,
      borderRight: `1px solid ${theme.palette.divider}`,
    }}>
      {/* Logo */}
      <Box sx={{ px: 2.5, py: 3 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <SportsIcon sx={{ color: 'primary.main', fontSize: 28 }} />
          <Typography fontWeight={700} fontSize={18} color="primary.main">PoolStats</Typography>
        </Box>
        <Typography variant="caption" color="text.secondary" sx={{ mt: 0.5, display: 'block' }}>
          Billiards Statistics
        </Typography>
      </Box>

      <Divider />

      {/* Navigation */}
      <List sx={{ flex: 1, px: 1, py: 1 }}>
        {NAV.map(({ to, label, icon }) => {
          const active = pathname === to || (to !== '/' && pathname.startsWith(to));
          return (
            <ListItem key={to} disablePadding sx={{ mb: 0.5 }}>
              <ListItemButton
                component={Link} to={to}
                selected={active}
                sx={{
                  borderRadius: 2,
                  '&.Mui-selected': {
                    bgcolor: 'primary.main',
                    color: '#fff',
                    '& .MuiListItemIcon-root': { color: '#fff' },
                    '&:hover': { bgcolor: 'primary.dark' },
                  },
                }}
              >
                <ListItemIcon sx={{ minWidth: 36, color: active ? '#fff' : 'text.secondary' }}>
                  {icon}
                </ListItemIcon>
                <ListItemText primary={label} primaryTypographyProps={{ fontSize: 14, fontWeight: active ? 600 : 400 }} />
              </ListItemButton>
            </ListItem>
          );
        })}
      </List>

      <Divider />

      {/* Theme toggle */}
      <Box sx={{ p: 2, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <Typography variant="caption" color="text.secondary">
          {mode === 'dark' ? 'Dark mode' : 'Light mode'}
        </Typography>
        <Tooltip title={`Switch to ${mode === 'dark' ? 'light' : 'dark'} mode`}>
          <IconButton onClick={toggleTheme} size="small" color="primary">
            {mode === 'dark' ? <LightModeIcon fontSize="small" /> : <DarkModeIcon fontSize="small" />}
          </IconButton>
        </Tooltip>
      </Box>
    </Box>
  );
}

