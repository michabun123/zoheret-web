import AccountCircleRoundedIcon from '@mui/icons-material/AccountCircleRounded';
import CalendarMonthRoundedIcon from '@mui/icons-material/CalendarMonthRounded';
import CheckRoundedIcon from '@mui/icons-material/CheckRounded';
import DarkModeRoundedIcon from '@mui/icons-material/DarkModeRounded';
import EventAvailableRoundedIcon from '@mui/icons-material/EventAvailableRounded';
import HomeRoundedIcon from '@mui/icons-material/HomeRounded';
import KeyboardArrowDownRoundedIcon from '@mui/icons-material/KeyboardArrowDownRounded';
import KeyboardArrowUpRoundedIcon from '@mui/icons-material/KeyboardArrowUpRounded';
import LightModeRoundedIcon from '@mui/icons-material/LightModeRounded';
import LoginRoundedIcon from '@mui/icons-material/LoginRounded';
import LogoutRoundedIcon from '@mui/icons-material/LogoutRounded';
import NotificationsRoundedIcon from '@mui/icons-material/NotificationsRounded';
import SearchRoundedIcon from '@mui/icons-material/SearchRounded';
import { AppBar, Badge, BottomNavigation, BottomNavigationAction, Box, Button, Container, Fab, IconButton, ListItemIcon, ListItemText, Menu, MenuItem, Paper, Stack, Tooltip, Typography, Zoom, alpha, useMediaQuery, useTheme } from '@mui/material';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { api, toUpperLang } from '../api';
import { useAuth } from '../auth';
import { UI_LANGS, setLang, useLang } from '../i18n';
import { useMode } from '../theme';
import type { UiLang } from '../types';
import { Logo } from './Brand';
import { Flag } from './Flag';
import { AddressReminder } from './AddressNeeded';
import { RatingReminder } from './Stars';
import { useToast } from './Toast';

interface ScrollState { compact: boolean; canUp: boolean; canDown: boolean }

/** Compact after scrolling down, full again after scrolling up; also tells whether there is more above or below. */
function useScrollState(): ScrollState {
  const [state, setState] = useState<ScrollState>({ compact: false, canUp: false, canDown: false });
  useEffect(() => {
    let last = window.scrollY;
    const update = () => {
      const y = window.scrollY;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      setState((s) => {
        // Small movements are ignored, so the header does not flicker
        const compact = y < 24 ? false : Math.abs(y - last) < 8 ? s.compact : y > last;
        const next = { compact, canUp: y > 240, canDown: max > 400 && y < max - 160 };
        return next.compact === s.compact && next.canUp === s.canUp && next.canDown === s.canDown ? s : next;
      });
      if (Math.abs(y - last) >= 8) last = y;
    };
    update();
    window.addEventListener('scroll', update, { passive: true });
    const size = new ResizeObserver(update);
    size.observe(document.body);
    return () => { window.removeEventListener('scroll', update); size.disconnect(); };
  }, []);
  return state;
}

function useUnread() {
  const { user } = useAuth();
  const { t } = useTranslation();
  const toast = useToast();
  const queries = useQueryClient();
  const { data } = useQuery({ queryKey: ['unread'], queryFn: api.unread, enabled: !!user, refetchInterval: 20_000 });
  const unread = user ? (data?.unread ?? 0) : 0;
  const before = useRef<number | null>(null);
  useEffect(() => {
    if (!data) { before.current = null; return; }
    if (before.current !== null && data.unread > before.current) {
      toast.ok(t('notif.fresh'));
      for (const key of ['bookings', 'notifications', 'calendar']) void queries.invalidateQueries({ queryKey: [key] });
    }
    before.current = data.unread;
  }, [data, queries, t, toast]);
  return unread;
}

