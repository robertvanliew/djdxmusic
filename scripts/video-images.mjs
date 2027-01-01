// Makes the grid thumbnails for the video archive (src/data/videoPages.ts):
//   public/photos/v/<slug>.webp   480 px on the short side, from the clip's poster frame
// Existing files are skipped; pass --force to remake them. Run after adding clips
// (after node scripts/video-meta.mjs):
//
//   node scripts/video-images.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { build } from 'esbuild';
import sharp from 'sharp';

sharp.cache(false); // Windows/OneDrive: don't hold files open between read and write

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const PUB = path.join(ROOT, 'public');
const force = process.argv.includes('--force');

const out = await build({
  entryPoints: [path.join(ROOT, 'src/data/videoPages.ts')],
  bundle: true, format: 'esm', platform: 'node', write: false, logLevel: 'error',
});
const tmp = path.join(ROOT, 'node_modules', '.video-pages.mjs');
fs.writeFileSync(tmp, out.outputFiles[0].text);
const { videoPages } = await import(`${pathToFileURL(tmp).href}?t=${Date.now()}`);
fs.rmSync(tmp);

let made = 0, missing = 0;
for (const p of videoPages()) {
  const src = path.join(PUB, p.rec.poster);
  if (!p.rec.poster || !fs.existsSync(src)) { console.warn(`missing poster: ${p.slug} (${p.rec.poster})`); missing++; continue; }
  if (!p.duration) console.warn(`no length for ${p.slug}: run node scripts/video-meta.mjs`);
  const dest = path.join(PUB, 'photos', 'v', `${p.slug}.webp`);
  if (!force && fs.existsSync(dest)) continue;
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  await sharp(fs.readFileSync(src)).rotate().resize({ width: 480, height: 480, fit: 'outside', withoutEnlargement: true }).webp({ quality: 72, effort: 5 }).toFile(dest);
  made++;
}
console.log(`video-images: ${videoPages().length} clips, ${made} thumbnails written, ${missing} missing posters`);
