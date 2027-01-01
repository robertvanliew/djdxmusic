/* The waveform on the first screen of /live-run-of-show. Real audio, measured the
   way a DAW draws a clip: for every pixel column the lowest sample, the highest
   sample and the average level (RMS). Each "song" of the sample night takes its
   shape from a different event clip, scaled by how hard the room is going then.
   Only the shape is stored, never the sound. Run after changing the night:
     node scripts/build-night-wave.mjs       (needs ffmpeg on the PATH) */
import { execFileSync } from 'node:child_process';
import { writeFileSync } from 'node:fs';

const COLS = 1440, FROM = 1080, TO = 1480, RATE = 11025, SPAN = Math.round(RATE * 0.036);
const ABC = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz-_';
const SONGS = [
  [1080, 'met-engelhard-court-room-filling-up', 2], [1150, 'culture-lab-lic-soul-shades-2024', 6], [1215, 'met-engelhard-court-violin-by-the-pool', 2],
  [1260, 'glasshouse-contentsquare-cx-circle-2026-dj-dx', 6], [1290, 'hutong-nyc-dance-floor-opens', 2], [1320, 'argyle-new-years-eve-2025-dj-dx-soul-shades', 8],
  [1350, 'hutong-nyc-dance-floor-full', 3], [1380, 'dj-dx-hourglass-sessions-highlight', 10], [1410, 'hutong-nyc-dance-floor-late-night', 3], [1440, 'so-simple-music-video-dj-dx', 40], [1466, '', 0],
];
const LEVEL = [[1080, 0.34], [1110, 0.44], [1150, 0.5], [1215, 0.4], [1255, 0.46], [1275, 0.66], [1290, 0.78], [1330, 0.92], [1385, 1], [1440, 0.97], [1462, 0.9], [1466, 0], [1480, 0]];
const level = t => { const i = Math.max(1, LEVEL.findIndex(e => e[0] >= t)), a = LEVEL[i - 1], b = LEVEL[i]; return a[1] + ((b[1] - a[1]) * (t - a[0])) / (b[0] - a[0]); };
const col = t => Math.round(((t - FROM) / (TO - FROM)) * COLS);
const code = v => ABC[Math.max(0, Math.min(63, Math.round(v * 63)))];

let out = '';
SONGS.forEach(([t, clip, skip], i) => {
  const a = col(t), b = i + 1 < SONGS.length ? col(SONGS[i + 1][0]) : COLS;
  if (!clip) { out += '000'.repeat(b - a); return; }
  const raw = execFileSync('ffmpeg', ['-v', 'error', '-ss', String(skip), '-i', `public/videos/${clip}.mp4`, '-t', String(((b - a) * SPAN) / RATE + 0.2), '-map', '0:a:0', '-ac', '1', '-ar', String(RATE), '-f', 's16le', '-'], { maxBuffer: 1 << 26 });
  const n = raw.length >> 1, cols = [];
  for (let c = 0; c < b - a; c++) {
    let lo = 0, hi = 0, sum = 0;
    for (let k = 0; k < SPAN; k++) { const s = raw.readInt16LE(((c * SPAN + k) % n) * 2) / 32768; if (s < lo) lo = s; if (s > hi) hi = s; sum += s * s; }
    cols.push([-lo, hi, Math.sqrt(sum / SPAN)]);
  }
  const top = cols.map(c => Math.max(c[0], c[1])).sort((x, y) => x - y)[Math.floor(cols.length * 0.97)] || 1;
  console.log(clip, 'columns', cols.length, 'seconds', (n / RATE).toFixed(1), 'peak', top.toFixed(2));
  cols.forEach((c, k) => { const g = level(FROM + ((a + k) / COLS) * (TO - FROM)) / top; out += c.map(v => code(Math.min(1, v * g))).join(''); });
});
writeFileSync('src/data/nightWave.ts', `// Made by scripts/build-night-wave.mjs. Three characters per column: low peak, high peak, average level.\nexport const NIGHT_WAVE = '${out}';\n`);
console.log('characters', out.length);
