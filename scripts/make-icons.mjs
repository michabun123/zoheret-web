// Makes every icon and page picture from the originals in art/. Run after changing one: npm run icons
import { mkdir } from 'node:fs/promises';
import sharp from 'sharp';

const LOGO = { left: 118, top: 108, width: 1016, height: 1106 };
const HOUSE = { left: 215, top: 108, width: 800, height: 692 };
const clear = { r: 0, g: 0, b: 0, alpha: 0 };
const paper = '#ffffff';
await mkdir('src/assets', { recursive: true });

const cut = async (file, area, shape) => {
  const png = await sharp(`art/${file}.png`).extract(area).png().toBuffer();
  if (!shape) return png;
  const mask = Buffer.from(`<svg width="${area.width}" height="${area.height}">${shape}</svg>`);
  return sharp(png).composite([{ input: mask, blend: 'dest-in' }]).png().toBuffer();
};
const picture = (image, height, name) => sharp(image).resize({ height }).webp({ quality: 88 }).toFile(`src/assets/${name}.webp`);
/** @param part how much of the square the picture fills */
const icon = async (image, size, part, background, file) => {
  const inner = Math.round(size * part);
  const small = await sharp(image).resize(inner, inner, { fit: 'contain', background: clear }).toBuffer();
  await sharp({ create: { width: size, height: size, channels: 4, background } }).composite([{ input: small }]).png({ palette: true, quality: 90 }).toFile(`public/${file}`);
};

const logo = await cut('logo', LOGO);
// The words in the logo cannot be read in a browser tab, so only the house is used there
const house = await cut('logo', HOUSE);
const search = { left: 100, top: 0, width: 1050, height: 1250 };

// The letters cover the lowest edge of the ring, so the version without words gets the mirrored top edge there
const topEdge = await sharp('art/profile.png').extract({ left: 180, top: 110, width: 900, height: 88 }).flip().composite([{
  input: Buffer.from('<svg width="900" height="88"><linearGradient id="g" x2="0" y2="1"><stop stop-opacity="0"/><stop offset=".25"/></linearGradient><clipPath id="c"><circle cx="438" cy="-312" r="401"/></clipPath><rect width="900" height="88" fill="url(#g)" clip-path="url(#c)"/></svg>'),
  blend: 'dest-in',
}]).png().toBuffer();
const upperPart = await cut('profile', { left: 180, top: 110, width: 900, height: 800 }, '<path d="M0 0h900v734H0z"/><circle cx="103" cy="687" r="53"/><circle cx="780" cy="678" r="48"/>');
const ring = await sharp(upperPart).composite([{ input: topEdge, left: 0, top: 712 }]).png().toBuffer();

// White specks were left around this picture: blurring the shape makes them too faint to pass the threshold
const { width: w, height: h } = await sharp('art/booking.png').metadata();
const solid = await sharp('art/booking.png').ensureAlpha().extractChannel('alpha').blur(5).threshold(140).blur(0.8).toColourspace('b-w').raw().toBuffer();
const shape = await sharp(Buffer.alloc(w * h * 3), { raw: { width: w, height: h, channels: 3 } }).joinChannel(solid, { raw: { width: w, height: h, channels: 1 } }).png().toBuffer();
const booking = await sharp('art/booking.png').ensureAlpha().composite([{ input: shape, blend: 'dest-in' }]).png().toBuffer();
const calendar = { left: 150, top: 90, width: 945, height: 835 };
// The calendar and its round tick, without the Hebrew words below
const calendarOnly = await sharp(booking).extract(calendar).composite([{ input: Buffer.from('<svg width="945" height="835"><path d="M0 0h945v800H0z"/><circle cx="743" cy="652" r="180"/></svg>'), blend: 'dest-in' }]).png().toBuffer();

await Promise.all([
  picture(await sharp(booking).extract({ left: 50, top: 90, width: 1170, height: 1075 }).png().toBuffer(), 480, 'booking-he'),
  picture(calendarOnly, 440, 'booking'),
  picture(await cut('profile', { left: 66, top: 108, width: 1122, height: 992 }), 480, 'profile-he'),
  picture(ring, 440, 'profile'),
  picture(logo, 320, 'logo'),
  picture(await cut('client', { left: 112, top: 40, width: 1042, height: 1194 }), 400, 'client'),
  picture(await cut('search', search), 560, 'search-he'),
  // Without the Hebrew words, for the other languages
  picture(await cut('search', { ...search, height: 980 }, '<path d="M0 0h1050v640H0zM50 760h224L162 902z"/><circle cx="500" cy="436" r="414"/><circle cx="160" cy="715" r="126"/><path d="M790 725 928 884" stroke="#000" stroke-width="186" stroke-linecap="round"/>'), 440, 'search'),
  // The face from inside the magnifying glass
  picture(await cut('search', { left: 275, top: 111, width: 650, height: 650 }, '<circle cx="325" cy="325" r="322" fill="#fff"/>'), 400, 'cleaner'),

  icon(house, 96, 1, clear, 'favicon.png'),
  icon(logo, 192, 1, clear, 'pwa-192.png'),
  icon(logo, 512, 1, clear, 'pwa-512.png'),
  // Phones cut their own shape: a full background, and a smaller picture for the maskable icon
  icon(logo, 512, 0.68, paper, 'pwa-maskable-512.png'),
  icon(logo, 180, 0.88, paper, 'apple-touch-icon.png'),
  // Android draws the small status bar icon in one colour, from the shape only
  sharp(Buffer.from('<svg viewBox="0 0 24 24"><path fill="#fff" fill-rule="evenodd" d="M12 2 1.500 11.500 3 13.200 4.500 12v9.500h15V12l1.500 1.200 1.500-1.700-3-2.700V4h-3v2.100zM12 9.500l1.400 4.100 4.100 1.400-4.100 1.400L12 20.500l-1.400-4.100L6.500 15l4.100-1.400z"/></svg>'), { density: 600 })
    .resize(96, 96).png().toFile('public/badge-96.png'),
]);
