import AccountCircleRoundedIcon from '@mui/icons-material/AccountCircleRounded';
import AddLocationAltRoundedIcon from '@mui/icons-material/AddLocationAltRounded';
import DeleteOutlineRoundedIcon from '@mui/icons-material/DeleteOutlineRounded';
import EventRepeatRoundedIcon from '@mui/icons-material/EventRepeatRounded';
import FormatQuoteRoundedIcon from '@mui/icons-material/FormatQuoteRounded';
import HomeRoundedIcon from '@mui/icons-material/HomeRounded';
import NotificationsActiveRoundedIcon from '@mui/icons-material/NotificationsActiveRounded';
import PermContactCalendarRoundedIcon from '@mui/icons-material/PermContactCalendarRounded';
import PhoneRoundedIcon from '@mui/icons-material/PhoneRounded';
import PlaceRoundedIcon from '@mui/icons-material/PlaceRounded';
import SaveRoundedIcon from '@mui/icons-material/SaveRounded';
import ScheduleRoundedIcon from '@mui/icons-material/ScheduleRounded';
import SmsRoundedIcon from '@mui/icons-material/SmsRounded';
import TranslateRoundedIcon from '@mui/icons-material/TranslateRounded';
import VisibilityRoundedIcon from '@mui/icons-material/VisibilityRounded';
import WhatsAppIcon from '@mui/icons-material/WhatsApp';
import { Alert, Box, Button, FormControlLabel, IconButton, MenuItem, Stack, Switch, TextField, ToggleButton, ToggleButtonGroup, Tooltip, Typography } from '@mui/material';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useState, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { api } from '../api';
import { StarSummary } from '../components/Stars';
import pictureHe from '../assets/profile-he.webp';
import picture from '../assets/profile.webp';
import { useAuth } from '../auth';
import { AddressField } from '../components/AddressField';
import { CityPicker, useCities } from '../components/cities';
import { DURATIONS } from '../components/RequestDialog';
import { useToast } from '../components/Toast';
import { LanguagePicker, LoadError, Loading, NumberStepper, PictureTitle, Section, TimeSelect } from '../components/ui';
import { safeNext, timeOptions } from '../format';
import { enablePush, forgetPush, pushState } from '../push';
import { CONTACT_METHODS, DAYS, FREQUENCIES, type CityPrice, type CleanerProfile, type CleanerProfileInput, type ClientProfile, type Day, type Frequency, type User, type WorkDay } from '../types';

function SaveBar({ busy }: { busy: boolean }) {
  const { t } = useTranslation();
  return (
    <Box sx={{ position: 'sticky', bottom: { xs: 'calc(76px + env(safe-area-inset-bottom))', md: 16 }, zIndex: 2, display: 'flex', justifyContent: 'center', pointerEvents: 'none' }}>
      <Button type="submit" variant="contained" size="large" loading={busy} loadingPosition="start" startIcon={<SaveRoundedIcon />} sx={{ px: 6, pointerEvents: 'auto', boxShadow: '0 8px 24px rgba(0,50,100,.28)' }}>{t('common.save')}</Button>
    </Box>
  );
}

function AccountSection({ user, name, setName, whatsapp, setWhatsapp }: { user: User; name: string; setName: (v: string) => void; whatsapp: string; setWhatsapp: (v: string) => void }) {
  const { t } = useTranslation();
  return (
    <Section icon={<AccountCircleRoundedIcon />} title={t('profile.account')}>
      <Box sx={{ display: 'grid', gap: 2, gridTemplateColumns: { xs: '1fr', sm: 'repeat(3, 1fr)' } }}>
        <TextField required label={t('common.name')} helperText={t('profile.nameHint')} value={name} onChange={(e) => setName(e.target.value)} slotProps={{ htmlInput: { maxLength: 80, dir: 'auto' } }} />
        <TextField disabled label={t('common.phone')} value={user.phone} helperText={t('profile.phoneFixed')} slotProps={{ htmlInput: { dir: 'ltr' } }} />
        <TextField type="tel" label={t('common.whatsapp')} value={whatsapp} onChange={(e) => setWhatsapp(e.target.value)} slotProps={{ htmlInput: { maxLength: 25, dir: 'ltr' } }} />
      </Box>
    </Section>
  );
}

