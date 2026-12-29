import createCache from '@emotion/cache';
import { CacheProvider } from '@emotion/react';
import '@fontsource-variable/rubik';
import { CssBaseline, ThemeProvider, alpha, createTheme, useMediaQuery } from '@mui/material';
import rtlPlugin from '@mui/stylis-plugin-rtl';
import { LocalizationProvider } from '@mui/x-date-pickers';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { heIL, ruRU } from '@mui/x-date-pickers/locales';
import dayjs from 'dayjs';
import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { prefixer } from 'stylis';
import './format'; // loads the date languages before the first screen
import { dirOf, useLang } from './i18n';

const rtlCache = createCache({ key: 'rtl', stylisPlugins: [prefixer, rtlPlugin] });
const ltrCache = createCache({ key: 'ltr', stylisPlugins: [prefixer] });
const MODE_KEY = 'zoheret.mode';

/** Material 3 look: clear blue for the brand, warm yellow for the glow, soft tonal surfaces. */
function buildTheme(direction: 'rtl' | 'ltr', dark: boolean) {
  const primary = dark ? '#9ecaff' : '#0061a4';
  return createTheme({
    direction,
    palette: dark
      ? {
          mode: 'dark',
          primary: { main: primary, contrastText: '#003258' },
          secondary: { main: '#ffd166', contrastText: '#3d2f00' },
          success: { main: '#8ad69a', contrastText: '#00391a' },
          warning: { main: '#ffcf70' },
          background: { default: '#0f1419', paper: '#182028' },
          divider: '#33404d',
        }
      : {
          mode: 'light',
          primary: { main: primary, contrastText: '#ffffff' },
          secondary: { main: '#7a5900', contrastText: '#ffffff' },
          success: { main: '#1a6d38', contrastText: '#ffffff' },
          warning: { main: '#8f5a00' },
          background: { default: '#f6faff', paper: '#ffffff' },
          divider: '#d3dfea',
          text: { primary: '#171c22', secondary: '#4d5b69' },
        },
    shape: { borderRadius: 12 },
    typography: {
      fontFamily: '"Rubik Variable", "Segoe UI", Arial, sans-serif',
      button: { textTransform: 'none', fontWeight: 500 },
      h3: { fontWeight: 700, letterSpacing: '-0.02em' },
      h5: { fontWeight: 600 },
      h6: { fontWeight: 600, fontSize: '1.1rem' },
    },
    components: {
      MuiCssBaseline: {
        styleOverrides: {
          body: { transition: 'background-color .25s' },
          '@media (prefers-reduced-motion: reduce)': {
            '*, *::before, *::after': { animation: 'none !important', transition: 'none !important', scrollBehavior: 'auto !important' },
          },
        },
      },
      MuiButton: {
        defaultProps: { disableElevation: true },
        styleOverrides: { root: { borderRadius: 24, paddingInline: 22 }, sizeLarge: { minHeight: 50, fontSize: '1.02rem' } },
      },
      MuiTextField: { defaultProps: { fullWidth: true } },
      MuiPaper: { defaultProps: { elevation: 0 }, styleOverrides: { root: { backgroundImage: 'none' } } },
      MuiCard: { defaultProps: { variant: 'outlined' }, styleOverrides: { root: { borderRadius: 20 } } },
      MuiDialog: { styleOverrides: { paper: { borderRadius: 24 }, paperFullScreen: { borderRadius: 0 } } },
      MuiChip: { styleOverrides: { root: { borderRadius: 10 } } },
      MuiToggleButton: {
        styleOverrides: {
          root: {
            textTransform: 'none',
            borderRadius: 24,
            '&.Mui-selected': { backgroundColor: alpha(primary, 0.16), color: primary },
          },
        },
      },
      MuiTab: { styleOverrides: { root: { minHeight: 56 } } },
    },
  });
}

const ModeContext = createContext({ dark: false, toggle: () => {} });
export const useMode = () => useContext(ModeContext);

export function AppTheme({ children }: { children: ReactNode }) {
  const lang = useLang();
  const direction = dirOf(lang);
  const systemDark = useMediaQuery('(prefers-color-scheme: dark)', { noSsr: true });
  const [chosen, setChosen] = useState(() => localStorage.getItem(MODE_KEY));
  const dark = chosen ? chosen === 'dark' : systemDark;
  const theme = useMemo(() => buildTheme(direction, dark), [direction, dark]);
  const mode = useMemo(
    () => ({
      dark,
      toggle: () => {
        const next = dark ? 'light' : 'dark';
        localStorage.setItem(MODE_KEY, next);
        setChosen(next);
      },
    }),
    [dark],
  );

  // Dates created while rendering use the global locale, so it is set before the children render
  dayjs.locale(lang);

  useEffect(() => {
    document.documentElement.dir = direction;
    document.documentElement.lang = lang;
    document.title = { he: 'להזמין ניקיון', ru: 'Заказать уборку', en: 'Order a Clean' }[lang];
  }, [direction, lang]);
  useEffect(() => {
    document.documentElement.style.colorScheme = dark ? 'dark' : 'light';
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', dark ? '#0f1419' : '#0061a4');
  }, [dark]);

  const pickerTexts = { he: heIL, ru: ruRU, en: undefined }[lang]?.components.MuiLocalizationProvider.defaultProps.localeText;
  return (
    <ModeContext.Provider value={mode}>
      <CacheProvider value={direction === 'rtl' ? rtlCache : ltrCache}>
        <ThemeProvider theme={theme}>
          <CssBaseline />
          <LocalizationProvider dateAdapter={AdapterDayjs} adapterLocale={lang} localeText={pickerTexts}>
            {children}
          </LocalizationProvider>
        </ThemeProvider>
      </CacheProvider>
    </ModeContext.Provider>
  );
}
