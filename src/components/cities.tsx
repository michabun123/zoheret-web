import AddLocationAltRoundedIcon from '@mui/icons-material/AddLocationAltRounded';
import PlaceRoundedIcon from '@mui/icons-material/PlaceRounded';
import { Autocomplete, Box, InputAdornment, TextField } from '@mui/material';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { api } from '../api';
import { useAuth } from '../auth';
import { cityName } from '../format';
import { useLang } from '../i18n';
import type { City } from '../types';
import { useToast } from './Toast';

export function useCities() {
  const lang = useLang();
  const { data } = useQuery({ queryKey: ['cities'], queryFn: api.cities, staleTime: 5 * 60_000 });
  const nameOf = useCallback((code: string | null) => cityName(data?.find((c) => c.code === code), lang), [data, lang]);
  return { cities: data ?? [], nameOf };
}

const ADD = '+add';

/** City search in all three languages. A missing city can be added right here. */
export function CityPicker({ label, value, onChange, exclude = [], error, clearOnPick }: {
  label: string; value: string | null; onChange: (code: string | null) => void; exclude?: string[]; error?: string; clearOnPick?: boolean;
}) {
  const { t } = useTranslation();
  const lang = useLang();
  const { user } = useAuth();
  const { cities } = useCities();
  const queries = useQueryClient();
  const toast = useToast();
  const add = useMutation({
    mutationFn: api.addCity,
    onSuccess: (city) => {
      queries.setQueryData<City[]>(['cities'], (old = []) => (old.some((c) => c.code === city.code) ? old : [...old, city]));
      if (!exclude.includes(city.code)) onChange(city.code);
    },
    onError: toast.fail,
  });
  const shown = cities.filter((c) => !exclude.includes(c.code)).sort((a, b) => cityName(a, lang).localeCompare(cityName(b, lang), lang));

  return (
    <Autocomplete<City>
      key={clearOnPick ? exclude.length : undefined}
      fullWidth
      options={shown}
      value={cities.find((c) => c.code === value) ?? null}
      loading={add.isPending}
      disabled={add.isPending}
      noOptionsText={user ? t('city.none') : `${t('city.none')}. ${t('city.signIn')}`}
      getOptionLabel={(c) => (c.code === ADD ? c.nameHe : cityName(c, lang))}
      getOptionKey={(c) => c.code}
      isOptionEqualToValue={(a, b) => a.code === b.code}
      onChange={(_, c) => (c?.code === ADD ? add.mutate(c.nameHe) : onChange(c?.code ?? null))}
      filterOptions={(options, { inputValue }) => {
        const q = inputValue.trim().toLowerCase();
        const names = (c: City) => [c.nameHe, c.nameRu, c.nameEn].map((n) => n.toLowerCase());
        const hits = options.filter((c) => names(c).some((n) => n.includes(q)));
        const known = cities.some((c) => names(c).includes(q));
        if (user && q.length >= 2 && !known) hits.push({ code: ADD, nameHe: inputValue.trim(), nameRu: '', nameEn: '' });
        return hits;
      }}
      renderOption={({ key, ...props }, c) => (
        <Box component="li" key={key} {...props} sx={{ gap: 1.5 }}>
          {c.code === ADD ? <AddLocationAltRoundedIcon color="primary" /> : <PlaceRoundedIcon color="disabled" />}
          {c.code === ADD ? t('city.add', { name: c.nameHe }) : cityName(c, lang)}
        </Box>
      )}
      renderInput={(params) => (
        <TextField {...params} label={label} placeholder={t('city.placeholder')} error={!!error} helperText={error}
          slotProps={{ input: { ...params.InputProps, startAdornment: <InputAdornment position="start"><PlaceRoundedIcon color="primary" /></InputAdornment> } }} />
      )}
    />
  );
}
