import { trackEvent } from './analytics';

// Which proof a visitor looked at before they inquired.
//
// Every full-screen photo, video play, halfway-watched video, event picked in
// "Where I've Played" and visit to /media-license is sent to GA4 and Clarity,
// and tallied in a small anonymous record in this browser (30 days, since
// planners often come back to book). When the visitor sends an inquiry, the
// booking forms attach a one-line summary, so the lead email and the lead log
// show what they saw ("Viewed 6 photos, 2 videos · The Met, Hutong NYC"), and
// GA4's generate_lead carries counts for reports.
//
// Stored: counts, up to 6 venue names, and flags. No personal data.

const KEY = 'djdx_proof';
const TTL = 30 * 24 * 60 * 60 * 1000;

type Proof = { photos: number; videos: number; watched: number; events: number; places: string[]; license: boolean; first: number; last: number };

const empty = (): Proof => ({ photos: 0, videos: 0, watched: 0, events: 0, places: [], license: false, first: Date.now(), last: Date.now() });

function read(): Proof {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return empty();
    const p = JSON.parse(raw) as Proof;
    return Date.now() - p.last > TTL ? empty() : { ...empty(), ...p };
  } catch { return empty(); }
}

function write(p: Proof) {
  try { localStorage.setItem(KEY, JSON.stringify({ ...p, last: Date.now() })); } catch { /* storage blocked */ }
}

// "Charles Engelhard Court, The Met, 1000 Fifth Avenue" -> keep it short and
// readable; the place strings come from the media data (venue, area).
const shortPlace = (place?: string) => (place || '').split(',')[0].trim().slice(0, 60);

function addPlace(p: Proof, place?: string) {
  const s = shortPlace(place);
  if (s && !p.places.includes(s)) p.places = [...p.places, s].slice(-6);
}

export type MediaKind = 'photo' | 'video';

/** A photo or video opened full screen. */
export function recordMediaOpen(kind: MediaKind, place?: string, caption?: string) {
  const p = read();
  if (kind === 'photo') p.photos += 1;
  addPlace(p, place);
  write(p);
  trackEvent('media_view', { media_type: kind, media_place: shortPlace(place), media_caption: (caption || '').slice(0, 90) });
}

/** A video started playing in the viewer. */
export function recordVideoPlay(place?: string, caption?: string) {
  const p = read();
  p.videos += 1;
  addPlace(p, place);
  write(p);
  trackEvent('video_play', { media_place: shortPlace(place), media_caption: (caption || '').slice(0, 90) });
}

/** A video reached halfway (once per play). */
export function recordVideoHalf(place?: string, caption?: string) {
  const p = read();
  p.watched += 1;
  write(p);
  trackEvent('video_progress', { percent: 50, media_place: shortPlace(place), media_caption: (caption || '').slice(0, 90) });
}

/** An event picked in a showcase (e.g. "Where I've Played"). */
export function recordEventBrowse(place: string) {
  const p = read();
  p.events += 1;
  addPlace(p, place);
  write(p);
}

/** The photo licensing page was opened. */
export function recordLicenseVisit() {
  const p = read();
  p.license = true;
  write(p);
  trackEvent('license_page_view');
}

/** One line for the lead email and lead log; '' when nothing was viewed. */
export function proofSummary(): string {
  const p = read();
  const parts: string[] = [];
  const n = (x: number, one: string) => `${x} ${one}${x === 1 ? '' : 's'}`;
  if (p.photos) parts.push(n(p.photos, 'photo'));
  if (p.videos) parts.push(n(p.videos, 'video') + (p.watched ? ` (${p.watched} watched halfway)` : ''));
  const seen = parts.length ? `Viewed ${parts.join(', ')}` : p.events ? `Browsed ${n(p.events, 'event')}` : '';
  const bits = [seen, p.places.length ? p.places.join(', ') : '', p.license ? 'read photo licensing' : ''].filter(Boolean);
  return bits.join(' · ').slice(0, 300);
}

/** Counts for GA4 lead events. */
export function proofParams(): Record<string, number | string> {
  const p = read();
  return { media_views: p.photos + p.videos, video_plays: p.videos, viewed_proof: p.photos + p.videos + p.events > 0 ? 'yes' : 'no' };
}
