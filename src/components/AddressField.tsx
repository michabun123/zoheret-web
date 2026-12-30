import CheckCircleRoundedIcon from '@mui/icons-material/CheckCircleRounded';
import MyLocationRoundedIcon from '@mui/icons-material/MyLocationRounded';
import { Button, Stack, TextField, Typography } from '@mui/material';
import { useRef, useState, type Ref } from 'react';
import { useTranslation } from 'react-i18next';

export interface Place { address: string; latitude: number | null; longitude: number | null }

/** A typed address, optionally pinned to the phone's exact location. The pin never replaces the address: it knows no floor or apartment. */
export function AddressField({ value, onChange, cityName, required, error, hint, inputRef }: {
  value: Place; onChange: (p: Place) => void; cityName?: string; required?: boolean; error?: string; hint?: string; inputRef?: Ref<HTMLInputElement>;
}) {
  const { t } = useTranslation();
  const [state, setState] = useState<'idle' | 'busy' | 'failed'>('idle');
  const pinned = value.latitude !== null;
  const latest = useRef(value);
  latest.current = value;
  // Pinned before anything was typed: the address typed next describes this pin
  const pinnedFirst = useRef(pinned && !value.address.trim());
  const locate = () => {
    if (!navigator.geolocation) return setState('failed');
    setState('busy');
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => { setState('idle'); pinnedFirst.current = !latest.current.address.trim(); onChange({ ...latest.current, latitude: coords.latitude, longitude: coords.longitude }); },
      () => setState('failed'),
      { enableHighAccuracy: true, timeout: 10_000 },
    );
  };
  return (
    <Stack spacing={1}>
      <TextField
        label={cityName ? `${t('common.address')} (${cityName})` : t('common.address')}
        value={value.address}
        onChange={(e) => {
          const address = e.target.value;
          if (!address.trim()) pinnedFirst.current = false;
          // Otherwise a new address makes the old pin wrong
          onChange(pinnedFirst.current ? { ...value, address } : { address, latitude: null, longitude: null });
        }}
        required={required}
        error={!!error}
        helperText={error ?? hint ?? t('profile.addressPrivate')}
        inputRef={inputRef}
        autoComplete="street-address"
        slotProps={{ htmlInput: { maxLength: 200, dir: 'auto' } }}
      />
      <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center', flexWrap: 'wrap' }}>
        <Button size="small" startIcon={<MyLocationRoundedIcon />} onClick={locate} loading={state === 'busy'} loadingPosition="start">{t('profile.useLocation')}</Button>
        {pinned && <Typography variant="body2" color="success.main" sx={{ display: 'flex', gap: 0.5, alignItems: 'center' }}><CheckCircleRoundedIcon fontSize="small" />{t(required && !value.address.trim() ? 'profile.locationSetTypeAddress' : 'profile.locationSet')}</Typography>}
        {state === 'failed' && <Typography variant="body2" color="error">{t('profile.locationFailed')}</Typography>}
      </Stack>
    </Stack>
  );
}
