/* Reads the sound of every video in public/videos and writes the waveform the
   players draw (src/data/waves.json). Two characters per bar: loudness, then
   how much of it is bass (0 = all highs, z = all bass), so the wave reads like
   the display on a DJ deck. Run after adding or re-cutting a video:
     node scripts/build-waves.mjs            (needs ffmpeg on the PATH) */
import { spawn } from 'node:child_process';
import { readdirSync, writeFileSync } from 'node:fs';
import { cpus } from 'node:os';

const DIR = 'public/videos';
const BARS = 120, RATE = 16000;
const files = readdirSync(DIR).filter(f => f.endsWith('.mp4') && !f.endsWith('-preview.mp4'));
const ch = v => Math.max(0, Math.min(35, Math.round(v * 35))).toString(36);

const decode = f => new Promise((ok, no) => {
  const p = spawn('ffmpeg', ['-v', 'error', '-threads', '1', '-i', `${DIR}/${f}`, '-map', '0:a:0?', '-vn', '-ac', '1', '-ar', String(RATE), '-f', 's16le', '-']);
  const out = []; let err = '';
  p.stdout.on('data', d => out.push(d)); p.stderr.on('data', d => { err += d; });
  p.on('error', no);
  p.on('close', () => { const b = Buffer.concat(out); if (!b.length) console.log(`no sound: ${f} ${err.trim().split('\n')[0]}`); ok(b); });
});

function wave(buf) {
  const n = buf.length >> 1;
  if (n < RATE) return null;
  const step = n / BARS, a = 1 - Math.exp(-2 * Math.PI * 220 / RATE);
  const lvl = [], bass = [];
  let lo = 0;
  for (let b = 0; b < BARS; b++) {
    let all = 0, low = 0, c = 0;
    for (let i = Math.floor(b * step); i < Math.floor((b + 1) * step); i++, c++) {
      const s = buf.readInt16LE(i * 2) / 32768;
      lo += a * (s - lo);
      all += s * s; low += lo * lo;
    }
    lvl.push(Math.sqrt(all / c)); bass.push(all ? low / all : 0);
  }
  const sorted = [...lvl].sort((x, y) => x - y), max = sorted[Math.floor(BARS * 0.98)], min = sorted[Math.floor(BARS * 0.03)];
  if (max < 0.0008) return null;                      // silent track
  const bs = [...bass].sort((x, y) => x - y), b0 = bs[6], b1 = bs[BARS - 7] || 1;
  // Club sound is squashed flat, so stretch the range or every bar looks alike.
  const floor = min * 0.8;
  return lvl.map((v, i) => ch(0.14 + 0.86 * Math.pow(Math.max(0, Math.min(1, (v - floor) / (max - floor))), 1.15)) + ch((bass[i] - b0) / (b1 - b0 || 1))).join('');
}

const waves = {}, queue = [...files];
await Promise.all(Array.from({ length: Math.max(2, Math.min(4, cpus().length >> 1)) }, async () => {
  for (let f; (f = queue.shift());) { const w = wave(await decode(f)); if (w) waves[f.slice(0, -4)] = w; }
}));
writeFileSync('src/data/waves.json', JSON.stringify(Object.fromEntries(Object.entries(waves).sort()), null, 1) + '\n');
console.log(`${Object.keys(waves).length} of ${files.length} videos have a wave`);
