import { Box, keyframes, useTheme } from '@mui/material';
import logo from '../assets/logo.webp';

const twinkle = keyframes`0%,100%{transform:scale(1);opacity:1}50%{transform:scale(.72);opacity:.65}`;
const rise = keyframes`0%{transform:translateY(0);opacity:0}15%{opacity:.9}100%{transform:translateY(-120px);opacity:0}`;
const star = (x: number, y: number, r: number) => {
  const k = r * 0.17;
  return `M${x} ${y - r}C${x + k} ${y - k} ${x + k} ${y - k} ${x + r} ${y}C${x + k} ${y + k} ${x + k} ${y + k} ${x} ${y + r}C${x - k} ${y + k} ${x - k} ${y + k} ${x - r} ${y}C${x - k} ${y - k} ${x - k} ${y - k} ${x} ${y - r}Z`;
};

/** The words in the logo are the Hebrew app name, so the name is always written next to it as well. */
export const Logo = ({ height }: { height: number }) => <img src={logo} height={height} width={Math.round(height * 0.919)} alt="" style={{ display: 'block' }} />;

/** Small sparkle and bubbles for empty screens. */
export function SparkleMark({ size }: { size: number }) {
  const { palette } = useTheme();
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" aria-hidden>
      <circle cx="50" cy="50" r="46" fill={palette.primary.main} opacity=".1" />
      <path d={star(46, 50, 28)} fill="#ffc93c" />
      <circle cx="75" cy="30" r="7" fill="none" stroke={palette.primary.main} strokeWidth="3" />
      <circle cx="74" cy="70" r="4.500" fill={palette.primary.main} opacity=".6" />
    </svg>
  );
}

/** Sunny window, bucket, spray bottle and rising soap bubbles. */
export function HeroArt() {
  const dark = useTheme().palette.mode === 'dark';
  const c = dark
    ? { wall: '#1c2a38', sky: '#27496b', frame: '#dfe9f3', floor: '#22313f', sun: '#ffd166', bucket: '#5aa9e6', bucketDark: '#3b83bd', bottle: '#7fd1ae', leaf: '#5fb98d', pot: '#d98b5f' }
    : { wall: '#e2f0ff', sky: '#aad8ff', frame: '#ffffff', floor: '#cfe3f6', sun: '#ffc93c', bucket: '#2f8fdc', bucketDark: '#0061a4', bottle: '#4fbf93', leaf: '#3da577', pot: '#e08e5e' };
  const bubbles = [[196, 262, 9, 0], [218, 268, 6, 1.4], [240, 258, 11, 2.6], [178, 270, 5, 3.4], [228, 262, 7, 4.4]];
  return (
    <Box component="svg" viewBox="0 0 420 380" aria-hidden sx={{ width: '100%', height: 'auto', maxWidth: 460, display: 'block', mx: 'auto' }}>
      <rect x="20" y="16" width="380" height="330" rx="44" fill={c.wall} />
      <path d="M20 292h380v10a44 44 0 0 1-44 44H64a44 44 0 0 1-44-44z" fill={c.floor} />
      <rect x="92" y="48" width="196" height="176" rx="18" fill={c.frame} />
      <rect x="104" y="60" width="172" height="152" rx="10" fill={c.sky} />
      <circle cx="222" cy="108" r="46" fill={c.sun} opacity=".25" />
      <circle cx="222" cy="108" r="28" fill={c.sun} />
      <path d="M104 178c26-22 52-22 84-4s60 10 88-8v36a10 10 0 0 1-10 10H114a10 10 0 0 1-10-10z" fill={c.leaf} opacity=".75" />
      <path d="M186 60h8v152h-8zM104 132h172v8H104z" fill={c.frame} />
      <rect x="82" y="220" width="216" height="14" rx="7" fill={c.frame} />
      <path d="M322 250c-26-10-30-38-22-56 20 8 28 30 22 56zM326 250c-6-34 8-56 30-64 6 26-6 52-30 64z" fill={c.leaf} />
      <path d="M296 250h60l-8 50a8 8 0 0 1-8 7h-28a8 8 0 0 1-8-7z" fill={c.pot} />
      {bubbles.map(([x, y, r, delay], i) => (
        <Box key={i} component="g" sx={{ animation: `${rise} 6s ${delay}s ease-in infinite`, opacity: 0 }}>
          <circle cx={x} cy={y} r={r} fill="#fff" fillOpacity=".45" stroke="#fff" strokeWidth="1.500" />
        </Box>
      ))}
      <path d="M150 262c4-46 112-46 116 0" fill="none" stroke={c.bucketDark} strokeWidth="5" />
      <path d="M144 264h128l-13 66a12 12 0 0 1-12 10h-78a12 12 0 0 1-12-10z" fill={c.bucket} />
      <rect x="138" y="256" width="140" height="16" rx="8" fill={c.bucketDark} />
      <g fill="#fff"><circle cx="164" cy="254" r="13" /><circle cx="186" cy="248" r="17" /><circle cx="212" cy="252" r="14" /><circle cx="236" cy="247" r="16" /><circle cx="256" cy="255" r="11" /></g>
      <path d="M72 262h38v-10a8 8 0 0 0-8-8H80a8 8 0 0 0-8 8z" fill={c.bottle} opacity=".8" />
      <rect x="62" y="260" width="58" height="80" rx="14" fill={c.bottle} />
      <path d="M80 226h34a8 8 0 0 1 0 14h-6v8H84v-8h-4z" fill={c.bucketDark} />
      <rect x="70" y="282" width="42" height="32" rx="8" fill="#fff" opacity=".9" />
      <path d={star(91, 298, 12)} fill={c.sun} />
      {[[318, 84, 24, 0], [360, 134, 13, 0.8], [60, 96, 16, 1.5], [54, 180, 9, 2.1]].map(([x, y, r, delay], i) => (
        <Box key={i} component="path" d={star(x, y, r)} fill={c.sun} sx={{ transformBox: 'fill-box', transformOrigin: 'center', animation: `${twinkle} 3s ${delay}s ease-in-out infinite` }} />
      ))}
    </Box>
  );
}
