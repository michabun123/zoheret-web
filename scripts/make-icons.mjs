// Renders the PNG icons from public/favicon.svg. Run after changing the logo: npm run icons
import { readFile } from 'node:fs/promises';
import sharp from 'sharp';

const svg = await readFile('public/favicon.svg', 'utf8');
// Phones cut their own shape: square corners, and a smaller mark for the maskable icon
const square = svg.replace('rx="16"', '');
const maskable = square
  .replace(/(<rect[^>]*>)/, '$1<g transform="translate(9.6 9.6) scale(.7)">')
  .replace('</svg>', '</g></svg>');
// Android draws the small status bar icon in one colour, from the shape only
const badge = svg
  .replace(/<rect[^>]*>/, '')
  .replace(/<path id="star"[^>]*>/, '')
  .replace(/fill="#[0-9a-f]+"/g, 'fill="#fff"');

const render = (source, size, file) => sharp(Buffer.from(source), { density: 600 }).resize(size, size).png().toFile(`public/${file}`);
await Promise.all([
  render(svg, 192, 'pwa-192.png'),
  render(svg, 512, 'pwa-512.png'),
  render(maskable, 512, 'pwa-maskable-512.png'),
  render(square, 180, 'apple-touch-icon.png'),
  render(badge, 96, 'badge-96.png'),
]);