function PushSection() {
  const { t } = useTranslation();
  const toast = useToast();
  const { data: state, refetch } = useQuery({ queryKey: ['push'], queryFn: pushState });
  const change = useMutation({
    mutationFn: async () => { if (state === 'on') await forgetPush(); else await enablePush(); },
    onError: () => toast.fail(null),
    onSettled: () => refetch(),
  });
  const text = { on: 'pushOn', off: 'pushOff', blocked: 'pushBlocked', unsupported: 'pushUnsupported', serverOff: 'pushServerOff' }[state ?? 'off'];
  return (
    <Section icon={<NotificationsActiveRoundedIcon />} title={t('profile.pushTitle')} hint={change.isError ? t('profile.pushFailed') : t(`profile.${text}`)}>
      {(state === 'on' || state === 'off') && <Button variant={state === 'on' ? 'outlined' : 'contained'} loading={change.isPending} onClick={() => change.mutate()}>{t(state === 'on' ? 'profile.pushDisable' : 'profile.pushEnable')}</Button>}
    </Section>
  );
}

function CitiesEditor({ value, onChange }: { value: CityPrice[]; onChange: (v: CityPrice[]) => void }) {
  const { t } = useTranslation();
  const { nameOf } = useCities();
  const change = (code: string, part: Partial<CityPrice>) => onChange(value.map((c) => (c.cityCode === code ? { ...c, ...part } : c)));
  // A new city starts with the prices of the previous one: usually only the travel fee differs
  const last = value.at(-1);
  return (
    <Stack spacing={1.5}>
      {!value.length && <Typography color="text.secondary">{t('profile.noCities')}</Typography>}
      {value.map((c) => (
        <Stack key={c.cityCode} direction="row" sx={{ alignItems: 'center', gap: 1.5, flexWrap: 'wrap', bgcolor: 'action.hover', borderRadius: '16px', p: 1.5 }}>
          <Typography sx={{ flex: '1 1 140px', fontWeight: 600, display: 'flex', gap: 1, alignItems: 'center' }}><PlaceRoundedIcon color="primary" />{nameOf(c.cityCode)}</Typography>
          <NumberStepper label={t('common.perHour')} value={c.pricePerHour} min={20} max={500} step={5} prefix="₪" onChange={(v) => change(c.cityCode, { pricePerHour: v })} />
          <NumberStepper label={t('common.transport')} value={c.transportPrice} min={0} max={500} step={5} prefix="₪" onChange={(v) => change(c.cityCode, { transportPrice: v })} />
          <Tooltip title={t('common.remove')}>
            <IconButton aria-label={`${t('common.remove')}: ${nameOf(c.cityCode)}`} onClick={() => onChange(value.filter((x) => x !== c))}><DeleteOutlineRoundedIcon /></IconButton>
          </Tooltip>
        </Stack>
      ))}
      <CityPicker label={t('profile.addCity')} value={null} clearOnPick exclude={value.map((c) => c.cityCode)}
        onChange={(code) => code && onChange([...value, { cityCode: code, pricePerHour: last?.pricePerHour ?? 60, transportPrice: last?.transportPrice ?? 0 }])} />
    </Stack>
  );
}

function WorkDaysEditor({ value, onChange }: { value: WorkDay[]; onChange: (v: WorkDay[]) => void }) {
  const { t } = useTranslation();
  const last = value.at(-1);
  const toggle = (day: Day, on: boolean) =>
    onChange(on ? [...value, { dayOfWeek: day, startTime: last?.startTime ?? '08:00', endTime: last?.endTime ?? '16:00' }] : value.filter((d) => d.dayOfWeek !== day));
  const change = (day: Day, part: Partial<WorkDay>) => onChange(value.map((d) => (d.dayOfWeek === day ? { ...d, ...part } : d)));
  return (
    <Stack divider={<Box sx={{ borderBottom: 1, borderColor: 'divider' }} />}>
      {DAYS.map((day) => {
        const d = value.find((x) => x.dayOfWeek === day);
        return (
          <Stack key={day} direction="row" sx={{ alignItems: 'center', flexWrap: 'wrap', gap: 1.5, minHeight: 64, py: 1 }}>
            <FormControlLabel sx={{ flex: '1 0 150px', m: 0 }} control={<Switch checked={!!d} onChange={(e) => toggle(day, e.target.checked)} />} label={t(`day.${day}`)} />
            {d ? (
              <Stack direction="row" spacing={1} sx={{ width: { xs: '100%', sm: 260 } }}>
                <TimeSelect size="small" label={t('common.from')} value={d.startTime} onChange={(v) => change(day, { startTime: v })} options={timeOptions(6, 21)} />
                <TimeSelect size="small" label={t('common.to')} value={d.endTime} onChange={(v) => change(day, { endTime: v })} options={timeOptions(7, 23)} />
              </Stack>
            ) : <Typography color="text.disabled">{t('profile.notWorking')}</Typography>}
          </Stack>
        );
      })}
    </Stack>
  );
}

