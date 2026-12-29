import { Box } from '@mui/material';
import type { ReactNode } from 'react';
import type { Language, UiLang } from '../types';

const rows = (...colors: string[]) => colors.map((c, i) => <rect key={i} width="60" height={40 / colors.length + 0.2} y={(i * 40) / colors.length} fill={c} />);
const columns = (...colors: string[]) => colors.map((c, i) => <rect key={i} width="20.2" height="40" x={i * 20} fill={c} />);

// Drawn here because Windows shows flag emojis as two letters
const FLAGS: Partial<Record<Language, ReactNode>> = {
  HEBREW: (
    <>
      <path fill="#fff" d="M0 0h60v40H0z" />
      <path fill="#0038b8" d="M0 4h60v6H0zM0 30h60v6H0z" />
      <path fill="none" stroke="#0038b8" strokeWidth="1.7" d="M30 12.5 36.5 23.75h-13zM30 27.5 23.5 16.25h13z" />
    </>
  ),
  RUSSIAN: rows('#fff', '#0039a6', '#d52b1e'),
  ENGLISH: (
    <>
      <path fill="#012169" d="M0 0h60v40H0z" />
      <path stroke="#fff" strokeWidth="8" d="M0 0l60 40M60 0L0 40" />
      <path stroke="#c8102e" strokeWidth="3" d="M0 0l60 40M60 0L0 40" />
      <path stroke="#fff" strokeWidth="13" d="M30 0v40M0 20h60" />
      <path stroke="#c8102e" strokeWidth="8" d="M30 0v40M0 20h60" />
    </>
  ),
  UKRAINIAN: rows('#0057b7', '#ffd700'),
  ROMANIAN: columns('#002b7f', '#fcd116', '#ce1126'),
  GERMAN: rows('#000', '#d00', '#ffce00'),
  FRENCH: columns('#0055a4', '#fff', '#ef4135'),
};
const UI_FLAG: Record<UiLang, Language> = { he: 'HEBREW', ru: 'RUSSIAN', en: 'ENGLISH' };

/** Decoration next to the language name. Yiddish belongs to no country, so it shows its letters. */
export function Flag({ of, width = 24 }: { of: Language | UiLang; width?: number }) {
  const drawing = FLAGS[of in UI_FLAG ? UI_FLAG[of as UiLang] : (of as Language)];
  return (
    <Box component="span" aria-hidden sx={{
      width, height: (width * 2) / 3, flex: 'none', display: 'inline-grid', placeItems: 'center', overflow: 'hidden', borderRadius: '4px',
      // A thin edge, so white stripes are visible on a white background
      boxShadow: '0 0 0 1px rgba(110,125,140,.5)', bgcolor: '#fff', color: '#333', fontSize: width * 0.5, fontWeight: 700, lineHeight: 1,
    }}>
      {drawing ? <svg viewBox="0 0 60 40" width="100%" height="100%" style={{ display: 'block' }}>{drawing}</svg> : 'ײ'}
    </Box>
  );
}
