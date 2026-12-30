import AutorenewRoundedIcon from '@mui/icons-material/AutorenewRounded';
import CalendarTodayRoundedIcon from '@mui/icons-material/CalendarTodayRounded';
import CheckRoundedIcon from '@mui/icons-material/CheckRounded';
import DirectionsCarRoundedIcon from '@mui/icons-material/DirectionsCarRounded';
import LockRoundedIcon from '@mui/icons-material/LockRounded';
import MapRoundedIcon from '@mui/icons-material/MapRounded';
import NotesRoundedIcon from '@mui/icons-material/NotesRounded';
import PaymentsRoundedIcon from '@mui/icons-material/PaymentsRounded';
import PhoneRoundedIcon from '@mui/icons-material/PhoneRounded';
import PlaceRoundedIcon from '@mui/icons-material/PlaceRounded';
import ScheduleRoundedIcon from '@mui/icons-material/ScheduleRounded';
import SmsRoundedIcon from '@mui/icons-material/SmsRounded';
import WhatsAppIcon from '@mui/icons-material/WhatsApp';
import { Alert, Avatar, Box, Button, Card, Chip, Dialog, DialogActions, DialogContent, DialogContentText, DialogTitle, Stack, Typography, alpha } from '@mui/material';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { api } from '../api';
import { ago, endTime, longDate, money } from '../format';
import { useLang } from '../i18n';
import type { Booking, BookingStatus, Contact, ContactMethod, Location, Role } from '../types';
import { AddressForm } from './AddressNeeded';
import { useCities } from './cities';
import { RateBox, StarSummary } from './Stars';
import { useToast } from './Toast';

const COLORS: Record<BookingStatus, 'warning' | 'success' | 'default'> = { PENDING: 'warning', ACCEPTED: 'success', DECLINED: 'default', CANCELLED: 'default', EXPIRED: 'default' };

/** +972501234567 as people here write it: 050-1234567 */
const localPhone = (phone: string) => phone.replace(/^\+972(\d{2})(\d{7})$/, '0$1-$2');

const Fact = ({ icon, children }: { icon: ReactNode; children: ReactNode }) => (
  <Stack direction="row" spacing={1.25} sx={{ alignItems: 'center', '& svg': { color: 'primary.main', fontSize: 20 } }}>{icon}<Typography><bdi>{children}</bdi></Typography></Stack>
);

function ContactButtons({ contact }: { contact: Contact }) {
  const { t } = useTranslation();
  const options: Record<ContactMethod, { href: string; icon: ReactNode; label: string }> = {
    WHATSAPP: { href: `https://wa.me/${contact.whatsapp.replace('+', '')}`, icon: <WhatsAppIcon />, label: t('common.whatsapp') },
    PHONE: { href: `tel:${contact.phone}`, icon: <PhoneRoundedIcon />, label: t('bookings.call') },
    SMS: { href: `sms:${contact.phone}`, icon: <SmsRoundedIcon />, label: t('bookings.sms') },
  };
  // Her preferred way comes first
  const order = (Object.keys(options) as ContactMethod[]).sort((a, b) => Number(b === contact.preferredMethod) - Number(a === contact.preferredMethod));
  return (
    <Stack direction="row" sx={{ flexWrap: 'wrap', gap: 1 }}>
      {order.map((m, i) => (
        <Button key={m} href={options[m].href} target={m === 'WHATSAPP' ? '_blank' : undefined} rel="noopener noreferrer" startIcon={options[m].icon} variant={i === 0 ? 'contained' : 'outlined'} color="success">
          {options[m].label}{m === contact.preferredMethod ? ` · ${t('bookings.preferred')}` : ''}
        </Button>
      ))}
    </Stack>
  );
}

