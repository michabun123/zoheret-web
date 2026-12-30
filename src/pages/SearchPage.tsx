import AutorenewRoundedIcon from '@mui/icons-material/AutorenewRounded';
import HourglassTopRoundedIcon from '@mui/icons-material/HourglassTopRounded';
import EventBusyRoundedIcon from '@mui/icons-material/EventBusyRounded';
import PlaceRoundedIcon from '@mui/icons-material/PlaceRounded';
import EventRoundedIcon from '@mui/icons-material/EventRounded';
import StarRoundedIcon from '@mui/icons-material/StarRounded';
import SendRoundedIcon from '@mui/icons-material/SendRounded';
import { Avatar, Box, Button, Card, Chip, MenuItem, Stack, TextField, ToggleButton, ToggleButtonGroup, Tooltip, Typography } from '@mui/material';
import { DatePicker } from '@mui/x-date-pickers';
import { useQuery } from '@tanstack/react-query';
import dayjs from 'dayjs';
import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { api } from '../api';
import pictureHe from '../assets/search-he.webp';
import picture from '../assets/search.webp';
import { useAuth } from '../auth';
import { CityPicker, useCities } from '../components/cities';
import { DURATIONS, RequestDialog, type Wanted } from '../components/RequestDialog';
import { GOLD, StarSummary } from '../components/Stars';
import { EmptyState, LanguageList, LanguagePicker, LoadError, Loading, PictureTitle, TimeSelect } from '../components/ui';
import { ISO, money, nextWeekday, timeOptions } from '../format';
import { useLang } from '../i18n';
import { DAYS, FREQUENCIES, LANGUAGES, type Frequency, type Language, type SearchResult } from '../types';

/** Lowest average to show; 0 is any, also those without ratings. */
const STARS = [0, 3, 4, 4.5];

/** The filters live in the address bar, so going back, sharing or signing in keeps the search. */
function useFilters() {
  const [params, setParams] = useSearchParams();
  const frequency = params.get('frequency') as Frequency;
  const date = params.get('date') ?? '';
  const wanted: Wanted = {
    city: params.get('city') ?? '',
    date: dayjs(date, ISO).isValid() && date >= dayjs().format(ISO) ? date : '',
    time: /^\d\d:\d\d$/.test(params.get('time') ?? '') ? params.get('time')! : '',
    duration: DURATIONS.includes(Number(params.get('duration'))) ? Number(params.get('duration')) : 180,
    frequency: FREQUENCIES.includes(frequency) ? frequency : 'WEEKLY',
  };
  const languages = (params.get('languages')?.split(',') ?? []).filter((l): l is Language => LANGUAGES.includes(l as Language));
  const set = (changes: Record<string, string>) => setParams((old) => {
    const next = new URLSearchParams(old);
    for (const [k, v] of Object.entries(changes)) if (v) next.set(k, v); else next.delete(k);
    return next;
  }, { replace: true });
  const stars = STARS.find((n) => n === Number(params.get('stars'))) ?? 0;
  return { wanted, languages, stars, availableOnly: !!wanted.date && params.get('show') === 'available', set, untouched: params.size === 0 };
}

