import { createTheme } from '@mui/material/styles';

export const lightPalette = {
  background: {
    default: '#f1f5f9',
    paper: '#ffffff',
    card: '#ffffff',
    sidebar: '#1e293b',
    tableHead: '#f8fafc',
    input: '#ffffff',
  },
  border: '#e2e8f0',
  primary: { main: '#2563eb', light: '#3b82f6', dark: '#1d4ed8' },
  secondary: { main: '#7c3aed' },
  success: { main: '#059669' },
  error: { main: '#dc2626' },
  warning: { main: '#d97706' },
  info: { main: '#2563eb' },
  text: {
    primary: '#0f172a',
    secondary: '#475569',
    muted: '#94a3b8',
    link: '#2563eb',
  },
};

const lightTheme = createTheme({
  palette: {
    mode: 'light',
    background: { default: lightPalette.background.default, paper: lightPalette.background.paper },
    primary: lightPalette.primary,
    secondary: lightPalette.secondary,
    success: lightPalette.success,
    error: lightPalette.error,
    warning: lightPalette.warning,
    info: lightPalette.info,
    text: { primary: lightPalette.text.primary, secondary: lightPalette.text.secondary },
    divider: lightPalette.border,
  },
  components: {
    MuiPaper: { styleOverrides: { root: { backgroundImage: 'none', border: `1px solid ${lightPalette.border}` } } },
    MuiTableCell: { styleOverrides: { root: { borderColor: lightPalette.border }, head: { background: lightPalette.background.tableHead, color: lightPalette.text.muted, fontWeight: 500 } } },
    MuiInputBase: { styleOverrides: { root: { background: lightPalette.background.input } } },
    MuiOutlinedInput: { styleOverrides: { notchedOutline: { borderColor: lightPalette.border } } },
  },
  custom: lightPalette,
});

export default lightTheme;

