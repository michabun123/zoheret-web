import LockRoundedIcon from '@mui/icons-material/LockRounded';
import SendRoundedIcon from '@mui/icons-material/SendRounded';
import { Alert, Box, Button, Dialog, DialogActions, DialogContent, DialogTitle, MenuItem, Stack, TextField, Typography, useMediaQuery, useTheme } from '@mui/material';
import { DatePicker } from '@mui/x-date-pickers';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import dayjs from 'dayjs';
import { useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { api, type BookingInput } from '../api';
import { ISO, money, timeOptions } from '../format';
import { useLang } from '../i18n';
import { DAYS, FREQUENCIES, type ClientProfile, type Frequency, type Language, type SearchResult } from '../types';
import { AddressField, type Place } from './AddressField';
import { useCities } from './cities';
import { SentDialog } from './SentDialog';
import { useErrorText } from './Toast';
import { TimeSelect } from './ui';

export interface Wanted { city: string; date: string; time: string; duration: number; frequency: Frequency }
export const DURATIONS = Array.from({ length: 21 }, (_, i) => 120 + i * 30).filter((m) => m <= 600);

export function RequestDialog({ result, wanted, languages, profile, onClose }: { result: SearchResult; wanted: Wanted; languages: Language[]; profile: ClientProfile | undefined; onClose: () => void }) {
  const { t } = useTranslation();
  const lang = useLang();
  const { nameOf } = useCities();
  const full = useMediaQuery(useTheme().breakpoints.down('sm'));
  const queries = useQueryClient();
  const errorText = useErrorText();
  const homeHere = profile?.cityCode === wanted.city ? profile : undefined;
  const [date, setDate] = useState(wanted.date);
  const [time, setTime] = useState(wanted.time);
  const [duration, setDuration] = useState(wanted.duration);
  const [frequency, setFrequency] = useState(wanted.frequency);
  const [note, setNote] = useState('');
  const [place, setPlace] = useState<Place>({ address: homeHere?.address ?? '', latitude: homeHere?.latitude ?? null, longitude: homeHere?.longitude ?? null });

  const { cleaner, pricePerHour, transportPrice } = result;
  const workDay = cleaner.workDays.find((d) => date && d.dayOfWeek === DAYS[dayjs(date).day()]);
  const details: Omit<BookingInput, 'cleanerId'> = { cityCode: wanted.city, ...place, startDate: date, startTime: time, durationMinutes: duration, frequency, note };
  const send = useMutation({
    mutationFn: () => api.book({ ...details, cleanerId: cleaner.id }),
    onSuccess: () => { void queries.invalidateQueries({ queryKey: ['bookings'] }); },
  });
  // Send stays active, and pressing it shows what is missing
  const [tried, setTried] = useState(false);
  const addressInput = useRef<HTMLInputElement>(null);
  const missing = { date: !date, time: !time, address: !place.address.trim() };
  const submit = () => {
    setTried(true);
    if (missing.address) addressInput.current?.focus();
    if (!missing.date && !missing.time && !missing.address) send.mutate();
  };

  if (send.isSuccess) return <SentDialog name={cleaner.name} cleanerId={cleaner.id} details={details} languages={languages} fullScreen={full} onClose={onClose} />;

  return (
    <Dialog open onClose={onClose} fullScreen={full} fullWidth maxWidth="sm">
      <DialogTitle>{t('request.title', { name: cleaner.name })}</DialogTitle>
      <DialogContent>
        <Stack spacing={2} sx={{ pt: 1 }}>
          <Box sx={{ display: 'grid', gap: 2, gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' } }}>
            <DatePicker label={t('common.date')} value={date ? dayjs(date) : null} disablePast format="DD/MM/YYYY"
              shouldDisableDate={(d) => !cleaner.workDays.some((w) => w.dayOfWeek === DAYS[d.day()])}
              onChange={(d) => setDate(d?.isValid() ? d.format(ISO) : '')}
              slotProps={{ textField: tried && missing.date ? { error: true, helperText: t('request.needDate') } : {} }} />
            <TimeSelect label={t('common.time')} value={time} onChange={setTime} error={tried && missing.time ? t('request.needTime') : undefined}
              options={timeOptions(6, 21).filter((o) => !workDay || (o >= workDay.startTime && o < workDay.endTime))} />
            <TextField select label={t('common.duration')} value={duration} onChange={(e) => setDuration(Number(e.target.value))}>
              {DURATIONS.map((m) => <MenuItem key={m} value={m}>{t('common.hours', { n: m / 60 })}</MenuItem>)}
            </TextField>
            <TextField select label={t('common.frequency')} value={frequency} onChange={(e) => setFrequency(e.target.value as Frequency)}>
              {FREQUENCIES.map((f) => <MenuItem key={f} value={f}>{t(`freq.${f}`)}</MenuItem>)}
            </TextField>
          </Box>
          <AddressField cityName={nameOf(wanted.city)} value={place} onChange={setPlace} required inputRef={addressInput}
            error={tried && missing.address ? t('request.needAddress') : undefined} />
          <TextField label={t('request.note')} placeholder={t('request.noteHint')} value={note} onChange={(e) => setNote(e.target.value)} multiline minRows={2} slotProps={{ htmlInput: { maxLength: 500, dir: 'auto' } }} />
          <Stack direction="row" sx={{ justifyContent: 'space-between', alignItems: 'baseline', bgcolor: 'action.hover', p: 2, borderRadius: '14px' }}>
            <Typography>{t('request.summary')}</Typography>
            <Typography variant="h5" component="span" color="primary">{money(Math.round((pricePerHour * duration) / 60) + transportPrice, lang)}</Typography>
          </Stack>
          <Alert icon={<LockRoundedIcon />} severity="info">{t('request.privacy')}</Alert>
          {send.isError && <Alert severity="error">{errorText(send.error)}</Alert>}
        </Stack>
      </DialogContent>
      <DialogActions sx={{ p: 2.5, pt: 1 }}>
        <Button onClick={onClose}>{t('common.cancel')}</Button>
        <Button variant="contained" size="large" loading={send.isPending} onClick={submit} endIcon={<SendRoundedIcon sx={{ transform: lang === 'he' ? 'scaleX(-1)' : undefined }} />}>{t('request.send')}</Button>
      </DialogActions>
    </Dialog>
  );
}
