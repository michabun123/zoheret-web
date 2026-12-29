import { Alert, Snackbar } from '@mui/material';
import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { ApiError } from '../api';

interface Toast { ok: (text: string) => void; fail: (error: unknown) => void }
const ToastContext = createContext<Toast>({ ok: () => {}, fail: () => {} });
export const useToast = () => useContext(ToastContext);

export function useErrorText() {
  const { t } = useTranslation();
  return useCallback((e: unknown) => t(`error.${e instanceof ApiError ? e.code : 'INTERNAL'}`, { defaultValue: t('error.INTERNAL') }), [t]);
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const errorText = useErrorText();
  const [open, setOpen] = useState(false);
  const [message, setMessage] = useState<{ text: string; severity: 'success' | 'error' }>({ text: '', severity: 'success' });
  const toast = useMemo<Toast>(() => {
    const show = (text: string, severity: 'success' | 'error') => { setMessage({ text, severity }); setOpen(true); };
    return { ok: (text) => show(text, 'success'), fail: (e) => show(errorText(e), 'error') };
  }, [errorText]);
  return (
    <ToastContext.Provider value={toast}>
      {children}
      <Snackbar
        open={open}
        autoHideDuration={5000}
        onClose={(_, reason) => reason !== 'clickaway' && setOpen(false)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
        sx={{ mb: { xs: 9, md: 2 } }}
      >
        <Alert severity={message.severity} variant="filled" onClose={() => setOpen(false)} sx={{ borderRadius: '14px' }}>{message.text}</Alert>
      </Snackbar>
    </ToastContext.Provider>
  );
}