function ResultCard({ result, city, duration, waiting, notFree, otherLanguages, onRequest }: { result: SearchResult; city: string; duration: number; waiting: boolean; notFree: boolean; otherLanguages: boolean; onRequest: () => void }) {
  const { t } = useTranslation();
  const lang = useLang();
  const { user } = useAuth();
  const { cleaner, pricePerHour, transportPrice, visitTotal } = result;
  const { nameOf } = useCities();
  // The chosen city comes first: the prices on the card are for it
  const cities = cleaner.cities.map((c) => nameOf(c.cityCode)).sort((a, b) => Number(b === city) - Number(a === city) || a.localeCompare(b, lang));
  const isCleaner = user?.role === 'CLEANER';
  return (
    <Card component="article" sx={{ p: 2.5, display: 'flex', flexDirection: 'column', gap: 2, transition: 'box-shadow .2s, transform .2s', '&:hover': { boxShadow: '0 10px 28px rgba(0,50,100,.14)', transform: 'translateY(-2px)' } }}>
      <Stack direction="row" spacing={2} sx={{ alignItems: 'center' }}>
        <Avatar sx={{ width: 56, height: 56, fontSize: '1.5rem', fontWeight: 600, bgcolor: 'primary.main', color: 'primary.contrastText' }}>{cleaner.name.charAt(0)}</Avatar>
        <Box sx={{ flex: 1, minWidth: 0 }}>
          <Typography variant="h6" component="h2" noWrap><bdi>{cleaner.name}</bdi></Typography>
          <StarSummary value={cleaner.rating} />
        </Box>
        <Box sx={{ textAlign: 'end' }}>
          <Typography variant="h5" component="p" color="primary">{money(pricePerHour, lang)}</Typography>
          <Typography variant="caption" color="text.secondary">{t('common.perHour')}</Typography>
        </Box>
      </Stack>
      {(notFree || otherLanguages) && (
        <Stack direction="row" sx={{ gap: 1, flexWrap: 'wrap' }}>
          {notFree && <Chip color="error" icon={<EventBusyRoundedIcon />} label={t('search.notFree')} sx={{ fontWeight: 600 }} />}
          {otherLanguages && <Chip variant="outlined" label={t('search.otherLanguages')} />}
        </Stack>
      )}
      {waiting && <Chip color="warning" icon={<HourglassTopRoundedIcon />} label={t('search.waiting')} sx={{ alignSelf: 'flex-start' }} />}
      <Stack component="ul" direction="row" aria-label={t('search.cities')} sx={{ gap: 0.75, flexWrap: 'wrap', alignItems: 'center', m: 0, p: 0, listStyle: 'none' }}>
        <PlaceRoundedIcon aria-hidden color="primary" fontSize="small" />
        {cities.map((c) => <Chip key={c} component="li" size="small" label={c} color={c === city ? 'primary' : 'default'} variant={c === city ? 'filled' : 'outlined'} />)}
      </Stack>
      <LanguageList value={cleaner.languages} />
      {cleaner.about && <Typography dir="auto" sx={{ display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>{cleaner.about}</Typography>}
      <Stack direction="row" sx={{ gap: 0.5, flexWrap: 'wrap' }} aria-label={t('search.days')}>
        {DAYS.map((d) => {
          const w = cleaner.workDays.find((x) => x.dayOfWeek === d);
          const chip = <Chip key={d} size="small" label={t(`dayShort.${d}`)} variant={w ? 'filled' : 'outlined'} color={w ? 'success' : 'default'} sx={{ opacity: w ? 1 : 0.4 }} />;
          return w ? <Tooltip key={d} title={`${w.startTime}–${w.endTime}`}>{chip}</Tooltip> : chip;
        })}
      </Stack>
      <Stack direction="row" spacing={2} sx={{ alignItems: 'center', justifyContent: 'space-between', mt: 'auto' }}>
        <Box>
          <Typography sx={{ fontWeight: 600 }}>{money(visitTotal, lang)} <Typography component="span" variant="body2" color="text.secondary">{t('search.total')} · {t('common.hours', { n: duration / 60 })}</Typography></Typography>
          <Typography variant="body2" color="text.secondary">{transportPrice ? `${t('common.transport')}: ${money(transportPrice, lang)}` : t('common.noTransport')}</Typography>
        </Box>
        <Tooltip title={isCleaner ? t('search.cleanerCannot') : ''}>
          <span><Button variant="contained" disabled={isCleaner} onClick={onRequest} endIcon={<SendRoundedIcon sx={{ transform: lang === 'he' ? 'scaleX(-1)' : undefined }} />}>{t('search.request')}</Button></span>
        </Tooltip>
      </Stack>
    </Card>
  );
}

export function SearchPage() {
  const { t } = useTranslation();
  const lang = useLang();
  const { user } = useAuth();
  const navigate = useNavigate();
  const { nameOf } = useCities();
  const { wanted, languages, stars, availableOnly, set, untouched } = useFilters();
  const [chosen, setChosen] = useState<{ result: SearchResult; wanted: Wanted } | null>(null);
  const { data: profile } = useQuery({ queryKey: ['client-profile'], queryFn: api.clientProfile, enabled: user?.role === 'CLIENT' });
  const { data: bookings } = useQuery({ queryKey: ['bookings'], queryFn: api.bookings, enabled: user?.role === 'CLIENT' });

  // The first visit starts from the client's own city and usual time
  const filled = useRef(false);
  useEffect(() => {
    if (filled.current || !profile?.cityCode) return;
    filled.current = true;
    if (!untouched) return;
    set({
      city: profile.cityCode,
      date: profile.preferredDay ? nextWeekday(DAYS.indexOf(profile.preferredDay)).format(ISO) : '',
      time: profile.preferredTime ?? '',
      duration: profile.durationMinutes ? String(profile.durationMinutes) : '',
      frequency: profile.frequency ?? '',
    });
  }, [profile, set, untouched]);

  // Stars apply to every list below, so lower rated ones are never shown
  const everyone = new URLSearchParams({ city: wanted.city, durationMinutes: String(wanted.duration), frequency: wanted.frequency });
  if (stars) everyone.set('minRating', String(stars));
  const query = new URLSearchParams(everyone);
  if (wanted.date) query.set('date', wanted.date);
  if (wanted.date && wanted.time) query.set('time', wanted.time);
  if (languages.length) query.set('languages', languages.join(','));
  const { data, error, isPending, refetch } = useQuery({ queryKey: ['search', query.toString()], queryFn: () => api.search(query), enabled: !!wanted.city });

  // Everyone else in the city, for when the filters leave too few
  const { data: all } = useQuery({ queryKey: ['search', everyone.toString()], queryFn: () => api.search(everyone), enabled: !!wanted.city });
  // Who is free is asked without the languages, so that a card can show both reasons
  const atThatTime = new URLSearchParams(query);
  atThatTime.delete('languages');
  const { data: free } = useQuery({ queryKey: ['search', atThatTime.toString()], queryFn: () => api.search(atThatTime), enabled: !!wanted.city });
  const isFree = (r: SearchResult) => !wanted.date || !!free?.some((f) => f.cleaner.id === r.cleaner.id);
  const others = data && all && free ? all.filter((r) => !data.some((m) => m.cleaner.id === r.cleaner.id) && (!availableOnly || isFree(r))) : [];
  const speaks = (r: SearchResult) => !languages.length || r.cleaner.languages.some((l) => languages.includes(l));

  const request = (result: SearchResult) => {
    // Registration asks for the phone only; she must see who is asking
    if (user && !user.name) return navigate(`/profile?next=${encodeURIComponent(`/search${window.location.search}`)}`);
    // If she is not free at the time in the filters, another one is chosen in the form
    if (user) return setChosen({ result, wanted: isFree(result) ? wanted : { ...wanted, date: '', time: '' } });
    navigate(`/register?role=CLIENT&next=${encodeURIComponent(`/search${window.location.search}`)}`);
  };

  const cards = (list: SearchResult[]) => (
    <Box sx={{ display: 'grid', gap: 2, gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' } }}>
      {list.map((r) => <ResultCard key={r.cleaner.id} result={r} city={nameOf(wanted.city)} duration={wanted.duration} onRequest={() => request(r)}
        waiting={!!bookings?.some((b) => b.cleanerId === r.cleaner.id && b.status === 'PENDING')}
        notFree={!!free && !isFree(r)} otherLanguages={!speaks(r)} />)}
    </Box>
  );

  return (
    <>
      <PictureTitle hebrew={pictureHe} other={picture} title={t('search.title')} />
      <Card sx={{ p: { xs: 2, sm: 3 }, mb: 3 }}>
        <Box sx={{ display: 'grid', gap: 2, gridTemplateColumns: { xs: '1fr 1fr', md: '1.5fr 1fr 1fr 1fr' }, '& > :first-of-type': { gridColumn: { xs: '1 / -1', md: 'auto' } } }}>
          <CityPicker label={t('common.city')} value={wanted.city} onChange={(c) => set({ city: c ?? '' })} />
          <DatePicker label={t('common.date')} value={wanted.date ? dayjs(wanted.date) : null} disablePast format="DD/MM/YYYY"
            onChange={(d, { validationError }) => !validationError && set(d ? { date: d.format(ISO) } : { date: '', time: '' })}
            slotProps={{ field: { clearable: true }, textField: { slotProps: { inputLabel: { shrink: true } } } }} sx={{ gridColumn: { xs: '1 / -1', md: 'auto' } }} />
          <TimeSelect label={t('common.time')} value={wanted.time} allowEmpty options={timeOptions(6, 21)}
            onChange={(v) => set({ time: v, ...(v && !wanted.date ? { date: dayjs().add(1, 'day').format(ISO) } : {}) })} />
          <TextField select label={t('common.duration')} value={wanted.duration} onChange={(e) => set({ duration: e.target.value })}>
            {DURATIONS.map((m) => <MenuItem key={m} value={m}>{t('common.hours', { n: m / 60 })}</MenuItem>)}
          </TextField>
        </Box>
        <Stack direction={{ xs: 'column', md: 'row' }} spacing={1.5} sx={{ mt: 2.5, alignItems: { md: 'center' } }}>
          <Typography sx={{ display: 'flex', gap: 1, alignItems: 'center', minWidth: 130 }}><AutorenewRoundedIcon color="primary" />{t('common.frequency')}</Typography>
          <ToggleButtonGroup exclusive color="primary" size="small" value={wanted.frequency} onChange={(_, v) => v && set({ frequency: v })} aria-label={t('common.frequency')}
            sx={{ display: { xs: 'grid', sm: 'inline-flex' }, gridTemplateColumns: '1fr 1fr', gap: { xs: 1, sm: 0 }, '& .MuiToggleButton-root': { px: 2, ...{ '@media (max-width:599px)': { border: '1px solid', borderColor: 'divider', borderRadius: '24px !important', m: 0 } } } }}>
            {FREQUENCIES.map((f) => <ToggleButton key={f} value={f}>{t(`freq.${f}`)}</ToggleButton>)}
          </ToggleButtonGroup>
        </Stack>
        <Stack direction={{ xs: 'column', md: 'row' }} spacing={1.5} sx={{ mt: 2.5 }}>
          <Typography sx={{ minWidth: 130, pt: { md: 1 } }}>{t('common.languages')}</Typography>
          <LanguagePicker value={languages} onChange={(v) => set({ languages: v.join(',') })} />
        </Stack>
        <Stack direction={{ xs: 'column', md: 'row' }} spacing={1.5} sx={{ mt: 2.5, alignItems: { md: 'center' } }}>
          <Typography sx={{ display: 'flex', gap: 1, alignItems: 'center', minWidth: 130 }}><StarRoundedIcon sx={{ color: GOLD }} />{t('search.stars')}</Typography>
          <ToggleButtonGroup exclusive color="primary" size="small" value={stars} onChange={(_, v: number | null) => v !== null && set({ stars: v ? String(v) : '' })} aria-label={t('search.stars')}>
            {STARS.map((n) => (
              <ToggleButton key={n} value={n} aria-label={n ? t('search.starsFrom', { n }) : undefined} sx={{ px: { xs: 1.25, sm: 2 }, gap: 0.5, whiteSpace: 'nowrap' }}>
                {n ? <><span dir="ltr">{n.toLocaleString(lang)}+</span><StarRoundedIcon sx={{ color: GOLD, fontSize: 20 }} /></> : t('common.any')}
              </ToggleButton>
            ))}
          </ToggleButtonGroup>
        </Stack>
      </Card>

      {wanted.city && all && free && (
        <Stack direction="row" sx={{ gap: 1.5, flexWrap: 'wrap', alignItems: 'center', mb: 2 }}>
          <ToggleButtonGroup exclusive color="primary" size="small" value={availableOnly ? 'available' : 'all'} onChange={(_, v) => v && set({ show: v === 'available' ? v : '' })} aria-label={t('search.show')}>
            <ToggleButton value="all" sx={{ px: 2 }}>{t('search.showAll', { n: all.length })}</ToggleButton>
            <ToggleButton value="available" disabled={!wanted.date} sx={{ px: 2 }}>{t(wanted.date ? 'search.showAvailable' : 'search.showAvailableNoDate', { n: free.length })}</ToggleButton>
          </ToggleButtonGroup>
          {!wanted.date && <Typography variant="body2" color="text.secondary">{t('search.dateForAvailable')}</Typography>}
        </Stack>
      )}
      {!wanted.city ? <EmptyState title={t('search.chooseCity')} hint={t('search.chooseCityHint')} />
        : isPending ? <Loading />
        : error ? <LoadError error={error} retry={refetch} />
        : !data.length ? <EmptyState title={t('search.empty')} hint={t('search.emptyHint')} />
        : (
          <>
            <Stack direction="row" spacing={1} sx={{ alignItems: 'center', mb: 2 }} role="status">
              <EventRoundedIcon color="primary" /><Typography sx={{ fontWeight: 600 }}>{t('search.results', { n: data.length })}</Typography>
              <Typography color="text.secondary">{t('search.sorted')}</Typography>
            </Stack>
            {cards(data)}
          </>
        )}
      {others.length > 0 && (
        <Box component="section" sx={{ mt: 4 }}>
          <Typography variant="h6" component="h2">{t('search.others', { city: nameOf(wanted.city), n: others.length })}</Typography>
          <Typography color="text.secondary" sx={{ mb: 2 }}>{t('search.othersHint')}</Typography>
          {cards(others)}
        </Box>
      )}
      {chosen && <RequestDialog result={chosen.result} wanted={chosen.wanted} languages={languages} profile={profile} onClose={() => setChosen(null)} />}
    </>
  );
}
