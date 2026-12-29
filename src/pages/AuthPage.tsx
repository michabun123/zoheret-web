import CleaningServicesRoundedIcon from '@mui/icons-material/CleaningServicesRounded';
import HomeRoundedIcon from '@mui/icons-material/HomeRounded';
import VisibilityOffRoundedIcon from '@mui/icons-material/VisibilityOffRounded';
import VisibilityRoundedIcon from '@mui/icons-material/VisibilityRounded';
import { Alert, Box, Button, Card, Checkbox, Collapse, FormControlLabel, IconButton, InputAdornment, Link as MuiLink, Stack, TextField, ToggleButton, ToggleButtonGroup, Typography } from '@mui/material';
import { useMutation } from '@tanstack/react-query';
import { useState, type FormEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router-dom';
import { api, toUpperLang } from '../api';
import { useAuth } from '../auth';
import { Logo } from '../components/Brand';
import { useErrorText } from '../components/Toast';
import { safeNext } from '../format';
import { setLang, useLang } from '../i18n';
import type { Role, UiLang } from '../types';

export function AuthPage({ mode }: { mode: 'login' | 'register' }) {
  const { t } = useTranslation();
  const lang = useLang();
  const { user, signIn } = useAuth();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const errorText = useErrorText();
  const next = safeNext(params.get('next'));
  const [role, setRole] = useState<Role>(params.get('role') === 'CLEANER' ? 'CLEANER' : 'CLIENT');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [sameWhatsapp, setSame] = useState(true);
  const [whatsapp, setWhatsapp] = useState('');
  const [password, setPassword] = useState('');
  const [visible, setVisible] = useState(false);
  const registering = mode === 'register';
  const other = `${registering ? '/login' : '/register'}${params.size ? `?${params}` : ''}`;

  const submit = useMutation({
    mutationFn: () => registering
      ? api.register({ role, name, phone, whatsapp: sameWhatsapp ? '' : whatsapp, password, uiLanguage: toUpperLang(lang) })
      : api.login(phone, password),
    onSuccess: (session) => {
      if (!registering) setLang(session.user.uiLanguage.toLowerCase() as UiLang);
      // New people first fill in their city, prices or home
      navigate(registering ? `/profile${next && role === 'CLIENT' ? `?next=${encodeURIComponent(next)}` : ''}` : (next ?? '/'), { replace: true });
      signIn(session);
    },
  });
  if (user && !submit.isSuccess) return <Navigate to={next ?? '/'} replace />;

  const onSubmit = (e: FormEvent) => { e.preventDefault(); submit.mutate(); };
  return (
    <Card sx={{ maxWidth: 480, mx: 'auto', p: { xs: 2.5, sm: 4 } }}>
      <Stack spacing={1.5} sx={{ alignItems: 'center', mb: 3 }}>
        <Logo size={64} />
        <Typography variant="h5" component="h1">{t(registering ? 'auth.registerTitle' : 'auth.loginTitle')}</Typography>
      </Stack>
      <Stack component="form" spacing={2.25} onSubmit={onSubmit}>
        {registering && (
          <>
            <ToggleButtonGroup exclusive fullWidth color="primary" value={role} onChange={(_, v) => v && setRole(v)}>
              {([['CLIENT', <HomeRoundedIcon key="i" />, 'auth.iAmClient'], ['CLEANER', <CleaningServicesRoundedIcon key="i" />, 'auth.iAmCleaner']] as const).map(([r, icon, label]) => (
                <ToggleButton key={r} value={r} sx={{ flexDirection: 'column', py: 1.5 }}>
                  {icon}
                  <Typography sx={{ fontWeight: 600 }}>{t(label)}</Typography>
                  <Typography variant="caption">{t(`${label}Hint`)}</Typography>
                </ToggleButton>
              ))}
            </ToggleButtonGroup>
            <TextField required label={t('common.name')} value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" slotProps={{ htmlInput: { maxLength: 80, dir: 'auto' } }} />
          </>
        )}
        <TextField required type="tel" label={t('common.phone')} value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="050-1234567" autoComplete={registering ? 'tel' : 'username'} slotProps={{ htmlInput: { maxLength: 25, dir: 'ltr' } }} />
        {registering && (
          <Box>
            <FormControlLabel control={<Checkbox checked={sameWhatsapp} onChange={(e) => setSame(e.target.checked)} />} label={t('auth.sameWhatsapp')} />
            <Collapse in={!sameWhatsapp} unmountOnExit>
              <TextField required type="tel" label={t('common.whatsapp')} value={whatsapp} onChange={(e) => setWhatsapp(e.target.value)} sx={{ mt: 1 }} slotProps={{ htmlInput: { maxLength: 25, dir: 'ltr' } }} />
            </Collapse>
          </Box>
        )}
        <TextField required type={visible ? 'text' : 'password'} label={t('common.password')} value={password} onChange={(e) => setPassword(e.target.value)}
          helperText={registering ? t('auth.passwordHint') : undefined} autoComplete={registering ? 'new-password' : 'current-password'}
          slotProps={{
            htmlInput: { minLength: registering ? 8 : undefined, maxLength: 72, dir: 'ltr' },
            input: { endAdornment: <InputAdornment position="end"><IconButton aria-label={t('auth.showPassword')} aria-pressed={visible} onClick={() => setVisible(!visible)}>{visible ? <VisibilityOffRoundedIcon /> : <VisibilityRoundedIcon />}</IconButton></InputAdornment> },
          }} />
        {submit.isError && <Alert severity="error">{errorText(submit.error)}</Alert>}
        <Button type="submit" variant="contained" size="large" loading={submit.isPending}>{t(registering ? 'auth.submitRegister' : 'auth.submitLogin')}</Button>
        <Typography sx={{ textAlign: 'center' }}>
          {t(registering ? 'auth.haveAccount' : 'auth.noAccount')}{' '}
          <MuiLink component={Link} to={other} replace>{t(registering ? 'nav.login' : 'nav.register')}</MuiLink>
        </Typography>
      </Stack>
    </Card>
  );
}
