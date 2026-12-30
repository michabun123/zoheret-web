import EventAvailableRoundedIcon from '@mui/icons-material/EventAvailableRounded';
import HistoryRoundedIcon from '@mui/icons-material/HistoryRounded';
import HourglassTopRoundedIcon from '@mui/icons-material/HourglassTopRounded';
import SearchRoundedIcon from '@mui/icons-material/SearchRounded';
import { Button, Stack, Tab, Tabs, useMediaQuery, useTheme } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import dayjs from 'dayjs';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, useParams } from 'react-router-dom';
import { api } from '../api';
import pictureHe from '../assets/booking-he.webp';
import picture from '../assets/booking.webp';
import { useAuth } from '../auth';
import { BookingCard } from '../components/BookingCard';
import { EmptyState, LoadError, Loading, PictureTitle } from '../components/ui';
import { ISO } from '../format';
import type { Booking } from '../types';

const TABS = ['pending', 'active', 'history'] as const;
type TabKey = (typeof TABS)[number];
const ICONS = { pending: <HourglassTopRoundedIcon />, active: <EventAvailableRoundedIcon />, history: <HistoryRoundedIcon /> };

function tabOf(b: Booking): TabKey {
  if (b.status === 'PENDING') return 'pending';
  const over = b.frequency === 'ONE_TIME' && b.startDate < dayjs().format(ISO);
  return b.status === 'ACCEPTED' && !over ? 'active' : 'history';
}

export function BookingsPage() {
  const { t, i18n } = useTranslation();
  const user = useAuth().user!;
  const { id } = useParams();
  const wide = useMediaQuery(useTheme().breakpoints.up('sm'));
  const [picked, setPicked] = useState<{ id?: string; tab: TabKey } | null>(null);
  const { data, error, refetch } = useQuery({ queryKey: ['bookings'], queryFn: api.bookings, refetchInterval: 30_000 });
  if (error && !data) return <LoadError error={error} retry={refetch} />;
  if (!data) return <Loading />;

  // A link from a notification opens the tab where that booking is now, until another tab is chosen
  const linked = data.find((b) => b.id === id);
  const lists: Record<TabKey, Booking[]> = { pending: [], active: [], history: [] };
  data.forEach((b) => lists[tabOf(b)].push(b));
  // What still needs an address comes first
  lists.active.sort((a, b) => Number(b.addressNeeded) - Number(a.addressNeeded));
  const tab = picked && picked.id === id ? picked.tab : linked ? tabOf(linked) : data.some((b) => b.addressNeeded && user.role === 'CLIENT') ? 'active' : lists.pending.length || !lists.active.length ? 'pending' : 'active';
  const key = { pending: 'emptyPending', active: 'emptyActive', history: 'emptyHistory' }[tab];

  return (
    <>
      <PictureTitle hebrew={pictureHe} other={picture} title={t(user.role === 'CLEANER' ? 'nav.requests' : 'nav.bookings')} />
      <Tabs key={i18n.language} value={tab} onChange={(_, v) => setPicked({ id, tab: v })} variant="fullWidth" sx={{ mb: 2.5, borderBottom: 1, borderColor: 'divider' }}>
        {TABS.map((k) => <Tab key={k} value={k} icon={ICONS[k]} iconPosition={wide ? 'start' : 'top'} label={`${t(`bookings.${k}`)}${lists[k].length && k !== 'history' ? ` (${lists[k].length})` : ''}`} />)}
      </Tabs>
      {lists[tab].length ? (
        <Stack spacing={2} sx={{ maxWidth: 860, mx: 'auto' }}>{lists[tab].map((b) => <BookingCard key={b.id} booking={b} role={user.role} highlight={b.id === id} />)}</Stack>
      ) : (
        <EmptyState title={t(`bookings.${key}`)} action={user.role === 'CLIENT' && tab !== 'history' ? <Button component={Link} to="/search" variant="contained" startIcon={<SearchRoundedIcon />}>{t('home.find')}</Button> : undefined} />
      )}
    </>
  );
}
