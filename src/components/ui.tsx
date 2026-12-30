import AddRoundedIcon from '@mui/icons-material/AddRounded';
import RemoveRoundedIcon from '@mui/icons-material/RemoveRounded';
import { Avatar, Box, Button, Card, Chip, CircularProgress, IconButton, MenuItem, Stack, TextField, Typography, alpha } from '@mui/material';
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { useLang } from '../i18n';
import { LANGUAGES, type Language } from '../types';
import { SparkleMark } from './Brand';
import { Flag } from './Flag';
import { useErrorText } from './Toast';

/** Round tinted icon that marks a section or a row. */
export function IconBadge({ children, color = 'primary', size = 44 }: { children: ReactNode; color?: 'primary' | 'secondary' | 'success' | 'warning'; size?: number }) {
  return (
    <Avatar sx={{ width: size, height: size, bgcolor: (t) => alpha(t.palette[color].main, 0.14), color: `${color}.main` }}>{children}</Avatar>
  );
}

export function PageTitle({ icon, title, subtitle, action }: { icon: ReactNode; title: string; subtitle?: string; action?: ReactNode }) {
  return (
    <Stack direction="row" sx={{ alignItems: 'center', flexWrap: 'wrap', gap: 2, mb: 3 }}>
      <IconBadge size={52}>{icon}</IconBadge>
      <Box sx={{ flex: '1 1 130px', minWidth: 0 }}>
        <Typography variant="h5" component="h1">{title}</Typography>
        {subtitle && <Typography color="text.secondary">{subtitle}</Typography>}
      </Box>
      {action}
    </Stack>
  );
}

/** Page title beside a picture. The pictures contain Hebrew words, so the other languages have one without them. */
export function PictureTitle({ hebrew, other, title, subtitle }: { hebrew: string; other: string; title: string; subtitle?: string }) {
  return (
    <Stack direction="row" spacing={{ xs: 2, sm: 3 }} sx={{ alignItems: 'center', mb: 3 }}>
      <Box component="img" src={useLang() === 'he' ? hebrew : other} alt="" sx={{ height: { xs: 140, sm: 190 }, maxWidth: '50%', objectFit: 'contain', flex: 'none' }} />
      <Box sx={{ minWidth: 0 }}>
        <Typography variant="h4" component="h1" sx={{ fontWeight: 600, fontSize: { xs: '1.6rem', sm: '2.2rem' }, textWrap: 'balance' }}>{title}</Typography>
        {subtitle && <Typography color="text.secondary" sx={{ mt: 0.5 }}>{subtitle}</Typography>}
      </Box>
    </Stack>
  );
}

export function Section({ icon, title, hint, children, error }: { icon: ReactNode; title: string; hint?: string; children: ReactNode; error?: string }) {
  return (
    <Card component="section" sx={{ p: { xs: 2, sm: 3 }, borderColor: error ? 'error.main' : undefined }}>
      <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center', mb: 2 }}>
        <IconBadge>{icon}</IconBadge>
        <Box>
          <Typography variant="h6" component="h2">{title}</Typography>
          {hint && <Typography variant="body2" color="text.secondary">{hint}</Typography>}
        </Box>
      </Stack>
      {children}
      {error && <Typography color="error" variant="body2" role="alert" sx={{ mt: 1.5 }}>{error}</Typography>}
    </Card>
  );
}

export function EmptyState({ title, hint, action }: { title: string; hint?: string; action?: ReactNode }) {
  return (
    <Stack spacing={1.5} sx={{ alignItems: 'center', textAlign: 'center', py: 7, px: 2 }}>
      <SparkleMark size={92} />
      <Typography variant="h6" component="p">{title}</Typography>
      {hint && <Typography color="text.secondary">{hint}</Typography>}
      {action}
    </Stack>
  );
}

export const Loading = () => <Box sx={{ display: 'grid', placeItems: 'center', py: 10 }}><CircularProgress /></Box>;

export function LoadError({ error, retry }: { error: unknown; retry: () => void }) {
  const { t } = useTranslation();
  const text = useErrorText();
  return <EmptyState title={text(error)} action={<Button variant="outlined" onClick={retry}>{t('common.retry')}</Button>} />;
}

/** A number with large minus and plus buttons; typing works too. */
export function NumberStepper({ label, value, onChange, min, max, step, prefix }: {
  label: string; value: number; onChange: (v: number) => void; min: number; max: number; step: number; prefix?: string;
}) {
  const { t } = useTranslation();
  const clamp = (v: number) => Math.min(max, Math.max(min, v));
  return (
    <Stack direction="row" spacing={0.5} sx={{ alignItems: 'center' }}>
      <IconButton aria-label={`${t('common.decrease')}: ${label}`} onClick={() => onChange(clamp(value - step))} disabled={value <= min}><RemoveRoundedIcon /></IconButton>
      <TextField
        label={label}
        value={value}
        size="small"
        onChange={(e) => onChange(Number(e.target.value.replace(/\D/g, '').slice(0, 4)))}
        onBlur={() => onChange(clamp(value))}
        sx={{ width: 104 }}
        slotProps={{
          htmlInput: { inputMode: 'numeric', dir: 'ltr', style: { textAlign: 'center' } },
          input: { startAdornment: prefix && <Typography color="text.secondary">{prefix}</Typography> },
        }}
      />
      <IconButton aria-label={`${t('common.increase')}: ${label}`} onClick={() => onChange(clamp(value + step))} disabled={value >= max}><AddRoundedIcon /></IconButton>
    </Stack>
  );
}

export function TimeSelect({ label, value, onChange, options, allowEmpty, size, error }: {
  label: string; value: string; onChange: (v: string) => void; options: string[]; allowEmpty?: boolean; size?: 'small'; error?: string;
}) {
  const { t } = useTranslation();
  // A saved time outside the list (set through the API) must still be shown
  const all = value && !options.includes(value) ? [value, ...options] : options;
  return (
    <TextField select label={label} value={value} size={size} error={!!error} helperText={error} onChange={(e) => onChange(e.target.value)}
      slotProps={{ select: { displayEmpty: allowEmpty, MenuProps: { slotProps: { paper: { sx: { maxHeight: 320 } } } } }, inputLabel: { shrink: allowEmpty || undefined } }}>
      {allowEmpty && <MenuItem value="">{t('common.any')}</MenuItem>}
      {all.map((o) => <MenuItem key={o} value={o}>{o}</MenuItem>)}
    </TextField>
  );
}

export function LanguagePicker({ value, onChange }: { value: Language[]; onChange: (v: Language[]) => void }) {
  const { t } = useTranslation();
  return (
    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
      {LANGUAGES.map((l) => {
        const on = value.includes(l);
        return (
          <Chip key={l} label={t(`lang.${l}`)} icon={<Flag of={l} />} color={on ? 'primary' : 'default'}
            variant={on ? 'filled' : 'outlined'} aria-pressed={on} sx={{ height: 40, paddingInlineStart: '12px' }}
            onClick={() => onChange(on ? value.filter((x) => x !== l) : [...value, l])} />
        );
      })}
    </Box>
  );
}

export function LanguageList({ value }: { value: Language[] }) {
  const { t } = useTranslation();
  return (
    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.75 }}>
      {value.map((l) => <Chip key={l} size="small" label={t(`lang.${l}`)} icon={<Flag of={l} width={20} />} sx={{ paddingInlineStart: '8px' }} />)}
    </Box>
  );
}
