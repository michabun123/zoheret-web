import VisibilityOffRoundedIcon from '@mui/icons-material/VisibilityOffRounded';
import VisibilityRoundedIcon from '@mui/icons-material/VisibilityRounded';
import { Alert, Box, Button, Card, Checkbox, Collapse, FormControlLabel, IconButton, InputAdornment, Link as MuiLink, Stack, TextField, ToggleButton, ToggleButtonGroup, Typography } from '@mui/material';
import { useMutation, useQuery } from '@tanstack/react-query';
import { useEffect, useState, type FormEvent, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router-dom';
import { api, toUpperLang, type SentCode } from '../api';
import { useAuth } from '../auth';
import cleanerPicture from '../assets/cleaner.webp';
import clientPicture from '../assets/client.webp';
import { Logo } from '../components/Brand';
import { useErrorText } from '../components/Toast';
import { safeNext } from '../format';
import { setLang, useLang } from '../i18n';
import type { Role, UiLang } from '../types';

export function AuthPage({ mode }: { mode: 'login' | 'register' | 'forgot' }) {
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
  const [code, setCode] = useState('');
  const [sent, setSent] = useState<SentCode | null>(null);
  const registering = mode === 'register';
  const { data: settings } = useQuery({ queryKey: ['auth-settings'], queryFn: api.authSettings, enabled: mode !== 'login', staleTime: Infinity });
  const minPassword = settings?.smsTestMode ? 4 : 8;
  const withParams = (path: string) => `${path}${params.size ? `?${params}` : ''}`;
  const uiLanguage = toUpperLang(lang);

  const send = useMutation({
    mutationFn: () => api.sendCode({ phone, purpose: registering ? 'REGISTER' : 'RESET_PASSWORD', uiLanguage }),
    onSuccess: (answer) => { setSent(answer); setCode(''); submit.reset(); },
  });

  const submit = useMutation({
    mutationFn: () => registering
      ? api.register({ role, name, phone, whatsapp: sameWhatsapp ? '' : whatsapp, password, uiLanguage, code })
      : mode === 'forgot' ? api.resetPassword({ phone, code, password }) : api.login(phone, password),
    onSuccess: (session) => {
      if (!registering) setLang(session.user.uiLanguage.toLowerCase() as UiLang);
      // New people first fill in their city, prices or home
      navigate(registering ? `/profile${next && role === 'CLIENT' ? `?next=${encodeURIComponent(next)}` : ''}` : (next ?? '/'), { replace: true });
      signIn(session);
    },
  });
  if (user && !submit.isSuccess) return <Navigate to={next ?? '/'} replace />;

  // Registration and a new password first need a code; signing in does not
  const askCode = mode !== 'login' && !sent;
  const onSubmit = (e: FormEvent) => { e.preventDefault(); if (askCode) send.mutate(); else submit.mutate(); };
  const failure = askCode ? send.error : (submit.error ?? send.error);
  const passwordField = (
    <TextField required type={visible ? 'text' : 'password'} label={t(mode === 'forgot' ? 'auth.newPassword' : 'common.password')} value={password} onChange={(e) => setPassword(e.target.value)}
      helperText={mode === 'login' ? undefined : t(settings?.smsTestMode ? 'auth.passwordHintTest' : 'auth.passwordHint')} autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
      slotProps={{
        htmlInput: { minLength: mode === 'login' ? undefined : minPassword, maxLength: 72, dir: 'ltr' },
        input: { endAdornment: <InputAdornment position="end"><IconButton aria-label={t('auth.showPassword')} aria-pressed={visible} onClick={() => setVisible(!visible)}>{visible ? <VisibilityOffRoundedIcon /> : <VisibilityRoundedIcon />}</IconButton></InputAdornment> },
      }} />
  );

  if (sent) return (
    <AuthCard title={t('auth.codeTitle')} onSubmit={onSubmit}>
      <Typography sx={{ textAlign: 'center' }}>{t(sent.channel === 'CALL' ? 'auth.codeCall' : 'auth.codeSms')} <Box component="bdi" dir="ltr" sx={{ fontWeight: 600, whiteSpace: 'nowrap' }}>{phone}</Box></Typography>
      {sent.testCode && <Alert severity="warning">{t('auth.testMode')} <strong dir="ltr">{sent.testCode}</strong></Alert>}
      <TextField required autoFocus label={t('auth.codeLabel')} helperText={t('auth.codeValid', { n: sent.validMinutes })} value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
        autoComplete="one-time-code" slotProps={{ htmlInput: { inputMode: 'numeric', minLength: 6, dir: 'ltr', style: { textAlign: 'center', fontSize: '1.5rem', letterSpacing: '.4em', fontWeight: 600 } } }} />
      {mode === 'forgot' && passwordField}
      {failure && <Alert severity="error">{errorText(failure)}</Alert>}
      <Button type="submit" variant="contained" size="large" loading={submit.isPending}>{t(registering ? 'auth.confirm' : 'auth.savePassword')}</Button>
      <Stack direction="row" sx={{ justifyContent: 'space-between', flexWrap: 'wrap', gap: 1 }}>
        <Button onClick={() => { setSent(null); send.reset(); submit.reset(); }}>{t('auth.changePhone')}</Button>
        <ResendButton key={send.submittedAt} seconds={sent.resendAfterSeconds} loading={send.isPending} onClick={() => send.mutate()} />
      </Stack>
    </AuthCard>
  );
  return (
    <AuthCard title={t(registering ? 'auth.registerTitle' : mode === 'forgot' ? 'auth.forgotTitle' : 'auth.loginTitle')} onSubmit={onSubmit}>
        {mode === 'forgot' && <Typography color="text.secondary" sx={{ textAlign: 'center' }}>{t('auth.forgotHint')}</Typography>}
        {registering && (
          <>
            <ToggleButtonGroup exclusive fullWidth color="primary" value={role} onChange={(_, v) => v && setRole(v)}>
              {([['CLIENT', clientPicture, 'auth.iAmClient'], ['CLEANER', cleanerPicture, 'auth.iAmCleaner']] as const).map(([r, picture, label]) => (
                <ToggleButton key={r} value={r} sx={{ flexDirection: 'column', py: 1.5 }}>
                  <img src={picture} height={112} alt="" style={{ marginBottom: 8, maxWidth: '100%', objectFit: 'contain' }} />
                  <Typography sx={{ fontWeight: 600 }}>{t(label)}</Typography>
                  <Typography variant="caption">{t(`${label}Hint`)}</Typography>
                </ToggleButton>
              ))}
            </ToggleButtonGroup>
            <TextField required label={t('common.name')} helperText={t('auth.nameHint')} value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" slotProps={{ htmlInput: { maxLength: 80, dir: 'auto' } }} />
          </>
        )}
        <TextField required type="tel" label={t('common.phone')} helperText={registering ? t('auth.phoneHint') : undefined} value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="050-1234567" autoComplete={registering ? 'tel' : 'username'} slotProps={{ htmlInput: { maxLength: 25, dir: 'ltr' } }} />
        {registering && (
          <Box>
            <FormControlLabel control={<Checkbox checked={sameWhatsapp} onChange={(e) => setSame(e.target.checked)} />} label={t('auth.sameWhatsapp')} />
            <Collapse in={!sameWhatsapp} unmountOnExit>
              <TextField required type="tel" label={t('common.whatsapp')} value={whatsapp} onChange={(e) => setWhatsapp(e.target.value)} sx={{ mt: 1 }} slotProps={{ htmlInput: { maxLength: 25, dir: 'ltr' } }} />
            </Collapse>
          </Box>
        )}
        {mode !== 'forgot' && passwordField}
        {mode === 'login' && <MuiLink component={Link} to={withParams('/forgot')} sx={{ alignSelf: 'flex-start' }}>{t('auth.forgot')}</MuiLink>}
        {failure && <Alert severity="error">{errorText(failure)}</Alert>}
        <Button type="submit" variant="contained" size="large" loading={send.isPending || submit.isPending}>{t(registering ? 'auth.submitRegister' : mode === 'forgot' ? 'auth.sendCode' : 'auth.submitLogin')}</Button>
        <Typography sx={{ textAlign: 'center' }}>
          {t(mode === 'login' ? 'auth.noAccount' : 'auth.haveAccount')}{' '}
          <MuiLink component={Link} to={withParams(mode === 'login' ? '/register' : '/login')} replace>{t(mode === 'login' ? 'nav.register' : 'nav.login')}</MuiLink>
        </Typography>
    </AuthCard>
  );
}

function AuthCard({ title, onSubmit, children }: { title: string; onSubmit: (e: FormEvent) => void; children: ReactNode }) {
  return (
    <Card sx={{ maxWidth: 480, mx: 'auto', p: { xs: 2.5, sm: 4 } }}>
      <Stack spacing={1.5} sx={{ alignItems: 'center', mb: 3 }}>
        <Logo height={132} />
        <Typography variant="h5" component="h1">{title}</Typography>
      </Stack>
      <Stack component="form" spacing={2.25} onSubmit={onSubmit}>{children}</Stack>
    </Card>
  );
}

/** Counts down before another paid message may be asked for. */
function ResendButton({ seconds, loading, onClick }: { seconds: number; loading: boolean; onClick: () => void }) {
  const { t } = useTranslation();
  const [left, setLeft] = useState(seconds);
  useEffect(() => {
    const end = Date.now() + seconds * 1000;
    const timer = setInterval(() => setLeft(Math.max(0, Math.ceil((end - Date.now()) / 1000))), 500);
    return () => clearInterval(timer);
  }, [seconds]);
  return <Button disabled={left > 0} loading={loading} onClick={onClick}>{left > 0 ? t('auth.resendIn', { n: left }) : t('auth.resend')}</Button>;
}
