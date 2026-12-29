import EventAvailableRoundedIcon from '@mui/icons-material/EventAvailableRounded';
import HandshakeRoundedIcon from '@mui/icons-material/HandshakeRounded';
import LocationOnRoundedIcon from '@mui/icons-material/LocationOnRounded';
import LoginRoundedIcon from '@mui/icons-material/LoginRounded';
import LockRoundedIcon from '@mui/icons-material/LockRounded';
import NotificationsActiveRoundedIcon from '@mui/icons-material/NotificationsActiveRounded';
import PaymentsRoundedIcon from '@mui/icons-material/PaymentsRounded';
import PersonAddRoundedIcon from '@mui/icons-material/PersonAddRounded';
import SearchRoundedIcon from '@mui/icons-material/SearchRounded';
import SendRoundedIcon from '@mui/icons-material/SendRounded';
import TranslateRoundedIcon from '@mui/icons-material/TranslateRounded';
import { Box, Button, Card, CardActionArea, Stack, ToggleButton, ToggleButtonGroup, Typography, alpha } from '@mui/material';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { useAuth } from '../auth';
import cleanerPicture from '../assets/cleaner.webp';
import clientPicture from '../assets/client.webp';
import { HeroArt } from '../components/Brand';
import { IconBadge } from '../components/ui';
import type { Role } from '../types';

/** Where everyone starts: a picture opens registration, the button below opens sign-in. */
function Welcome() {
  const { t } = useTranslation();
  return (
    <Stack component="section" sx={{
      alignItems: 'center', textAlign: 'center', borderRadius: '32px', p: { xs: 2, sm: 4, md: 5 },
      background: (th) => `linear-gradient(135deg, ${alpha(th.palette.primary.main, 0.16)}, ${alpha('#ffc93c', th.palette.mode === 'dark' ? 0.1 : 0.24)})`,
    }}>
      <Typography variant="h3" component="h1" sx={{ fontSize: { xs: '1.7rem', sm: '2.4rem', md: '2.9rem' }, lineHeight: 1.15, textWrap: 'balance' }}>{t('home.title')}</Typography>
      <Typography sx={{ mt: 1.5, mb: 2.5, fontSize: { xs: '1.05rem', md: '1.2rem' } }}>{t('home.who')}</Typography>
      <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: { xs: 1.5, sm: 3 }, width: '100%', maxWidth: 640 }}>
        {([['CLIENT', clientPicture, 'auth.iAmClient'], ['CLEANER', cleanerPicture, 'auth.iAmCleaner']] as const).map(([role, picture, label]) => (
          <Card key={role}>
            <CardActionArea component={Link} to={`/register?role=${role}`} sx={{ height: '100%', p: { xs: 1.5, sm: 3 }, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'flex-start' }}>
              <Box component="img" src={picture} alt="" sx={{ height: { xs: 125, sm: 200 }, maxWidth: '100%', objectFit: 'contain', mb: 1.5 }} />
              <Typography variant="h6" component="span" color="primary">{t(label)}</Typography>
              <Typography component="span" color="text.secondary">{t(`${label}Hint`)}</Typography>
            </CardActionArea>
          </Card>
        ))}
      </Box>
      <Typography sx={{ mt: 2.5, mb: 1 }}>{t('auth.haveAccount')}</Typography>
      <Button component={Link} to="/login" variant="contained" size="large" startIcon={<LoginRoundedIcon />} sx={{ width: '100%', maxWidth: 640 }}>{t('nav.login')}</Button>
      <Button component={Link} to="/search" startIcon={<SearchRoundedIcon />} sx={{ mt: 1.5 }}>{t('home.browse')}</Button>
    </Stack>
  );
}