function useSave(saveProfile: () => Promise<unknown>, account: { name: string; whatsapp: string }, fallback: string, wasComplete: boolean) {
  const { t } = useTranslation();
  const { user, setUser } = useAuth();
  const toast = useToast();
  const queries = useQueryClient();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  return useMutation({
    mutationFn: async () => {
      setUser(await api.updateMe({ ...account, uiLanguage: user!.uiLanguage }));
      await saveProfile();
    },
    onSuccess: async () => {
      toast.ok(t('common.saved'));
      await queries.invalidateQueries();
      const next = safeNext(params.get('next'));
      if (next || !wasComplete) navigate(next ?? fallback);
    },
    onError: toast.fail,
  });
}

function CleanerForm({ user, initial }: { user: User; initial: CleanerProfile }) {
  const { t } = useTranslation();
  const { complete, ...input } = initial;
  const [p, setP] = useState<CleanerProfileInput>(input);
  const [name, setName] = useState(user.name);
  const [whatsapp, setWhatsapp] = useState(user.whatsapp);
  const [checked, setChecked] = useState(false);
  const set = (part: Partial<CleanerProfileInput>) => setP((old) => ({ ...old, ...part }));
  const save = useSave(() => api.saveCleanerProfile(p), { name, whatsapp }, '/calendar', complete);

  const errors = {
    languages: p.languages.length ? '' : t('profile.needLanguage'),
    cities: p.cities.length ? '' : t('profile.needCity'),
    workDays: !p.workDays.length ? t('profile.needDay') : p.workDays.some((d) => d.endTime <= d.startTime) ? t('profile.needHours') : '',
    contact: p.contactTo <= p.contactFrom ? t('profile.needHours') : '',
  };
  const shown = (key: keyof typeof errors) => (checked && errors[key]) || undefined;
  const methodIcons: Record<string, ReactNode> = { WHATSAPP: <WhatsAppIcon />, PHONE: <PhoneRoundedIcon />, SMS: <SmsRoundedIcon /> };

  return (
    <Stack component="form" spacing={2.5} onSubmit={(e) => { e.preventDefault(); setChecked(true); if (!Object.values(errors).some(Boolean)) save.mutate(); }}>
      <AccountSection {...{ user, name, setName, whatsapp, setWhatsapp }} />
      <Section icon={<TranslateRoundedIcon />} title={t('common.languages')} hint={t('profile.languages')} error={shown('languages')}>
        <LanguagePicker value={p.languages} onChange={(languages) => set({ languages })} />
      </Section>
      <Section icon={<AddLocationAltRoundedIcon />} title={t('profile.cities')} hint={t('profile.citiesHint')} error={shown('cities')}>
        <CitiesEditor value={p.cities} onChange={(cities) => set({ cities })} />
      </Section>
      <Section icon={<ScheduleRoundedIcon />} title={t('profile.workDays')} error={shown('workDays')}>
        <WorkDaysEditor value={p.workDays} onChange={(workDays) => set({ workDays })} />
      </Section>
      <Section icon={<PermContactCalendarRoundedIcon />} title={t('profile.contact')} hint={t('profile.method')} error={shown('contact')}>
        <ToggleButtonGroup exclusive color="primary" value={p.contactMethod} onChange={(_, v) => v && set({ contactMethod: v })} fullWidth sx={{ maxWidth: 480 }}>
          {CONTACT_METHODS.map((m) => <ToggleButton key={m} value={m} sx={{ gap: 1 }}>{methodIcons[m]}{t(`method.${m}`)}</ToggleButton>)}
        </ToggleButtonGroup>
        <Typography sx={{ mt: 2.5, mb: 1.5 }}>{t('profile.contactHours')}</Typography>
        <Stack direction="row" spacing={1.5} sx={{ maxWidth: 320 }}>
          <TimeSelect label={t('common.from')} value={p.contactFrom} onChange={(contactFrom) => set({ contactFrom })} options={timeOptions(6, 22)} />
          <TimeSelect label={t('common.to')} value={p.contactTo} onChange={(contactTo) => set({ contactTo })} options={timeOptions(7, 23)} />
        </Stack>
      </Section>
      <Section icon={<FormatQuoteRoundedIcon />} title={t('profile.about')} hint={t('common.optional')}>
        <TextField multiline minRows={3} value={p.about} onChange={(e) => set({ about: e.target.value })} placeholder={t('profile.aboutHint')} slotProps={{ htmlInput: { maxLength: 600, dir: 'auto', 'aria-label': t('profile.about') } }} />
      </Section>
      <Section icon={<VisibilityRoundedIcon />} title={t('profile.visible')} hint={t('profile.visibleHint')}>
        <Switch checked={p.visible} onChange={(e) => set({ visible: e.target.checked })} slotProps={{ input: { 'aria-label': t('profile.visible') } }} />
      </Section>
      {checked && Object.values(errors).some(Boolean) && <Alert severity="warning">{Object.values(errors).filter(Boolean).join(' · ')}</Alert>}
      <SaveBar busy={save.isPending} />
    </Stack>
  );
}

