// Turns a DJ program's exported set list into tracks for the Set Receipt.
// Reads what the programs save: Serato History (.txt, .csv, .m3u), rekordbox
// history (.txt, tab separated, often UTF-16), VirtualDJ and plain lists of
// "Artist - Title". The file is read in the browser; only the songs are sent.

export interface FileTrack { at: string; artist: string; title: string; raw: string }
interface Row { time: string; artist: string; title: string }

export function decodeSetlist(buf: ArrayBuffer): string {
  const b = new Uint8Array(buf);
  if (b[0] === 0xff && b[1] === 0xfe) return new TextDecoder('utf-16le').decode(buf);
  if (b[0] === 0xfe && b[1] === 0xff) return new TextDecoder('utf-16be').decode(buf);
  try { return new TextDecoder('utf-8', { fatal: true }).decode(buf); } catch { return new TextDecoder('windows-1252').decode(buf); }
}

const TITLE = ['name', 'title', 'track title', 'track name', 'song', 'track'];
const ARTIST = ['artist', 'artists', 'artist name'];
const TIME = ['start time', 'time', 'played at', 'start'];
const find = (head: string[], names: string[]) => { for (const n of names) { const i = head.indexOf(n); if (i >= 0) return i; } return -1; };
const DATE = /^\d{1,4}[/.-]\d{1,2}[/.-]\d{1,4}$/;

function csv(line: string, sep: string): string[] {
  const out: string[] = []; let cur = '', q = false;
  for (let i = 0; i < line.length; i++) {
    const c = line[i];
    if (q) { if (c === '"') { if (line[i + 1] === '"') { cur += '"'; i++; } else q = false; } else cur += c; }
    else if (c === '"' && !cur.trim()) { q = true; cur = ''; }
    else if (c === sep) { out.push(cur.trim()); cur = ''; }
    else cur += c;
  }
  out.push(cur.trim());
  return out;
}

// Columns from a header row: tabs, commas, or text padded with spaces
function columns(lines: string[]): Row[] | null {
  for (let h = 0; h < Math.min(lines.length, 12); h++) {
    const line = lines[h];
    let split: (l: string) => string[];
    if (line.includes('\t')) split = l => csv(l, '\t');
    else if (line.includes(',')) split = l => csv(l, ',');
    else if (line.includes(';')) split = l => csv(l, ';');
    else {
      const starts = [...line.matchAll(/\S+(?: \S+)*/g)].map(m => m.index ?? 0);
      split = starts.length > 1 ? l => starts.map((s, i) => l.slice(i ? s : 0, starts[i + 1]).trim()) : l => [l.trim()];
    }
    const head = split(line).map(x => x.toLowerCase());
    const t = find(head, TITLE), a = find(head, ARTIST), at = find(head, TIME);
    if (t < 0 || (head.length > 1 && a < 0 && at < 0)) continue;
    return lines.slice(h + 1).filter(l => !/^[\s\-_=]*$/.test(l)).map(l => {
      const c = split(l);
      return { title: c[t] || '', artist: a >= 0 ? c[a] || '' : '', time: at >= 0 ? c[at] || '' : '' };
    });
  }
  return null;
}

function m3u(lines: string[]): Row[] {
  const out: Row[] = [];
  const tag = (l: string, k: string) => new RegExp(`<${k}>([^<]*)</${k}>`, 'i').exec(l)?.[1]?.trim() || '';
  for (const l of lines) {
    if (/^#EXTVDJ:/i.test(l)) { if (tag(l, 'title')) out.push({ title: tag(l, 'title'), artist: tag(l, 'artist'), time: tag(l, 'time') }); }
    else { const m = /^#EXTINF:[^,]*,(.+)$/i.exec(l); if (m) out.push({ title: m[1].trim(), artist: '', time: '' }); }
  }
  // No tags at all: fall back to the file names
  if (!out.length) for (const l of lines) if (!l.startsWith('#')) out.push({ title: (l.split(/[\\/]/).pop() || '').replace(/\.\w{2,5}$/, ''), artist: '', time: '' });
  return out;
}

const plain = (lines: string[]): Row[] => lines.map(l => {
  const m = /^\s*(?:\[?(\d{1,2}:\d{2}(?::\d{2})?(?:\s?[AP]M)?)\]?\s*[:\-–]?\s+)?(?:\d{1,3}[.)]\s+)?(.+)$/i.exec(l);
  return { time: m?.[1] || '', title: (m?.[2] || '').trim(), artist: '' };
}).filter(r => / [-–] /.test(r.title));

const seconds = (x: string): number | null => {
  const m = /(\d{1,2}):(\d{2})(?::(\d{2}))?\s*([AP])?\.?M?/i.exec(x);
  if (!m) return null;
  let h = +m[1]; const p = m[4]?.toUpperCase();
  if (p === 'P' && h < 12) h += 12;
  if (p === 'A' && h === 12) h = 0;
  return h * 3600 + +m[2] * 60 + +(m[3] || 0);
};
const clock = (s: number) => [Math.floor(s / 3600), Math.floor(s / 60) % 60, s % 60].map(n => String(n).padStart(2, '0')).join(':');

export function parseSetlist(text: string): FileTrack[] {
  const lines = text.replace(/^\uFEFF/, '').split(/\r\n|\r|\n/).filter(l => l.trim());
  if (!lines.length) return [];
  const isM3u = lines.some(l => /^#EXT(M3U|INF|VDJ)/i.test(l));
  let rows = (isM3u ? m3u(lines) : columns(lines) ?? plain(lines))
    // Serato puts the session itself (a date, no artist) above its songs
    .filter(r => r.title && !(DATE.test(r.title) && !r.artist))
    .map(r => {
      if (r.artist) return r;
      const cut = /^(.+?) [-–] (.+)$/.exec(r.title);
      return cut ? { ...r, artist: cut[1].trim(), title: cut[2].trim() } : r;
    });
  let secs = rows.map(r => seconds(r.time));
  const timed = rows.length > 0 && secs.every(s => s !== null);
  if (timed) {
    const drops = secs.filter((s, i) => i && s! < secs[i - 1]!).length;
    if (drops > rows.length / 2) { rows = [...rows].reverse(); secs = [...secs].reverse(); } // newest first
  }
  // Clock times become time into the set; passing midnight adds a day
  let day = 0;
  return rows.slice(0, 600).map((r, i) => {
    if (timed && i && secs[i]! < secs[i - 1]! - 3600) day += 86400;
    const at = timed ? clock(Math.max(0, secs[i]! + day - secs[0]!)) : `#${i + 1}`;
    return { at, artist: r.artist, title: r.title, raw: r.artist ? `${r.artist} - ${r.title}` : r.title };
  });
}
