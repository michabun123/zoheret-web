import CancelRoundedIcon from '@mui/icons-material/CancelRounded';
import CheckCircleRoundedIcon from '@mui/icons-material/CheckCircleRounded';
import EventBusyRoundedIcon from '@mui/icons-material/EventBusyRounded';
import MarkEmailUnreadRoundedIcon from '@mui/icons-material/MarkEmailUnreadRounded';
import PlaceRoundedIcon from '@mui/icons-material/PlaceRounded';
import NotificationsRoundedIcon from '@mui/icons-material/NotificationsRounded';
import { ButtonBase, Box, Stack, Typography, alpha } from '@mui/material';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { api } from '../api';
import { EmptyState, IconBadge, LoadError, Loading, PageTitle } from '../components/ui';
import { ago } from '../format';
import { useLang } from '../i18n';

const LOOK = {
  NEW_REQUEST: { icon: <MarkEmailUnreadRoundedIcon />, color: 'primary' },
  REQUEST_ACCEPTED: { icon: <CheckCircleRoundedIcon />, color: 'success' },
  REQUEST_DECLINED: { icon: <CancelRoundedIcon />, color: 'warning' },
  BOOKING_CANCELLED: { icon: <EventBusyRoundedIcon />, color: 'warning' },
  ADDRESS_ADDED: { icon: <PlaceRoundedIcon />, color: 'success' },
} as const;

export function NotificationsPage() {
  const { t } = useTranslation();
  const lang = useLang();
  const queries = useQueryClient();
  const { data, error, refetch } = useQuery({ queryKey: ['notifications'], queryFn: api.notifications });
  const { mutate: readAll } = useMutation({ mutationFn: api.readAll, onSuccess: () => queries.setQueryData(['unread'], { unread: 0 }) });
  // Seeing the list is reading it; the highlight stays until the page is opened again
  const hasUnread = data?.some((n) => !n.read);
  useEffect(() => { if (hasUnread) readAll(); }, [hasUnread, readAll]);

  if (error && !data) return <LoadError error={error} retry={refetch} />;
  if (!data) return <Loading />;
  return (
    <Box sx={{ maxWidth: 720, mx: 'auto' }}>
      <PageTitle icon={<NotificationsRoundedIcon />} title={t('notif.title')} />
      {!data.length && <EmptyState title={t('notif.empty')} />}
      <Stack spacing={1}>
        {data.map((n) => (
          <ButtonBase key={n.id} component={Link} to={`/bookings/${n.bookingId}`} sx={{ p: 2, borderRadius: '16px', gap: 2, justifyContent: 'flex-start', textAlign: 'start', bgcolor: n.read ? 'background.paper' : (th) => alpha(th.palette.primary.main, 0.1) }}>
            <IconBadge color={LOOK[n.type].color}>{LOOK[n.type].icon}</IconBadge>
            <Box><Typography sx={{ fontWeight: n.read ? 400 : 600 }}>{t(`notif.${n.type}`)}</Typography><Typography variant="body2" color="text.secondary">{ago(n.createdAt, lang)}</Typography></Box>
          </ButtonBase>
        ))}
      </Stack>
    </Box>
  );
}