function MapView({ location, city }: { location: Location; city: string }) {
  const { t } = useTranslation();
  const lang = useLang();
  const pinned = location.latitude !== null;
  const place = encodeURIComponent(pinned ? `${location.latitude},${location.longitude}` : `${location.address}, ${city}`);
  return (
    <Box>
      <Box component="iframe" title={t('bookings.mapTitle')} loading="lazy" referrerPolicy="no-referrer" src={`https://www.google.com/maps?q=${place}&hl=${lang}&z=16&output=embed`}
        sx={{ width: '100%', height: 220, border: 0, borderRadius: '14px', display: 'block', bgcolor: 'action.hover' }} />
      <Stack direction="row" spacing={1} sx={{ mt: 1 }}>
        <Button href={location.googleMapsUrl} target="_blank" rel="noopener noreferrer" startIcon={<MapRoundedIcon />}>{t('bookings.map')}</Button>
        <Button href={`https://waze.com/ul?${pinned ? 'll' : 'q'}=${place}&navigate=yes`} target="_blank" rel="noopener noreferrer" startIcon={<DirectionsCarRoundedIcon />}>{t('bookings.waze')}</Button>
      </Stack>
    </Box>
  );
}

export function BookingCard({ booking: b, role, highlight }: { booking: Booking; role: Role; highlight: boolean }) {
  const { t } = useTranslation();
  const lang = useLang();
  const { nameOf } = useCities();
  const toast = useToast();
  const queries = useQueryClient();
  const [confirming, setConfirming] = useState(false);
  const card = useRef<HTMLDivElement>(null);
  const cleaner = role === 'CLEANER';
  const title = cleaner ? (b.contact?.name ?? t('bookings.newClient')) : b.cleanerName;

  useEffect(() => { if (highlight) card.current?.scrollIntoView({ block: 'center' }); }, [highlight]);
  const answer = useMutation({
    mutationFn: (action: 'accept' | 'decline' | 'cancel') => api.answer(b.id, action),
    onSuccess: (_, action) => toast.ok(t(`bookings.${{ accept: 'accepted', decline: 'declined', cancel: 'cancelled' }[action]}`)),
    onError: toast.fail,
    onSettled: () => {
      setConfirming(false);
      for (const key of ['bookings', 'calendar', 'search']) void queries.invalidateQueries({ queryKey: [key] });
    },
  });
  const resend = useMutation({
    mutationFn: () => api.book({
      cleanerId: b.cleanerId, cityCode: b.cityCode, address: b.location?.address ?? '', latitude: b.location?.latitude ?? null, longitude: b.location?.longitude ?? null,
      startDate: b.startDate, startTime: b.startTime, durationMinutes: b.durationMinutes, frequency: b.frequency, note: b.note, resend: true,
    }),
    onSuccess: () => toast.ok(t('request.sentTo', { name: b.cleanerName })),
    onError: toast.fail,
    onSettled: () => queries.invalidateQueries({ queryKey: ['bookings'] }),
  });
  const canCancel = (b.status === 'ACCEPTED' && !(b.canRate && b.frequency === 'ONE_TIME')) || (b.status === 'PENDING' && !cleaner);

  return (
    <Card ref={card} sx={{ p: { xs: 2, sm: 3 }, ...(highlight && { borderColor: 'primary.main', borderWidth: 2 }) }}>
      <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center', mb: 2 }}>
        <Avatar sx={{ bgcolor: 'primary.main', color: 'primary.contrastText' }}>{cleaner && !b.contact ? <LockRoundedIcon /> : title.charAt(0)}</Avatar>
        <Box sx={{ flex: 1, minWidth: 0 }}>
          <Typography variant="h6" component="h2" noWrap><bdi>{title}</bdi></Typography>
          <StarSummary value={b.otherRating} />
          <Typography variant="body2" color="text.secondary">{ago(b.createdAt, lang)}</Typography>
        </Box>
        <Chip label={t(`status.${b.status}`)} color={COLORS[b.status]} />
      </Stack>
      <Box sx={{ display: 'grid', gap: 1.25, gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' } }}>
        <Fact icon={<CalendarTodayRoundedIcon />}>{b.frequency === 'ONE_TIME' ? longDate(b.startDate, lang) : t('bookings.firstVisit', { date: longDate(b.startDate, lang) })}</Fact>
        <Fact icon={<ScheduleRoundedIcon />}>{`${b.startTime}–${endTime(b.startTime, b.durationMinutes)}`}</Fact>
        <Fact icon={<AutorenewRoundedIcon />}>{t(`freq.${b.frequency}`)}</Fact>
        <Fact icon={<PaymentsRoundedIcon />}>{`${money(b.visitTotal, lang)} (${money(b.pricePerHour, lang)} ${t('common.perHour')}${b.transportPrice ? ` + ${money(b.transportPrice, lang)} ${t('common.transport')}` : ''})`}</Fact>
        <Fact icon={<PlaceRoundedIcon />}>{b.location?.address && <><bdi>{b.location.address}</bdi>, </>}<bdi>{nameOf(b.cityCode)}</bdi></Fact>
        {b.note && <Fact icon={<NotesRoundedIcon />}>{b.note}</Fact>}
      </Box>

      {b.canRate && <RateBox booking={b} name={title} role={role} />}
      {b.status === 'PENDING' && (
        <Typography color="text.secondary" variant="body2" sx={{ mt: 2, display: 'flex', gap: 1, alignItems: 'center' }}>
          {cleaner ? <LockRoundedIcon fontSize="small" /> : <ScheduleRoundedIcon fontSize="small" />}{t(cleaner ? 'bookings.hiddenUntil' : 'bookings.waiting')}
        </Typography>
      )}
      {b.contact && (
        <Stack spacing={1.5} sx={{ mt: 2.5, p: 2, borderRadius: '14px', bgcolor: (th) => alpha(th.palette.success.main, 0.1) }}>
          <Stack direction="row" spacing={1.25} sx={{ alignItems: 'center' }}>
            <PhoneRoundedIcon color="success" />
            <Typography variant="h6" component="a" href={`tel:${b.contact.phone}`} aria-label={`${t('bookings.call')} ${localPhone(b.contact.phone)}`} sx={{ color: 'inherit' }}><span dir="ltr">{localPhone(b.contact.phone)}</span></Typography>
          </Stack>
          <ContactButtons contact={b.contact} />
          {b.contact.contactFrom && <Typography variant="body2" color="text.secondary">{t('bookings.contactBetween', { from: b.contact.contactFrom, to: b.contact.contactTo })}</Typography>}
        </Stack>
      )}
      {b.addressNeeded && (cleaner ? <Alert severity="info" sx={{ mt: 2.5 }}>{t('bookings.waitingAddress')}</Alert> : <AddressForm booking={b} />)}
      {cleaner && b.location && <Box sx={{ mt: 2.5 }}><MapView location={b.location} city={nameOf(b.cityCode)} /></Box>}

      <Stack direction="row" spacing={1.5} sx={{ mt: 2.5 }}>
        {cleaner && b.status === 'PENDING' && (
          <>
            <Button size="large" variant="contained" color="success" startIcon={<CheckRoundedIcon />} disabled={answer.isPending} onClick={() => answer.mutate('accept')} sx={{ flex: { xs: 1, sm: 'none' } }}>{t('bookings.accept')}</Button>
            <Button size="large" color="inherit" disabled={answer.isPending} onClick={() => answer.mutate('decline')}>{t('bookings.decline')}</Button>
          </>
        )}
        {!cleaner && b.status === 'PENDING' && <Button variant="outlined" loading={resend.isPending} onClick={() => resend.mutate()}>{t('request.sendAgain')}</Button>}
        {canCancel && <Button color="error" onClick={() => setConfirming(true)}>{t(b.status === 'PENDING' ? 'bookings.cancelRequest' : 'bookings.cancelVisit')}</Button>}
      </Stack>
      <Dialog open={confirming} onClose={() => setConfirming(false)}>
        <DialogTitle>{t('bookings.confirmCancel')}</DialogTitle>
        <DialogContent><DialogContentText>{t('bookings.confirmCancelText')}</DialogContentText></DialogContent>
        <DialogActions>
          <Button onClick={() => setConfirming(false)}>{t('bookings.keep')}</Button>
          <Button color="error" variant="contained" loading={answer.isPending} onClick={() => answer.mutate('cancel')}>{t('bookings.yesCancel')}</Button>
        </DialogActions>
      </Dialog>
    </Card>
  );
}
