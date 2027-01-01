// Upright cuts of the full-screen header photos for phones.
//
// A header on a phone is tall and narrow, so a wide photo has to be scaled up
// until its HEIGHT fills the screen. The old -900.webp files are only 340 to
// 600 px tall, which a sharp phone screen stretched up to 4.8 times. These are
// cut at the full height of the largest copy we have, centred on the subject,
// so they stay sharp and are still a small download.
//
//   node scripts/phone-heroes.mjs     writes public/<name>-phone.webp
//   node scripts/embed-rights.mjs     then stamps creator and credit
//
// [name under public/, where the subject is (0 left, 1 right), optional other source, optional crop top and height (0 to 1)]
import sharp from 'sharp';
sharp.cache(false);

const LIST = [
  ['show-1', 0.3], ['show-2', 0.27], ['show-3', 0.46], ['show-4', 0.66], ['show-5', 0.76], ['show-6', 0.47],
  ['show-7', 0.38], ['show-8', 0.44], ['show-9', 0.42], ['show-10', 0.6], ['show-11', 0.48], ['show-12', 0.64],
  ['show-13', 0.5], ['show-15', 0.5], ['show-19', 0.45], ['show-20', 0.5],
  ['epk-hero', 0.52], ['violin-dj-hero', 0.53], ['destination-hero', 0.5],
  ['hero-hamptons', 0.47, 'hero-hamptons-2560'], ['hero-saks-tent-night-hamptons', 0.34],
  ['corporate-dj-manhattan-office-party-nyc', 0.5], ['corporate-event-dj-booth-manhattan-nyc', 0.5],
  ['nautadutilh-dj-dx-620-loft-garden-nyc', 0.6], ['nautadutilh-julie-violin-cathedral-nyc', 0.7, 'nautadutilh-violin-skyline-nyc', 0.12, 0.83],
  ['venues/met-engelhard-court-dj-dx-booth-hero', 0.5, 'venues/met-engelhard-court-dj-dx-at-the-decks', 0.08, 0.82],
];
const RATIO = 0.68, MAX = 1640; // width / height of the cut; tallest phone header at 2x

await Promise.all(LIST.map(async ([name, cx, from = name, top = 0, tall = 1]) => {
  const src = `public/${from}.jpg`, m = await sharp(src).metadata();
  const h = Math.round(m.height * tall), w = Math.min(m.width, Math.round(h * RATIO));
  const left = Math.max(0, Math.min(m.width - w, Math.round(m.width * cx - w / 2)));
  const cut = sharp(src).extract({ left, top: Math.round(m.height * top), width: w, height: h });
  // Busy photos (leaves, brick) get heavy: step down until a phone can load it quickly.
  let info;
  for (const [height, quality] of [[MAX, 74], [1480, 68], [1400, 60]]) {
    info = await cut.clone().resize({ height, withoutEnlargement: true }).webp({ quality, effort: 6 }).toFile(`public/${name}-phone.webp`);
    if (info.size < 150 * 1024) break;
  }
  console.log(`${name}-phone.webp`, `${info.width}x${info.height}`, `${Math.round(info.size / 1024)} KB`);
}));
