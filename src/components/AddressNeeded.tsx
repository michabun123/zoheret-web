import PlaceRoundedIcon from '@mui/icons-material/PlaceRounded';
import { Alert, Button, Stack, Typography } from '@mui/material';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { api } from '../api';
import { useAuth } from '../auth';
import type { Booking } from '../types';
import { AddressField, type Place } from './AddressField';
import { useCities } from './cities';
import { useErrorText, useToast } from './Toast';

/** She agreed and the address is still missing: her phone opens only after it is given. */
export function AddressForm({ booking: b }: { booking: Booking }) {
  const { t } = useTranslation();
  const { nameOf } = useCities();
  const queries = useQueryClient();
  const toast = useToast();
  const navigate = useNavigate();
  const errorText = useErrorText();
  const [typed, setTyped] = useState<Place | null>(null);
  const [tried, setTried] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const { data: profile } = useQuery({ queryKey: ['client-profile'], queryFn: api.clientProfile });
  const home = profile?.cityCode === b.cityCode ? profile : undefined;
  // A pin sent with the request wins over the home address, which may be another place
  const known = b.location ?? home;
  const place = typed ?? { address: known?.address ?? '', latitude: known?.latitude ?? null, longitude: known?.longitude ?? null };
  const save = useMutation({
    mutationFn: () => api.setAddress(b.id, place),
    onSuccess: () => {
      toast.ok(t('bookings.addressSaved'));
      // Keeps this booking on the screen, now with her phone
      navigate(`/bookings/${b.id}`, { replace: true });
      return queries.invalidateQueries({ queryKey: ['bookings'] });
    },
  });
  const submit = () => {
    setTried(true);
    if (place.address.trim()) save.mutate(); else input.current?.focus();
  };
  return (
    <Stack spacing={2} sx={{ mt: 2.5, p: 2, border: 2, borderColor: 'warning.main', borderRadius: '14px' }}>
      <Typography sx={{ fontWeight: 600, display: 'flex', gap: 1, alignItems: 'center' }}><PlaceRoundedIcon color="warning" />{t('bookings.addressNeeded')}</Typography>
      <AddressField cityName={nameOf(b.cityCode)} value={place} onChange={setTyped} required inputRef={input}
        error={tried && !place.address.trim() ? t('request.needAddress') : undefined} />
      {save.isError && <Alert severity="error">{errorText(save.error)}</Alert>}
      <Button size="large" variant="contained" loading={save.isPending} onClick={submit} sx={{ alignSelf: 'flex-start' }}>{t('bookings.saveAddress')}</Button>
    </Stack>
  );
}

/** Reminds the client on every page until the address is given. */
export function AddressReminder() {
  const { t } = useTranslation();
  const { user } = useAuth();
  const { pathname } = useLocation();
  const { data } = useQuery({ queryKey: ['bookings'], queryFn: api.bookings, enabled: user?.role === 'CLIENT' });
  const missing = user?.role === 'CLIENT' ? data?.find((b) => b.addressNeeded) : undefined;
  if (!missing || pathname.startsWith('/bookings')) return null;
  return (
    <Alert severity="warning" icon={<PlaceRoundedIcon />} sx={{ mb: 2, alignItems: 'center' }}
      action={<Button color="inherit" component={Link} to={`/bookings/${missing.id}`}>{t('bookings.addAddress')}</Button>}>
      {t('bookings.addressReminder', { name: missing.cleanerName })}
    </Alert>
  );
}