function ClientForm({ user, initial }: { user: User; initial: ClientProfile }) {
  const { t } = useTranslation();
  const [p, setP] = useState(initial);
  const [name, setName] = useState(user.name);
  const [whatsapp, setWhatsapp] = useState(user.whatsapp);
  const [checked, setChecked] = useState(false);
  const set = (part: Partial<ClientProfile>) => setP((old) => ({ ...old, ...part }));
  const save = useSave(() => api.saveClientProfile(p), { name, whatsapp }, '/search', !!initial.cityCode);
  return (
    <Stack component="form" spacing={2.5} onSubmit={(e) => { e.preventDefault(); setChecked(true); if (p.cityCode) save.mutate(); }}>
      <AccountSection {...{ user, name, setName, whatsapp, setWhatsapp }} />
      <Section icon={<HomeRoundedIcon />} title={t('profile.home')}>
        <Stack spacing={2}>
          <CityPicker label={t('common.city')} value={p.cityCode} onChange={(cityCode) => set({ cityCode })} error={checked && !p.cityCode ? t('profile.needCity') : undefined} />
          <AddressField value={p} onChange={set} />
        </Stack>
      </Section>
      <Section icon={<EventRepeatRoundedIcon />} title={t('profile.usual')} hint={t('common.optional')}>
        <Box sx={{ display: 'grid', gap: 2, gridTemplateColumns: { xs: '1fr 1fr', md: 'repeat(4, 1fr)' } }}>
          <TextField select label={t('profile.preferredDay')} value={p.preferredDay ?? ''} onChange={(e) => set({ preferredDay: (e.target.value || null) as Day | null })}>
            <MenuItem value="">{t('common.any')}</MenuItem>
            {DAYS.map((d) => <MenuItem key={d} value={d}>{t(`day.${d}`)}</MenuItem>)}
          </TextField>
          <TimeSelect label={t('common.time')} allowEmpty value={p.preferredTime ?? ''} onChange={(v) => set({ preferredTime: v || null })} options={timeOptions(6, 21)} />
          <TextField select label={t('common.duration')} value={p.durationMinutes ?? ''} onChange={(e) => set({ durationMinutes: Number(e.target.value) || null })}>
            <MenuItem value="">{t('common.any')}</MenuItem>
            {DURATIONS.map((m) => <MenuItem key={m} value={m}>{t('common.hours', { n: m / 60 })}</MenuItem>)}
          </TextField>
          <TextField select label={t('common.frequency')} value={p.frequency ?? ''} onChange={(e) => set({ frequency: (e.target.value || null) as Frequency | null })}>
            <MenuItem value="">{t('common.any')}</MenuItem>
            {FREQUENCIES.map((f) => <MenuItem key={f} value={f}>{t(`freq.${f}`)}</MenuItem>)}
          </TextField>
        </Box>
      </Section>
      <SaveBar busy={save.isPending} />
    </Stack>
  );
}

export function ProfilePage() {
  const { t } = useTranslation();
  const user = useAuth().user!;
  const isCleaner = user.role === 'CLEANER';
  const cleaner = useQuery({ queryKey: ['cleaner-profile'], queryFn: api.cleanerProfile, enabled: isCleaner });
  const client = useQuery({ queryKey: ['client-profile'], queryFn: api.clientProfile, enabled: !isCleaner });
  const rating = useQuery({ queryKey: ['my-rating'], queryFn: api.myRating });
  const { error, refetch } = isCleaner ? cleaner : client;
  return (
    <Box sx={{ maxWidth: 860, mx: 'auto' }}>
      <PictureTitle hebrew={pictureHe} other={picture} title={t('nav.profile')} subtitle={t(isCleaner ? 'profile.cleanerIntro' : 'profile.clientIntro')} />
      <Stack spacing={2.5}>
        {rating.data && (
          <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center' }}><Typography sx={{ fontWeight: 600 }}>{t('rating.mine')}</Typography><StarSummary value={rating.data} /></Stack>
        )}
        <PushSection />
        {cleaner.data ? <CleanerForm user={user} initial={cleaner.data} />
          : client.data ? <ClientForm user={user} initial={client.data} />
          : error ? <LoadError error={error} retry={refetch} /> : <Loading />}
      </Stack>
    </Box>
  );
}
