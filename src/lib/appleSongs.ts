import { useSyncExternalStore } from 'react';
import type { ShelfSong } from '../data/weddingSongs';

// Apple's public music catalog search (no key, no account, CORS open). Each
// visitor's own browser asks Apple, so there is no shared rate limit and
// nothing passes through our server. Covers and 30-second previews are shown
// with a link to the song on Apple Music, as Apple asks.

export interface Track extends ShelfSong { art: string; preview: string; url: string }

const API = 'https://itunes.apple.com';
const NOT_THE_RECORD = /karaoke|tribute|made famous|originally performed|in the style of|backing track|ringtone|lullaby/i;
const plain = (t: string) => t.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/\(.*?\)|\[.*?\]/g, ' ').replace(/&/g, ' and ').replace(/[^a-z0-9]+/g, ' ').trim();
const lead = (artist: string) => plain(artist.split(/ feat\.? | & |, | x | with /i)[0]).replace(/^the /, '');

// Apple's genre names folded into the ones the filters use; anything else keeps Apple's name
const GENRE: [RegExp, string][] = [[/r&b|soul|funk|motown/i, 'R&B & Soul'], [/hip-hop|rap/i, 'Hip-Hop'], [/latin|salsa|reggaeton|bachata|urbano|regional mexic/i, 'Latin'], [/afro|african/i, 'Afrobeats'], [/dance|house|electronic|disco/i, 'House & Dance'], [/rock|alternative|metal|punk/i, 'Rock'], [/pop/i, 'Pop']];

type Raw = Record<string, unknown>;
const toTrack = (x: Raw): Track => {
  const g = String(x.primaryGenreName || 'Music');
  return {
    id: `am${Number(x.trackId)}`, title: String(x.trackName || '').slice(0, 140), artist: String(x.artistName || '').slice(0, 120),
    year: Number(String(x.releaseDate || '').slice(0, 4)) || new Date().getFullYear(),
    genre: GENRE.find(([re]) => re.test(g))?.[1] ?? g, vibe: 'Your find', edit: x.trackExplicitness === 'explicit' || undefined,
    art: String(x.artworkUrl100 || '').replace('100x100bb', '400x400bb'), preview: String(x.previewUrl || ''), url: String(x.trackViewUrl || ''),
  };
};

// The same song comes back once per album it's on. Keep one, dated by its
// earliest release, and prefer a clean recording for the preview.
function merge(raw: Raw[], keepAll = false): Track[] {
  const by = new Map<string, Track>();
  for (const x of raw) {
    if (x.kind !== 'song') continue;
    if (!keepAll && NOT_THE_RECORD.test(`${x.trackName} ${x.artistName} ${x.collectionName}`)) continue;
    const t = toTrack(x), k = keepAll ? t.id : `${plain(t.title)}|${lead(t.artist)}|${/remix|live|acoustic|instrumental/i.exec(t.title)?.[0].toLowerCase() ?? ''}`;
    const had = by.get(k);
    if (!had) { by.set(k, t); continue; }
    had.year = Math.min(had.year, t.year);
    if (had.edit && !t.edit && t.preview) had.preview = t.preview;
    had.edit = had.edit || t.edit;
  }
  return [...by.values()];
}

const memo = new Map<string, Promise<Raw[]>>();
function ask(path: string): Promise<Raw[]> {
  const had = memo.get(path);
  if (had) return had;
  const p = fetch(`${API}/${path}`, { signal: AbortSignal.timeout?.(8000) })
    .then(r => { if (!r.ok) throw new Error(String(r.status)); return r.json(); })
    .then(d => (d.results || []) as Raw[]);
  p.catch(() => memo.delete(path));   // let a failed search be tried again
  memo.set(path, p);
  return p;
}
const find = (term: string, limit: string) => ask(`search?${new URLSearchParams({ term, media: 'music', entity: 'song', country: 'US', limit })}`);

export const searchSongs = async (term: string) => merge(await find(term, '40'), NOT_THE_RECORD.test(term)).slice(0, 14);

export const songsById = async (ids: string[]) => merge(await ask(`lookup?${new URLSearchParams({ id: ids.map(i => i.slice(2)).join(','), country: 'US' })}`), true);

/** The Apple recording of a song we already list, or null if it isn't clearly the same one. */
export async function sameSong(s: { title: string; artist: string }): Promise<Track | null> {
  const title = plain(s.title), by = lead(s.artist);
  const hits = merge(await find(`${title} ${by}`, '25'));
  const byThem = hits.filter(t => t.preview && (lead(t.artist).includes(by) || by.includes(lead(t.artist)) || plain(t.artist).includes(by)));
  // The record people know comes before live takes, remixes and re-recordings
  const other = (t: Track) => /\b(live|remix|mix|acoustic|instrumental|demo|re-?recorded|version)\b/i.test(t.title.slice(Math.min(s.title.length, t.title.search(/[([]| - /) >>> 0)));
  const pick = (l: Track[]) => l.find(t => plain(t.title) === title) ?? l.find(t => plain(t.title).startsWith(title) || title.startsWith(plain(t.title)));
  return pick(byThem.filter(t => !other(t))) ?? pick(byThem) ?? null;
}

// ── One preview at a time, shared by the shelf and the search results ──
type Now = { key: string; state: 'loading' | 'playing' | 'missing' | ''; part: number };
const OFF: Now = { key: '', state: '', part: 0 };
let now: Now = OFF, player: HTMLAudioElement | null = null;
const ears = new Set<() => void>();
const say = (n: Now) => { now = n; ears.forEach(f => f()); };
// A moment of silence. iPhones only let sound start inside the tap itself, so
// this plays first when the preview still has to be looked up.
const HUSH = 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEARKwAAIhYAQACABAAZGF0YQAAAAA=';

export function stopPreview() { if (player) player.pause(); if (now !== OFF) say(OFF); }
export async function playPreview(key: string, from: string | (() => Promise<string>)) {
  if (now.key === key && now.state !== 'missing') { stopPreview(); return; }
  if (!player) {
    player = new Audio();
    player.addEventListener('timeupdate', () => { if (player && now.state === 'playing' && player.duration) say({ ...now, part: player.currentTime / player.duration }); });
    player.addEventListener('ended', () => { if (now.state === 'playing') say(OFF); });
  }
  const mine = player;
  mine.pause();
  say({ key, state: 'loading', part: 0 });
  try {
    let url = from;
    if (typeof url !== 'string') { mine.src = HUSH; mine.play().catch(() => {}); url = await url(); }
    if (now.key !== key) return;
    if (!url) throw new Error('none');
    mine.src = url;
    await mine.play();
    if (now.key === key) say({ key, state: 'playing', part: 0 });
  } catch { if (now.key === key) say({ key, state: 'missing', part: 0 }); }
}
const listen = (f: () => void) => { ears.add(f); return () => { ears.delete(f); }; };
export const usePreview = () => useSyncExternalStore(listen, () => now, () => OFF);
