'use client';

import { createTheme } from '@mui/material/styles';

const FONT_FAMILY = '"Archivo Variable", system-ui, sans-serif';

/** Amarelo das etiquetas de preço de gôndola. É usado só em preços, para eles saltarem aos olhos. */
export const PRICE_TAG_YELLOW = '#FFD63D';

export const theme = createTheme({
  palette: {
    primary: { main: '#17603F', dark: '#0F4630', light: '#DDEEE4', contrastText: '#FFFFFF' },
    error: { main: '#B3261E' },
    warning: { main: '#8A5300' },
    background: { default: '#F1F4F1', paper: '#FFFFFF' },
    text: { primary: '#15231C', secondary: '#526159' },
    divider: '#DCE3DE',
  },
  shape: { borderRadius: 10 },
  typography: {
    fontFamily: FONT_FAMILY,
    h1: {
      fontSize: 'clamp(1.75rem, 1.4rem + 1.6vw, 2.5rem)',
      fontWeight: 750,
      lineHeight: 1.1,
      letterSpacing: '-0.025em',
    },
    h2: { fontSize: '1.25rem', fontWeight: 700, lineHeight: 1.25, letterSpacing: '-0.01em' },
    h3: { fontSize: '1rem', fontWeight: 650, lineHeight: 1.3 },
    button: { textTransform: 'none', fontWeight: 650 },
  },
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        body: { fontVariantNumeric: 'tabular-nums' },
        '@media (prefers-reduced-motion: reduce)': {
          '*, *::before, *::after': {
            animationDuration: '0.01ms !important',
            transitionDuration: '0.01ms !important',
          },
        },
      },
    },
    MuiButton: {
      defaultProps: { disableElevation: true },
      styleOverrides: {
        root: { minHeight: 44, '&:active': { transform: 'scale(0.98)' } },
      },
    },
    MuiPaper: { defaultProps: { elevation: 0 } },
  },
});
