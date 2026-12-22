import { VENUES } from './venues';
import { SHOWCASE } from './showcase';
import { ALBUMS } from './albums';

// One record per video clip on the site, the video twin of photos.ts: what
// the full-screen viewer's info panel prints when a clip is played anywhere
// (venue galleries, service pages, case studies, news posts).
//
// RULES (same as photos.ts)
// - Only confirmed facts; leave a field out when it is not known.
// - Credit: undefined = filmed by DJ DX; null = not yet confirmed.
// - Venue clips come from src/data/venues.ts and homepage clips from
//   showcase.ts automatically. Add a clip here only when it appears nowhere
//   else (a single service page or a news post).

export interface VideoRecord {
  /** HD file the viewer plays. */
  full: string;
  poster: string;
  title: string;
  /** What happens in the clip. The panel's description. */
  alt: string;
  event?: string;
  place?: string;
  date?: string;
  credit?: string | null;
  /** The camera operator is known but who owns the copyright is not: name no holder. */
  holderUnconfirmed?: boolean;
  w: number;
  h: number;
  ctx?: string;
  /** When it was first published (VideoObject uploadDate). Venue clips set it in venues.ts. */
  uploadDate?: string;
}

const NAUTA = { ctx: 'show:nautadutilh', event: 'NautaDutilh reception, played as Soul Shades', place: '620 Loft & Garden, Rockefeller Center, New York', date: '2026-06-02' };
const LSP = { ctx: 'show:ls-power', event: 'LS Power in-office reception', place: "LS Power's event space, Midtown Manhattan, New York", date: '2026-09' };
const SAKS = { ctx: 'show:saks', event: 'Saks Fifth Avenue private estate event, with Jared Lehr', place: 'Private estate, Water Mill, New York (the Hamptons)', date: '2026-08' };

const MANUAL: Record<string, VideoRecord> = {
  '/videos/dj-dx-metaverse-hourglass-sessions': {
    event: 'Live set in the Metaverse with Hourglass Sessions',
    full: '/videos/dj-dx-metaverse-hourglass-sessions.mp4', poster: '/dj-dx-metaverse-hourglass-sessions-poster.jpg', w: 1920, h: 1080,
    title: 'Live in the Metaverse with Hourglass Sessions',
    alt: 'DJ DX playing a live set in the Metaverse, in collaboration with Hourglass Sessions',
  },
  '/videos/groove-on-grove-dj-dx-jersey-city-2014': {
    credit: null, ctx: 'news:groove-on-grove-jersey-journal',
    event: 'Groove on Grove, headlined by DJ DX', place: 'Grove Street PATH Plaza, Jersey City, New Jersey', date: '2014-08-06',
    full: '/videos/groove-on-grove-dj-dx-jersey-city-2014.mp4', poster: '/videos/groove-on-grove-dj-dx-jersey-city-2014-poster.jpg', w: 1280, h: 720,
    title: 'Live at Groove on Grove',
    alt: 'DJ DX headlining Groove on Grove at the Grove Street PATH Plaza in Jersey City, August 6, 2014',
  },
  '/videos/nautadutilh-rooftop-night-nyc': {
    ...NAUTA,
    full: '/videos/nautadutilh-rooftop-night-nyc.mp4', poster: '/nautadutilh-rooftop-night-poster.jpg', w: 540, h: 960,
    title: 'After dark on the rooftop',
    alt: 'The rooftop setup at night with the Manhattan skyline behind it, NautaDutilh reception at 620 Loft & Garden',
  },
  '/videos/corporate-dj-manhattan-office-party-nyc': {
    ...LSP,
    full: '/videos/corporate-dj-manhattan-office-party-nyc.mp4', poster: '/corporate-dj-manhattan-office-party-nyc-poster.jpg', w: 1080, h: 1920,
    title: 'Office party highlights',
    uploadDate: '2026-09-14T12:00:00-04:00',
    alt: 'Highlights from the LS Power office party in Midtown Manhattan',
  },
  '/videos/saks-watermill-djing-clip': {
    ...SAKS,
    full: '/videos/saks-watermill-djing-clip.mp4', poster: '/saks-watermill-video-poster.jpg', w: 1080, h: 1920,
    title: 'Live on the decks',
    alt: 'DJ DX djing under a sailcloth tent at a Saks Fifth Avenue private estate event in Water Mill, New York',
  },
  '/videos/saks-watermill-djing-clip2': {
    ...SAKS,
    full: '/videos/saks-watermill-djing-clip2.mp4', poster: '/saks-watermill-video2-poster.jpg', w: 1080, h: 1920,
    title: 'Setting the mood',
    alt: 'DJ DX djing under a sailcloth tent at a Saks Fifth Avenue private estate event in Water Mill, New York',
  },
};

/** "/videos/a-preview.mp4", "https://djdxmusic.com/videos/a.mp4" -> "/videos/a" */
export const videoKey = (src: string) =>
  src.replace(/^https?:\/\/[^/]+/, '').split(/[?#]/)[0].replace(/\.(mp4|webm|mov)$/i, '').replace(/-preview$/, '');

const RECORDS: Record<string, VideoRecord> = {};

// Homepage showcase clips (event, place, date and side panel already set there).
for (const s of SHOWCASE) {
  for (const m of s.media) {
    if (m.kind !== 'video') continue;
    RECORDS[videoKey(m.src)] = {
      full: m.src, poster: m.poster ?? '', w: m.w ?? 720, h: m.h ?? 1280,
      title: m.cap, alt: m.caption || m.alt,
      event: m.event, place: m.place, date: m.date, ctx: m.ctx,
      ...(m.credit ? { credit: m.credit } : {}),
    };
  }
}

// Venue clips (venues.ts) win over the showcase: they carry exact sizes and the venue panel.
for (const v of VENUES) {
  const place = v.address ? `${v.name}, ${v.address.street}, ${v.address.locality}, ${v.address.region}` : `${v.name}, ${v.area}`;
  for (const vid of [...(v.video ? [v.video] : []), ...(v.videos ?? [])]) {
    RECORDS[videoKey(vid.src)] = {
      full: vid.src, poster: vid.poster, w: vid.w, h: vid.h,
      title: vid.cap || vid.name.split(/[,.]/)[0],
      alt: vid.description || vid.name,
      event: v.event?.name, place, date: v.event?.startDate ?? vid.uploadDate.slice(0, 10),
      ctx: `venue:${v.slug}`, uploadDate: vid.uploadDate,
    };
  }
}

// Music videos from the album pages (albums.ts), self-hosted from the 1080p masters.
for (const a of ALBUMS) {
  for (const v of a.videos) {
    RECORDS[videoKey(v.file)] = {
      full: `${v.file}.mp4`, poster: v.poster, w: 1920, h: 1080,
      title: `${v.title} (official music video)`,
      alt: `Official music video for ${v.title} by DJ DX${v.featuring ? ` featuring ${v.featuring}` : ''}, from the album ${a.title}. Filmed at ${v.locations.join(', ')}.`,
      event: `${v.title} music video`, place: v.locations.join(' · '), date: v.published,
      credit: v.filmedBy, holderUnconfirmed: true, ctx: `album:${a.slug}`, uploadDate: `${v.published}T12:00:00-05:00`,
    };
  }
}

Object.assign(RECORDS, MANUAL);

export const videoFor = (src: string): VideoRecord | undefined => RECORDS[videoKey(src)];
export const allVideoRecords = (): [string, VideoRecord][] => Object.entries(RECORDS);
