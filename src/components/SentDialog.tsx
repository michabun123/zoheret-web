import CheckCircleRoundedIcon from '@mui/icons-material/CheckCircleRounded';
import NotificationsActiveRoundedIcon from '@mui/icons-material/NotificationsActiveRounded';
import { Alert, Avatar, Box, Button, Chip, Dialog, DialogActions, DialogContent, DialogTitle, Stack, Typography } from '@mui/material';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { api, type BookingInput } from '../api';
import { money } from '../format';
import { useLang } from '../i18n';
import type { Language, SearchResult } from '../types';
import { StarSummary } from './Stars';
import { useErrorText } from './Toast';
import { LanguageList, Loading, LoadError } from './ui';

type Details = Omit<BookingInput, 'cleanerId'>;

function Other({ result: { cleaner, visitTotal }, details, alreadySent }: { result: SearchResult; details: Details; alreadySent: boolean }) {
  const { t } = useTranslation();
  const lang = useLang();
  const queries = useQueryClient();
  const errorText = useErrorText();
  const send = useMutation({
    mutationFn: () => api.book({ ...details, cleanerId: cleaner.id }),
    onSuccess: () => queries.invalidateQueries({ queryKey: ['bookings'] }),
  });
  return (
    <Stack component="li" spacing={1} sx={{ p: 1.5, border: 1, borderColor: 'divider', borderRadius: '14px' }}>
      <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center' }}>
        <Avatar sx={{ bgcolor: 'primary.main', color: 'primary.contrastText' }}>{cleaner.name.charAt(0)}</Avatar>
        <Box sx={{ flex: 1, minWidth: 0 }}>
          <Typography sx={{ fontWeight: 600 }} noWrap><bdi>{cleaner.name}</bdi></Typography>
          <StarSummary value={cleaner.rating} />
          <Typography variant="body2" color="text.secondary">{money(visitTotal, lang)} {t('search.total')}</Typography>
        </Box>
        {alreadySent || send.isSuccess
          ? <Chip color="success" icon={<CheckCircleRoundedIcon />} label={t('request.sentChip')} />
          : <Button variant="outlined" loading={send.isPending} onClick={() => send.mutate()}>{t('request.sendToo')}</Button>}
      </Stack>
      <LanguageList value={cleaner.languages} />
      {send.isError && <Alert severity="error">{errorText(send.error)}</Alert>}
    </Stack>
  );
}

/** After sending: where the request went, and who else fits the same date, time and languages. */
export function SentDialog({ name, cleanerId, details, languages, fullScreen, onClose }: {
  name: string; cleanerId: string; details: Details; languages: Language[]; fullScreen: boolean; onClose: () => void;
}) {
  const { t } = useTranslation();
  // The form may differ from the search behind it, so the list is asked for again
  const query = new URLSearchParams({
    city: details.cityCode, date: details.startDate, time: details.startTime, durationMinutes: String(details.durationMinutes), frequency: details.frequency,
    ...(languages.length ? { languages: languages.join(',') } : {}),
  });
  const { data, error, refetch } = useQuery({ queryKey: ['search', query.toString()], queryFn: () => api.search(query) });
  const { data: bookings } = useQuery({ queryKey: ['bookings'], queryFn: api.bookings });
  const others = data?.filter((r) => r.cleaner.id !== cleanerId);
  const sentTo = (id: string) => !!bookings?.some((b) => b.cleanerId === id && b.status === 'PENDING' && b.startDate === details.startDate && b.startTime === details.startTime);
  return (
    <Dialog open onClose={onClose} fullScreen={fullScreen} fullWidth maxWidth="sm">
      <DialogTitle sx={{ display: 'flex', gap: 1, alignItems: 'center' }}><CheckCircleRoundedIcon color="success" />{t('request.sentTo', { name })}</DialogTitle>
      <DialogContent>
        <Stack spacing={2}>
          <Alert icon={<NotificationsActiveRoundedIcon />} severity="info">
            <Typography variant="body2">{t('request.where')}</Typography>
            <Typography variant="body2" sx={{ mt: 0.5 }}>{t('request.answerWhere')}</Typography>
          </Alert>
          {error ? <LoadError error={error} retry={refetch} /> : !others ? <Loading /> : !others.length ? <Typography color="text.secondary">{t('request.noOthers')}</Typography> : (
            <>
              <Box>
                <Typography variant="h6" component="h3">{t('request.others', { n: others.length })}</Typography>
                <Typography variant="body2" color="text.secondary">{t('request.othersHint')}</Typography>
              </Box>
              <Stack component="ul" spacing={1.5} sx={{ m: 0, p: 0, listStyle: 'none' }}>
                {others.map((r) => <Other key={r.cleaner.id} result={r} details={details} alreadySent={sentTo(r.cleaner.id)} />)}
              </Stack>
            </>
          )}
        </Stack>
      </DialogContent>
      <DialogActions sx={{ p: 2.5, pt: 1 }}>
        <Button onClick={onClose}>{t('request.backToList')}</Button>
        <Button variant="contained" component={Link} to="/bookings">{t('request.myBookings')}</Button>
      </DialogActions>
    </Dialog>
  );
}