export function Layout({ children }: { children: ReactNode }) {
  const { t } = useTranslation();
  const { user, signOut, setUser } = useAuth();
  const { dark, toggle } = useMode();
  const lang = useLang();
  const theme = useTheme();
  const wide = useMediaQuery(theme.breakpoints.up('md'));
  const roomy = useMediaQuery(theme.breakpoints.up('lg'));
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const unread = useUnread();
  const { compact, canUp, canDown } = useScrollState();
  const [langAnchor, setLangAnchor] = useState<HTMLElement | null>(null);

  const chooseLang = (next: UiLang) => {
    setLang(next);
    setLangAnchor(null);
    // Phone notifications are written by the server, so it needs to know the language too
    if (user) api.updateMe({ name: user.name, whatsapp: user.whatsapp, uiLanguage: toUpperLang(next) }).then(setUser).catch(() => {});
  };

  const links = [
    { to: '/', label: t('nav.home'), icon: <HomeRoundedIcon /> },
    ...(user?.role === 'CLEANER'
      ? [{ to: '/calendar', label: t('nav.calendar'), icon: <CalendarMonthRoundedIcon /> }]
      : [{ to: '/search', label: t('nav.search'), icon: <SearchRoundedIcon /> }]),
    ...(user
      ? [
          { to: '/bookings', label: t(user.role === 'CLEANER' ? 'nav.requests' : 'nav.bookings'), icon: <EventAvailableRoundedIcon /> },
          { to: '/profile', label: t('nav.profileShort'), icon: <AccountCircleRoundedIcon /> },
        ]
      : [{ to: '/login', label: t('nav.login'), icon: <LoginRoundedIcon /> }]),
  ];
  const active = links.find((l) => (l.to === '/' ? pathname === '/' : pathname.startsWith(l.to)))?.to ?? false;
  const scrollTo = (top: number) => window.scrollTo({ top, behavior: 'smooth' });

  return (
    <Box sx={{ minHeight: '100dvh', pb: { xs: 'calc(88px + env(safe-area-inset-bottom))', md: 6 } }}>
      {/* Constant space for the fixed header: the page must not move when the header shrinks, or the scroll logic reacts to itself */}
      <Box aria-hidden sx={{ height: `calc(${roomy ? 77 : 95}px + env(safe-area-inset-top))` }} />
      <AppBar position="fixed" color="transparent" elevation={0} sx={{
        backdropFilter: 'blur(14px)', bgcolor: (th) => alpha(th.palette.background.paper, 0.86), borderBottom: 1, borderColor: 'divider', color: 'text.primary',
        boxShadow: compact ? '0 4px 18px rgba(0,30,60,.12)' : 'none', transition: 'box-shadow .25s', pt: 'env(safe-area-inset-top)',
      }}>
        <Container maxWidth="lg">
          <Stack direction="row" spacing={{ xs: 0.25, sm: 1 }} sx={{ alignItems: 'center', height: compact ? 54 : 76, transition: 'height .28s cubic-bezier(.2,0,0,1)' }}>
            <Stack component={Link} to="/" direction="row" spacing={{ xs: 0.75, sm: 1.25 }} sx={{ alignItems: 'center', color: 'inherit', textDecoration: 'none', flex: { xs: 1, md: 'none' }, minWidth: 0 }}>
              <Box sx={{ transform: compact ? 'scale(.8)' : 'none', transition: 'transform .28s' }}><Logo height={wide ? 66 : 54} /></Box>
              <Box sx={{ minWidth: 0 }}>
                <Typography sx={{ fontWeight: 700, fontSize: 'clamp(.9rem, calc(9vw - 14.4px), 1.3rem)', lineHeight: 1.12, maxWidth: { md: 110, lg: 'none' }, textWrap: 'balance' }}>{t('brand')}</Typography>
                {roomy && <Typography variant="caption" color="text.secondary" sx={{ display: 'block', overflow: 'hidden', lineHeight: 1.25, maxWidth: 240, textWrap: 'balance', maxHeight: compact ? 0 : 32, opacity: compact ? 0 : 1, transition: 'all .28s' }}>{t('tagline')}</Typography>}
              </Box>
            </Stack>
            {wide && (
              <Stack component="nav" direction="row" spacing={0.5} sx={{ flex: 1, justifyContent: 'center' }}>
                {links.map((l) => (
                  <Button key={l.to} component={Link} to={l.to} startIcon={l.icon} color={active === l.to ? 'primary' : 'inherit'} aria-current={active === l.to ? 'page' : undefined}
                    sx={{ px: roomy ? undefined : 1.25, whiteSpace: 'nowrap', bgcolor: active === l.to ? (th) => alpha(th.palette.primary.main, 0.12) : undefined }}>{l.label}</Button>
                ))}
              </Stack>
            )}
            <Tooltip title={t('nav.language')}>
              <IconButton onClick={(e) => setLangAnchor(e.currentTarget)} aria-label={t('nav.language')} aria-haspopup="menu"><Flag of={lang} /></IconButton>
            </Tooltip>
            <Tooltip title={t(dark ? 'nav.light' : 'nav.dark')}>
              <IconButton onClick={toggle} aria-label={t(dark ? 'nav.light' : 'nav.dark')}>{dark ? <LightModeRoundedIcon sx={{ color: 'secondary.main' }} /> : <DarkModeRoundedIcon />}</IconButton>
            </Tooltip>
            {user && (
              <>
                <Tooltip title={t('nav.notifications')}>
                  <IconButton component={Link} to="/notifications" aria-label={`${t('nav.notifications')} ${unread || ''}`}>
                    <Badge badgeContent={unread} color="error"><NotificationsRoundedIcon /></Badge>
                  </IconButton>
                </Tooltip>
                <Tooltip title={t('nav.logout')}>
                  <IconButton aria-label={t('nav.logout')} onClick={() => { navigate('/'); void signOut(); }}><LogoutRoundedIcon sx={{ transform: theme.direction === 'rtl' ? 'scaleX(-1)' : undefined }} /></IconButton>
                </Tooltip>
              </>
            )}
          </Stack>
          {/* The motto is too long to sit beside the buttons on small screens, so it gets its own line there */}
          {!roomy && <Typography variant="caption" color="text.secondary" sx={{ display: 'block', overflow: 'hidden', lineHeight: '18px', mt: compact ? 0 : -0.75, height: compact ? 0 : 24, opacity: compact ? 0 : 1, transition: 'all .28s cubic-bezier(.2,0,0,1)' }}>{t('tagline')}</Typography>}
        </Container>
      </AppBar>

      <Menu anchorEl={langAnchor} open={!!langAnchor} onClose={() => setLangAnchor(null)}>
        {UI_LANGS.map((l) => (
          <MenuItem key={l.code} selected={l.code === lang} onClick={() => chooseLang(l.code)} lang={l.code}>
            <ListItemIcon><Flag of={l.code} width={27} /></ListItemIcon>
            <ListItemText>{l.label}</ListItemText>
            <CheckRoundedIcon color="primary" sx={{ marginInlineStart: 2, visibility: l.code === lang ? 'visible' : 'hidden' }} />
          </MenuItem>
        ))}
      </Menu>

      <Container component="main" maxWidth="lg" sx={{ pt: { xs: 2.5, md: 4 } }}><AddressReminder /><RatingReminder />{children}</Container>

      <Stack spacing={1} sx={{ position: 'fixed', insetInlineEnd: 16, bottom: { xs: 'calc(80px + env(safe-area-inset-bottom))', md: 24 }, zIndex: 1050 }}>
        <Zoom in={canUp} unmountOnExit>
          <Fab size="small" color="primary" aria-label={t('nav.up')} onClick={() => scrollTo(0)}><KeyboardArrowUpRoundedIcon /></Fab>
        </Zoom>
        <Zoom in={canDown} unmountOnExit>
          <Fab size="small" color="primary" aria-label={t('nav.down')} onClick={() => scrollTo(document.documentElement.scrollHeight)}><KeyboardArrowDownRoundedIcon /></Fab>
        </Zoom>
      </Stack>

      {!wide && (
        <Paper component="nav" sx={{ position: 'fixed', insetInline: 0, bottom: 0, zIndex: 1100, borderTop: 1, borderColor: 'divider', borderRadius: 0, pb: 'env(safe-area-inset-bottom)' }}>
          <BottomNavigation showLabels value={active} sx={{ height: 64, bgcolor: 'transparent' }}>
            {links.map((l) => <BottomNavigationAction key={l.to} component={Link} to={l.to} value={l.to} label={l.label} icon={l.icon} />)}
          </BottomNavigation>
        </Paper>
      )}
    </Box>
  );
}
