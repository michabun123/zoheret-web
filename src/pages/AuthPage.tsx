import VisibilityOffRoundedIcon from '@mui/icons-material/VisibilityOffRounded';
import VisibilityRoundedIcon from '@mui/icons-material/VisibilityRounded';
import { Alert, Box, Button, Card, IconButton, InputAdornment, Link as MuiLink, Stack, TextField, ToggleButton, ToggleButtonGroup, Typography } from '@mui/material';
import { useMutation, useQuery } from '@tanstack/react-query';
import { useEffect, useState, type FormEvent, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router-dom';
import { ApiError, api, toUpperLang, type SentCode } from '../api';
import { useAuth } from '../auth';
import cleanerPicture from '../assets/cleaner.webp';
import clientPicture from '../assets/client.webp';
import { Logo } from '../components/Brand';
import { useErrorText } from '../components/Toast';
import { safeNext } from '../format';
import { setLang, useLang } from '../i18n';
import type { Role, Session, UiLang } from '../types';

const ROLE_KEY = 'zoheret.role';
const PICTURES = [['CLIENT', clientPicture, 'auth.iAmClient'], ['CLEANER', cleanerPicture, 'auth.iAmCleaner']] as const;

const startRole = (wanted: string | null): Role | null => {
  const role = wanted ?? localStorage.getItem(ROLE_KEY);
  return role === 'CLIENT' || role === 'CLEANER' ? role : null;
};

/**
 * One page for signing in and registering: a known number signs in, a new number gets a code and an account.
 * "forgot" is the same page for choosing a new password.
 */
export function AuthPage({ mode }: { mode: 'enter' | 'forgot' }) {
  const { t } = useTranslation();
  const lang = useLang();
  const { user, signIn } = useAuth();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const errorText = useErrorText();
  const next = safeNext(params.get('next'));
  const entering = mode === 'enter';
  const [role, setRole] = useState<Role | null>(startRole(params.get('role')));
  const [noRole, setNoRole] = useState(false);
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [visible, setVisible] = useState(false);
  const [code, setCode] = useState('');
  const [sent, setSent] = useState<(SentCode & { phone: string }) | null>(null);
  const [typingCode, setTypingCode] = useState(false);
  const { data: settings } = useQuery({ queryKey: ['auth-settings'], queryFn: api.authSettings, staleTime: Infinity });
  const withParams = (path: string) => `${path}${params.size ? `?${params}` : ''}`;
  const uiLanguage = toUpperLang(lang);

  const openApp = (session: Session, isNew: boolean) => {
    if (!isNew) setLang(session.user.uiLanguage.toLowerCase() as UiLang);
    localStorage.setItem(ROLE_KEY, session.user.role);
    // New people first fill in their name, city, prices or home
    navigate(isNew ? `/profile${next && session.user.role === 'CLIENT' ? `?next=${encodeURIComponent(next)}` : ''}` : (next ?? '/'), { replace: true });
    signIn(session);
  };

  const send = useMutation({
    mutationFn: async () => ({ ...(await api.sendCode({ phone, purpose: entering ? 'REGISTER' : 'RESET_PASSWORD', uiLanguage })), phone }),
    onSuccess: (answer) => { setSent(answer); setCode(''); finish.reset(); },
  });
  const start = useMutation({
    mutationFn: async () => {
      if (entering) {
        try {
          return await api.login(phone, password);
        } catch (e) {
          if (!(e instanceof ApiError && e.code === 'BAD_CREDENTIALS')) throw e;
        }
      }
      // Coming back to correct something must not cost another message
      if (sent?.phone === phone) return null;
      try {
        await send.mutateAsync();
      } catch (e) {
        throw e instanceof ApiError && e.code === 'PHONE_TAKEN' ? new ApiError(401, 'WRONG_PASSWORD') : e;
      }
      return null;
    },
    onSuccess: (session) => { if (session) openApp(session, false); else setTypingCode(true); },
  });
  const finish = useMutation({
    mutationFn: () => entering ? api.register({ role: role!, phone, password, uiLanguage, code }) : api.resetPassword({ phone, code, password }),
    onSuccess: (session) => openApp(session, entering),
  });
  if (user && !start.isSuccess && !finish.isSuccess) return <Navigate to={next ?? '/'} replace />;

  const passwordField = (
    <TextField required type={visible ? 'text' : 'password'} label={t(entering ? 'common.password' : 'auth.newPassword')} value={password} onChange={(e) => setPassword(e.target.value)}
      helperText={t(settings?.smsTestMode ? 'auth.passwordHintTest' : 'auth.passwordHint')} autoComplete={entering ? 'current-password' : 'new-password'}
      slotProps={{
        htmlInput: { minLength: settings?.smsTestMode ? 4 : 8, maxLength: 72, dir: 'ltr' },
        input: { endAdornment: <InputAdornment position="end"><IconButton aria-label={t('auth.showPassword')} aria-pressed={visible} onClick={() => setVisible(!visible)}>{visible ? <VisibilityOffRoundedIcon /> : <VisibilityRoundedIcon />}</IconButton></InputAdornment> },
      }} />
  );

  if (typingCode && sent) {
    const failure = finish.error ?? send.error;
    const chosen = entering && PICTURES.find(([r]) => r === role);
    return (
      <AuthCard title={t(entering ? 'auth.newHere' : 'auth.codeTitle')} onSubmit={(e) => { e.preventDefault(); finish.mutate(); }}>
        {chosen && (
          <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center', justifyContent: 'center' }}>
            <img src={chosen[1]} height={56} alt="" />
            <Typography sx={{ fontWeight: 600 }}>{t(chosen[2])}</Typography>
          </Stack>
        )}
        <Typography sx={{ textAlign: 'center' }}>{t(sent.channel === 'CALL' ? 'auth.codeCall' : 'auth.codeSms')} <Box component="bdi" dir="ltr" sx={{ fontWeight: 600, whiteSpace: 'nowrap' }}>{phone}</Box></Typography>
        {sent.testCode && <Alert severity="warning">{t('auth.testMode')} <strong dir="ltr">{sent.testCode}</strong></Alert>}
        <TextField required autoFocus label={t('auth.codeLabel')} helperText={t('auth.codeValid', { n: sent.validMinutes })} value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
          autoComplete="one-time-code" slotProps={{ htmlInput: { inputMode: 'numeric', minLength: 6, dir: 'ltr', style: { textAlign: 'center', fontSize: '1.5rem', letterSpacing: '.4em', fontWeight: 600 } } }} />
        {!entering && passwordField}
        {failure && <Alert severity="error">{errorText(failure)}</Alert>}
        <Button type="submit" variant="contained" size="large" loading={finish.isPending}>{t(entering ? 'auth.confirm' : 'auth.savePassword')}</Button>
        <Stack direction="row" sx={{ justifyContent: 'space-between', flexWrap: 'wrap', gap: 1 }}>
          <Button onClick={() => { setTypingCode(false); start.reset(); send.reset(); finish.reset(); }}>{t('auth.back')}</Button>
          <ResendButton key={send.submittedAt} seconds={sent.resendAfterSeconds} loading={send.isPending} onClick={() => send.mutate()} />
        </Stack>
      </AuthCard>
    );
  }
  return (
    <AuthCard title={t(entering ? 'auth.enterTitle' : 'auth.forgotTitle')} onSubmit={(e) => { e.preventDefault(); if (entering && !role) setNoRole(true); else start.mutate(); }}>
      <Typography color="text.secondary" sx={{ textAlign: 'center' }}>{t(entering ? 'auth.enterHint' : 'auth.forgotHint')}</Typography>
      {entering && (
        <ToggleButtonGroup exclusive fullWidth color="primary" value={role} aria-label={t('auth.chooseRole')} onChange={(_, v) => { if (v) { setRole(v); setNoRole(false); } }}>
          {PICTURES.map(([r, picture, label]) => (
            <ToggleButton key={r} value={r} sx={{ flexDirection: 'column', justifyContent: 'flex-start', py: 1 }}>
              <Box component="img" src={picture} alt="" sx={{ height: 84, mb: 0.5, maxWidth: '100%', objectFit: 'contain' }} />
              <Typography sx={{ fontWeight: 600 }}>{t(label)}</Typography>
              <Typography variant="caption">{t(`${label}Hint`)}</Typography>
            </ToggleButton>
          ))}
        </ToggleButtonGroup>
      )}
      <TextField required type="tel" label={t('common.phone')} helperText={t('auth.phoneHint')} value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="050-1234567" autoComplete="username" slotProps={{ htmlInput: { maxLength: 25, dir: 'ltr' } }} />
      {entering && passwordField}
      {entering && <MuiLink component={Link} to={withParams('/forgot')} sx={{ alignSelf: 'flex-start' }}>{t('auth.forgot')}</MuiLink>}
      {noRole && <Alert severity="warning">{t('auth.chooseRole')}</Alert>}
      {start.error && <Alert severity="error">{errorText(start.error)}</Alert>}
      <Button type="submit" variant="contained" size="large" loading={start.isPending}>{t(entering ? 'auth.submitEnter' : 'auth.sendCode')}</Button>
      {!entering && <MuiLink component={Link} to={withParams('/login')} replace sx={{ alignSelf: 'center' }}>{t('auth.back')}</MuiLink>}
    </AuthCard>
  );
}

function AuthCard({ title, onSubmit, children }: { title: string; onSubmit: (e: FormEvent) => void; children: ReactNode }) {
  return (
    <Card sx={{ maxWidth: 480, mx: 'auto', p: { xs: 2.5, sm: 4 } }}>
      <Stack spacing={1} sx={{ alignItems: 'center', mb: 2 }}>
        <Logo height={76} />
        <Typography variant="h5" component="h1">{title}</Typography>
      </Stack>
      <Stack component="form" spacing={1.75} onSubmit={onSubmit}>{children}</Stack>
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
