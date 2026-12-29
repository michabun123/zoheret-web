import BeachAccessRoundedIcon from '@mui/icons-material/BeachAccessRounded';
import CalendarMonthRoundedIcon from '@mui/icons-material/CalendarMonthRounded';
import ChevronLeftRoundedIcon from '@mui/icons-material/ChevronLeftRounded';
import ChevronRightRoundedIcon from '@mui/icons-material/ChevronRightRounded';
import EditCalendarRoundedIcon from '@mui/icons-material/EditCalendarRounded';
import { Box, Button, ButtonBase, Card, Chip, IconButton, Stack, Typography, alpha, useTheme } from '@mui/material';
import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import dayjs from 'dayjs';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { api } from '../api';
import { useCities } from '../components/cities';
import { useToast } from '../components/Toast';
import { LoadError, Loading, PageTitle } from '../components/ui';
import { ISO, endTime, longDate, monthGrid } from '../format';
import { useLang } from '../i18n';
import { DAYS } from '../types';

export function CalendarPage() {
  const { t } = useTranslation();
  const lang = useLang();
  const theme = useTheme();
  const { nameOf } = useCities();
  const toast = useToast();
  const queries = useQueryClient();
  const today = dayjs().format(ISO);
  const [month, setMonth] = useState(() => dayjs().startOf('month'));
  const [day, setDay] = useState(today);
  const grid = monthGrid(month);
  const from = grid[0].format(ISO);
  const to = grid.at(-1)!.format(ISO);
  const { data, error, refetch } = useQuery({ queryKey: ['calendar', from, to], queryFn: () => api.calendar(from, to), placeholderData: keepPreviousData });
  const dayOff = useMutation({
    mutationFn: (off: boolean) => api.setDayOff(day, off),
    onError: toast.fail,
    onSettled: () => queries.invalidateQueries({ queryKey: ['calendar'] }),
  });
  if (error) return <LoadError error={error} retry={refetch} />;
  if (!data) return <Loading />;

  const go = (step: number) => { const next = month.add(step, 'month'); setMonth(next); setDay(next.isSame(dayjs(), 'month') ? today : next.format(ISO)); };
  const rtl = theme.direction === 'rtl';
  const Back = rtl ? ChevronRightRoundedIcon : ChevronLeftRoundedIcon;
  const Forward = rtl ? ChevronLeftRoundedIcon : ChevronRightRoundedIcon;
  const visits = data.visits.filter((v) => v.date === day);
  const hours = data.workDays.find((w) => w.dayOfWeek === DAYS[dayjs(day).day()]);
  const isOff = data.daysOff.includes(day);

  return (
    <>
      <PageTitle icon={<CalendarMonthRoundedIcon />} title={t('calendar.title')} action={<Button component={Link} to="/profile" startIcon={<EditCalendarRoundedIcon />}>{t('calendar.editHours')}</Button>} />
      <Box sx={{ display: 'grid', gap: 2.5, gridTemplateColumns: { xs: '1fr', md: '1.7fr 1fr' }, alignItems: 'start' }}>
        <Card sx={{ p: { xs: 1.5, sm: 2.5 } }}>
          <Stack direction="row" sx={{ alignItems: 'center', mb: 1.5 }}>
            <IconButton aria-label={t('calendar.prev')} onClick={() => go(-1)}><Back /></IconButton>
            <Typography variant="h6" component="h2" sx={{ flex: 1, textAlign: 'center' }}>{month.format('MMMM YYYY')}</Typography>
            <IconButton aria-label={t('calendar.next')} onClick={() => go(1)}><Forward /></IconButton>
          </Stack>
          <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(7, minmax(0, 1fr))', gap: { xs: 0.5, sm: 0.75 } }}>
            {DAYS.map((d) => <Typography key={d} variant="body2" color="text.secondary" sx={{ textAlign: 'center', pb: 0.5 }}>{t(`dayShort.${d}`)}</Typography>)}
            {grid.map((d) => {
              const iso = d.format(ISO);
              const mine = data.visits.filter((v) => v.date === iso);
              const off = data.daysOff.includes(iso);
              const works = !off && data.workDays.some((w) => w.dayOfWeek === DAYS[d.day()]);
              return (
                <ButtonBase key={iso} onClick={() => setDay(iso)} aria-pressed={iso === day} aria-label={`${longDate(iso, lang)}${mine.length ? `, ${mine.length}` : ''}${off ? `, ${t('calendar.dayOff')}` : ''}`}
                  sx={{
                    flexDirection: 'column', justifyContent: 'flex-start', minHeight: { xs: 54, sm: 76 }, p: 0.75, borderRadius: '14px', border: 2, fontSize: '1rem',
                    borderColor: iso === day ? 'primary.main' : 'transparent', opacity: d.isSame(month, 'month') ? 1 : 0.4,
                    bgcolor: off ? (th) => alpha(th.palette.warning.main, 0.16) : works ? (th) => alpha(th.palette.primary.main, 0.08) : undefined,
                  }}>
                  <Box sx={{ width: 28, height: 28, lineHeight: '28px', borderRadius: 14, ...(iso === today && { bgcolor: 'primary.main', color: 'primary.contrastText' }) }}>{d.date()}</Box>
                  {off ? <BeachAccessRoundedIcon color="warning" sx={{ fontSize: 18, mt: 0.5 }} /> : (
                    <Stack direction="row" sx={{ gap: 0.5, mt: 0.75, flexWrap: 'wrap', justifyContent: 'center' }}>
                      {mine.slice(0, 3).map((v) => <Box key={v.bookingId} sx={{ width: 9, height: 9, borderRadius: 5, bgcolor: v.confirmed ? 'success.main' : 'transparent', border: 2, borderColor: v.confirmed ? 'success.main' : 'warning.main' }} />)}
                    </Stack>
                  )}
                </ButtonBase>
              );
            })}
          </Box>
          <Stack direction="row" spacing={2} sx={{ mt: 2, justifyContent: 'center', color: 'text.secondary', typography: 'body2' }}>
            <span><Box component="span" sx={{ display: 'inline-block', width: 9, height: 9, borderRadius: 5, bgcolor: 'success.main', marginInlineEnd: '6px' }} />{t('calendar.confirmed')}</span>
            <span><Box component="span" sx={{ display: 'inline-block', width: 9, height: 9, borderRadius: 5, border: 2, borderColor: 'warning.main', marginInlineEnd: '6px' }} />{t('calendar.waiting')}</span>
          </Stack>
        </Card>
        <Card sx={{ p: 2.5 }} aria-live="polite">
          <Typography variant="h6" component="h2">{longDate(day, lang)}</Typography>
          <Typography color="text.secondary" sx={{ mb: 2 }}>{isOff ? t('calendar.dayOff') : hours ? t('calendar.works', { from: hours.startTime, to: hours.endTime }) : t('calendar.noWork')}</Typography>
          <Stack spacing={1}>
            {!visits.length && <Typography>{t('calendar.nothing')}</Typography>}
            {visits.map((v) => (
              <ButtonBase key={v.bookingId} component={Link} to={`/bookings/${v.bookingId}`} sx={{ p: 1.5, borderRadius: '14px', bgcolor: 'action.hover', justifyContent: 'space-between', gap: 1 }}>
                <Box sx={{ textAlign: 'start' }}><Typography sx={{ fontWeight: 600 }}>{`${v.startTime}–${endTime(v.startTime, v.durationMinutes)}`}</Typography><Typography variant="body2">{nameOf(v.cityCode)}</Typography></Box>
                <Chip size="small" color={v.confirmed ? 'success' : 'warning'} label={t(v.confirmed ? 'calendar.confirmed' : 'calendar.waiting')} />
              </ButtonBase>
            ))}
          </Stack>
          {day >= today && (hours || isOff) && (
            <Button sx={{ mt: 2.5 }} fullWidth variant="outlined" color={isOff ? 'primary' : 'warning'} startIcon={<BeachAccessRoundedIcon />} loading={dayOff.isPending} loadingPosition="start" onClick={() => dayOff.mutate(!isOff)}>{t(isOff ? 'calendar.undoOff' : 'calendar.makeOff')}</Button>
          )}
        </Card>
      </Box>
    </>
  );
}
