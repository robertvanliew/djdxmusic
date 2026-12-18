// Makes the images for the photo archive (src/data/photoPages.ts):
//   public/photos/t/<slug>.webp   480 px wide, for the archive grids
//   public/photos/l/<slug>.webp   1600 px wide (or the original width), for the photo page
// Each copy keeps the original's XMP (creator, credit, copyright, licence from
// scripts/embed-rights.mjs), so Google Images reads the same rights on them.
// Existing files are skipped; pass --force to remake them. Run after adding photos:
//
//   node scripts/photo-images.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { build } from 'esbuild';
import sharp from 'sharp';

sharp.cache(false); // Windows/OneDrive: don't hold files open between read and write

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const PUB = path.join(ROOT, 'public');
const force = process.argv.includes('--force');

// Load the page list straight from the TypeScript data.
const out = await build({
  entryPoints: [path.join(ROOT, 'src/data/photoPages.ts')],
  bundle: true, format: 'esm', platform: 'node', write: false, logLevel: 'error',
});
const tmp = path.join(ROOT, 'node_modules', '.photo-pages.mjs');
fs.writeFileSync(tmp, out.outputFiles[0].text);
const { photoPages } = await import(`${pathToFileURL(tmp).href}?t=${Date.now()}`);
fs.rmSync(tmp);

let made = 0, missing = 0;
for (const p of photoPages()) {
  const src = path.join(PUB, p.rec.full);
  if (!fs.existsSync(src)) { console.warn(`missing source: ${p.rec.full}`); missing++; continue; }
  const buf = fs.readFileSync(src);
  const meta = await sharp(buf).metadata();
  for (const [dir, width, quality] of [['t', 480, 72], ['l', 1600, 80]]) {
    const dest = path.join(PUB, 'photos', dir, `${p.slug}.webp`);
    if (!force && fs.existsSync(dest)) continue;
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    let img = sharp(buf).rotate().resize({ width: Math.min(width, meta.width ?? width), withoutEnlargement: true });
    if (meta.xmp) img = img.withXmp(meta.xmp.toString('utf8'));
    await img.webp({ quality, effort: 5 }).toFile(dest);
    made++;
  }
}
console.log(`photo-images: ${photoPages().length} photos, ${made} files written, ${missing} missing sources`);
