import { createTheme } from '@mui/material/styles';

export const darkPalette = {
  background: {
    default: '#0f1117',
    paper: '#1a1f2e',
    card: '#1a1f2e',
    sidebar: '#141824',
    tableHead: '#141824',
    input: '#1a1f2e',
  },
  border: '#2d3447',
  primary: { main: '#4f9cf9', light: '#7ab5fb', dark: '#2b7de8' },
  secondary: { main: '#a78bfa' },
  success: { main: '#34d399' },
  error: { main: '#f87171' },
  warning: { main: '#f59e0b' },
  info: { main: '#4f9cf9' },
  text: {
    primary: '#e5e7eb',
    secondary: '#9ca3af',
    muted: '#6b7280',
    link: '#4f9cf9',
  },
};

const darkTheme = createTheme({
  palette: {
    mode: 'dark',
    background: { default: darkPalette.background.default, paper: darkPalette.background.paper },
    primary: darkPalette.primary,
    secondary: darkPalette.secondary,
    success: darkPalette.success,
    error: darkPalette.error,
    warning: darkPalette.warning,
    info: darkPalette.info,
    text: { primary: darkPalette.text.primary, secondary: darkPalette.text.secondary },
    divider: darkPalette.border,
  },
  components: {
    MuiPaper: { styleOverrides: { root: { backgroundImage: 'none', border: `1px solid ${darkPalette.border}` } } },
    MuiTableCell: { styleOverrides: { root: { borderColor: darkPalette.border }, head: { background: darkPalette.background.tableHead, color: darkPalette.text.muted, fontWeight: 500 } } },
    MuiInputBase: { styleOverrides: { root: { background: darkPalette.background.input } } },
    MuiOutlinedInput: { styleOverrides: { notchedOutline: { borderColor: darkPalette.border } } },
  },
  custom: darkPalette,
});

export default darkTheme;