export function HomePage() {
  const { t } = useTranslation();
  const { user } = useAuth();
  const [side, setSide] = useState<Role>(user?.role ?? 'CLIENT');
  const steps = side === 'CLIENT'
    ? [{ k: 'c1', icon: <SearchRoundedIcon /> }, { k: 'c2', icon: <SendRoundedIcon sx={{ transform: (th) => (th.direction === 'rtl' ? 'scaleX(-1)' : 'none') }} /> }, { k: 'c3', icon: <HandshakeRoundedIcon /> }]
    : [{ k: 'w1', icon: <PersonAddRoundedIcon /> }, { k: 'w2', icon: <NotificationsActiveRoundedIcon /> }, { k: 'w3', icon: <LocationOnRoundedIcon /> }];
  const facts = [
    { k: 'privacy', icon: <LockRoundedIcon /> },
    { k: 'price', icon: <PaymentsRoundedIcon /> },
    { k: 'lang', icon: <TranslateRoundedIcon /> },
  ];

  return (
    <Stack spacing={{ xs: 5, md: 8 }}>
      {!user && <Welcome />}
      {user && <Box sx={{
        display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1.1fr .9fr' }, gap: { xs: 2, md: 5 }, alignItems: 'center', borderRadius: '32px', p: { xs: 2.5, sm: 4, md: 6 },
        background: (th) => `linear-gradient(135deg, ${alpha(th.palette.primary.main, 0.16)}, ${alpha('#ffc93c', th.palette.mode === 'dark' ? 0.1 : 0.24)})`,
      }}>
        <Box>
          <Typography variant="h3" component="h1" sx={{ fontSize: { xs: '2.1rem', sm: '2.7rem', md: '3.3rem' }, lineHeight: 1.12, textWrap: 'balance' }}>{t('home.title')}</Typography>
          <Typography sx={{ mt: 2, mb: 3.5, fontSize: { xs: '1.05rem', md: '1.2rem' }, maxWidth: '34em' }} color="text.secondary">{t('home.subtitle')}</Typography>
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5}>
            {user.role === 'CLEANER' ? (
              <>
                <Button component={Link} to="/bookings" variant="contained" size="large" startIcon={<EventAvailableRoundedIcon />}>{t('nav.requests')}</Button>
                <Button component={Link} to="/calendar" variant="outlined" size="large">{t('nav.calendar')}</Button>
              </>
            ) : (
              <>
                <Button component={Link} to="/search" variant="contained" size="large" startIcon={<SearchRoundedIcon />}>{t('home.find')}</Button>
                <Button component={Link} to="/bookings" variant="outlined" size="large">{t('nav.bookings')}</Button>
              </>
            )}
          </Stack>
        </Box>
        <Box sx={{ maxWidth: { xs: 300, md: 'none' }, width: '100%', mx: 'auto' }}><HeroArt /></Box>
      </Box>}

      <Box component="section">
        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} sx={{ alignItems: { sm: 'center' }, justifyContent: 'space-between', mb: 3 }}>
          <Typography variant="h5" component="h2">{t('home.how')}</Typography>
          <ToggleButtonGroup exclusive value={side} onChange={(_, v) => v && setSide(v)} color="primary" size="small" aria-label={t('home.how')}>
            <ToggleButton value="CLIENT" sx={{ px: 2.5 }}>{t('home.clientTab')}</ToggleButton>
            <ToggleButton value="CLEANER" sx={{ px: 2.5 }}>{t('home.cleanerTab')}</ToggleButton>
          </ToggleButtonGroup>
        </Stack>
        <Box component="ol" sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: 'repeat(3, 1fr)' }, gap: 2, listStyle: 'none', p: 0, m: 0 }}>
          {steps.map(({ k, icon }, i) => (
            <Card component="li" key={k} sx={{ p: 3, display: 'flex', gap: 2, alignItems: 'center' }}>
              <IconBadge size={56} color={i === 2 ? 'success' : 'primary'}>{icon}</IconBadge>
              <Box>
                <Typography variant="h6" component="h3">{i + 1}. {t(`home.${k}t`)}</Typography>
                <Typography color="text.secondary">{t(`home.${k}`)}</Typography>
              </Box>
            </Card>
          ))}
        </Box>
      </Box>

      <Box component="section" sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: 'repeat(3, 1fr)' }, gap: 3, pb: 3 }}>
        {facts.map(({ k, icon }) => (
          <Stack key={k} direction="row" spacing={2} sx={{ alignItems: 'center' }}>
            <IconBadge color="secondary">{icon}</IconBadge>
            <Box>
              <Typography sx={{ fontWeight: 600 }}>{t(`home.${k}T`)}</Typography>
              <Typography variant="body2" color="text.secondary">{t(`home.${k}`)}</Typography>
            </Box>
          </Stack>
        ))}
      </Box>
    </Stack>
  );
}
