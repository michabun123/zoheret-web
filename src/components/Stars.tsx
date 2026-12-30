import StarRoundedIcon from '@mui/icons-material/StarRounded';
import { Alert, Box, Button, Rating, Stack, Typography, alpha } from '@mui/material';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, useLocation } from 'react-router-dom';
import { api } from '../api';
import { useAuth } from '../auth';
import { useLang } from '../i18n';
import type { Booking, RatingSummary, Role } from '../types';
import { useToast } from './Toast';

export const GOLD = '#f5a300';

/** Average and how many people rated, or a note that nobody has yet. */
export function StarSummary({ value }: { value: RatingSummary }) {
  const { t } = useTranslation();
  const lang = useLang();
  if (!value.count) return <Typography variant="body2" color="text.secondary">{t('rating.none')}</Typography>;
  const average = value.average.toLocaleString(lang, { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  return (
    <Stack direction="row" spacing={0.5} role="img" aria-label={t('rating.label', { average, n: value.count })} sx={{ alignItems: 'center' }}>
      <StarRoundedIcon sx={{ color: GOLD, fontSize: 20 }} />
      <Typography variant="body2" component="span" sx={{ fontWeight: 600 }}>{average}</Typography>
      <Typography variant="body2" component="span" color="text.secondary">({value.count})</Typography>
    </Stack>
  );
}

export function RateBox({ booking: b, name, role }: { booking: Booking; name: string; role: Role }) {
  const { t } = useTranslation();
  const toast = useToast();
  const queries = useQueryClient();
  const rate = useMutation({
    mutationFn: (stars: number) => api.rate(b.id, stars),
    onSuccess: () => toast.ok(t('rating.saved')),
    onError: toast.fail,
    onSettled: () => { for (const key of ['bookings', 'search']) void queries.invalidateQueries({ queryKey: [key] }); },
  });
  return (
    <Box sx={{ mt: 2.5, p: 2, borderRadius: '14px', bgcolor: alpha(GOLD, 0.12) }}>
      <Typography sx={{ fontWeight: 600 }}>{b.myRating ? t('rating.yours') : t(role === 'CLIENT' ? 'rating.askClient' : 'rating.askCleaner', { name })}</Typography>
      <Rating size="large" name={`rating-${b.id}`} value={rate.isPending ? rate.variables : b.myRating} disabled={rate.isPending}
        onChange={(_, stars) => stars && rate.mutate(stars)} getLabelText={(n) => t('rating.stars', { n })} sx={{ mt: 0.5, fontSize: '2.4rem', '& .MuiRating-iconFilled, & .MuiRating-iconHover': { color: GOLD } }} />
      <Typography variant="body2" color="text.secondary">{t(b.myRating ? 'rating.change' : 'rating.hint')}</Typography>
    </Box>
  );
}

const LATER = 'zoheret.rateLater';

/** Asks for a rating after a visit, until it is given or put off on this device. */
export function RatingReminder() {
  const { t } = useTranslation();
  const { user } = useAuth();
  const { pathname } = useLocation();
  const [later, setLater] = useState<string[]>(() => (localStorage.getItem(LATER) ?? '').split(','));
  const { data } = useQuery({ queryKey: ['bookings'], queryFn: api.bookings, enabled: !!user });
  const open = user ? data?.find((b) => b.canRate && !b.myRating && !later.includes(b.id)) : undefined;
  if (!open || pathname.startsWith('/bookings')) return null;
  const name = user!.role === 'CLIENT' ? open.cleanerName : open.contact?.name;
  const putOff = () => {
    const next = [...later, open.id].slice(-50);
    localStorage.setItem(LATER, next.join(','));
    setLater(next);
  };
  return (
    <Alert severity="info" icon={<StarRoundedIcon sx={{ color: GOLD }} />} sx={{ mb: 2, alignItems: 'center', flexWrap: { xs: 'wrap', sm: 'nowrap' }, '& .MuiAlert-message': { flex: 1 }, '& .MuiAlert-action': { whiteSpace: 'nowrap', pt: 0 } }}
      action={<><Button color="inherit" onClick={putOff}>{t('rating.later')}</Button><Button color="inherit" component={Link} to={`/bookings/${open.id}`}>{t('rating.rate')}</Button></>}>
      {t(user!.role === 'CLIENT' ? 'rating.askClient' : 'rating.askCleaner', { name: name ?? t('bookings.newClient') })}
    </Alert>
  );
}
