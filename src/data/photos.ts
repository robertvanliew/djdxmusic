import { VENUES } from './venues';
import { ALBUMS } from './albums';

// One record per photo on the site: what the full-screen viewer's info panel
// prints (title, description, event, place, date, credit, copyright, licence)
// and what the inline photo records on the region pages show.
//
// RULES (same as src/data/events.ts, venues.ts and showcase.ts)
// - Only confirmed facts. If the event, place or date of a photo is not known,
//   leave the field out; the panel drops that row. Never guess.
// - `alt` says what is in the frame, then where, in plain words. No keyword
//   lists: search engines and AI assistants read stuffed alt text as spam.
// - Credit: Saks Fifth Avenue Water Mill photos are (c) Linsey Kromer. Photos
//   whose photographer the owner has not confirmed carry `credit: null`: the
//   panel then shows no credit and no DJ DX copyright claim (see
//   media-rights notes in scripts/embed-rights.mjs).
// - Venue gallery photos come from src/data/venues.ts automatically; add new
//   ones there, not here.

export interface PhotoRecord {
  /** Best-quality file for the full-screen viewer. */
  full: string;
  /** Short editorial title, the heading of the info panel. */
  title: string;
  /** What is in the frame. Used as alt text and the panel's description. */
  alt: string;
  event?: string;
  place?: string;
  /** "2026-12-16", "2026-09" or "2015". */
  date?: string;
  /** Photographer when not DJ DX; null when not yet confirmed. */
  credit?: string | null;
  w?: number;
  h?: number;
  /** The viewer's side panel: 'show:<id>' (showcase.ts) or 'venue:<slug>'. */
  ctx?: string;
}

const SAKS = { ctx: 'show:saks', event: 'Saks Fifth Avenue private estate event, with Jared Lehr', place: 'Private estate, Water Mill, New York (the Hamptons)', date: '2026-08', credit: 'Linsey Kromer' };
const NAUTA = { ctx: 'show:nautadutilh', event: 'NautaDutilh reception, played as Soul Shades', place: "620 Loft & Garden, Rockefeller Center, New York", date: '2026-06-02' };
const LSP = { ctx: 'show:ls-power', event: 'LS Power in-office reception', place: "LS Power's event space, Midtown Manhattan, New York", date: '2026-09', credit: null };
const TEDX = { event: 'TEDxYouth@RVA', place: 'Richmond, Virginia', credit: 'TEDxYouth@RVA' };
// Hourglass Sessions set, shot by DJ DX on his phone (owner, Dec 18 2026).
const STUDIO = { event: 'Live set in the Metaverse with Hourglass Sessions' };
const GROOVE = { ctx: 'news:groove-on-grove-jersey-journal', event: 'Groove on Grove, headlined by DJ DX', place: 'Grove Street PATH Plaza, Jersey City, New Jersey', date: '2014-08-06', credit: null };
const VIOLIN = { credit: null, ctx: 'soul-shades' };

const MANUAL: Record<string, PhotoRecord> = {
  // LS Power, Midtown, September 2026
  '/corporate-dj-manhattan-office-party-nyc': { ...LSP, full: '/corporate-dj-manhattan-office-party-nyc.jpg', w: 1400, h: 1867, title: "DJ DX at LS Power's Midtown reception", alt: 'DJ DX in a plaid shirt and headphones mixing at a white booth, brass pendant lamps above and glass walls onto the Midtown Manhattan skyline' },
  '/corporate-event-dj-booth-manhattan-nyc': { ...LSP, full: '/corporate-event-dj-booth-manhattan-nyc.jpg', w: 1400, h: 1867, title: 'The booth on the office floor', alt: 'DJ DX setting up behind a clear booth panel and a speaker stand in a bright Midtown Manhattan office event space, a large screen on the wall' },
  '/corporate-event-venue-manhattan-skyline-nyc': { ...LSP, full: '/corporate-event-venue-manhattan-skyline-nyc.jpg', w: 1400, h: 1867, title: 'The room before doors', alt: 'A curved white bar with candles in front of floor-to-ceiling windows framing Midtown Manhattan towers, guests gathering by the glass' },
  '/corporate-cocktail-reception-dj-nyc': { ...LSP, full: '/corporate-cocktail-reception-dj-nyc.jpg', w: 1400, h: 1867, title: 'Cocktail hour in the office', alt: 'Guests in business dress mingle under a white ceiling hung with navy swags, city towers through the windows, at an in-office reception in Midtown Manhattan' },
  '/corporate-holiday-party-dj-manhattan-nyc': { ...LSP, full: '/corporate-holiday-party-dj-manhattan-nyc.jpg', w: 1400, h: 1867, title: 'A full room by the windows', alt: 'A full room of guests beside a long counter under a curved slatted ceiling, skyline windows behind, at an in-office company reception in Midtown Manhattan' },
  '/corporate-party-dj-setup-manhattan-nyc': { ...LSP, full: '/corporate-party-dj-setup-manhattan-nyc.jpg', w: 1400, h: 1867, title: 'Sound on a working office floor', alt: 'Two tall speakers on stands flank a white DJ booth on a Midtown Manhattan office floor, DJ DX at the laptop behind it' },
  '/home/book-holiday': { ...LSP, full: '/corporate-holiday-party-dj-manhattan-nyc.jpg', w: 1400, h: 1867, title: 'A full room by the windows', alt: 'Guests beside a long counter under a curved slatted ceiling at an in-office company reception in Midtown Manhattan' },

  // Saks Fifth Avenue, Water Mill, August 2026 (Linsey Kromer)
  '/saks-dj-dx-dancefloor-water-mill-hamptons': { ...SAKS, full: '/saks-dj-dx-dancefloor-water-mill-hamptons.jpg', w: 1400, h: 2099, title: 'Dancing under the tent', alt: 'A woman in a white gown dances with a little girl in a pink tutu under a white sailcloth tent, DJ DX at the lit booth behind them, Water Mill, New York' },
  '/saks-dj-dx-booth-setup-water-mill-hamptons': { ...SAKS, full: '/saks-dj-dx-booth-setup-water-mill-hamptons.jpg', w: 1400, h: 2099, title: 'The full setup under the tent', alt: 'DJ DX in headphones at a laptop on a white booth branded Saks Fifth Avenue, speakers on tripods and red flowers at each side, under a sailcloth tent in Water Mill' },
  '/saks-dj-dx-behind-the-decks-water-mill-hamptons': { ...SAKS, full: '/saks-dj-dx-behind-the-decks-water-mill-hamptons.jpg', w: 1400, h: 2099, title: 'Behind the decks', alt: 'DJ DX behind a glowing white booth with red roses on top, a garden and trees beyond the open tent, at a Hamptons estate event in Water Mill' },
  '/saks-dj-dx-mixing-water-mill-hamptons': { ...SAKS, full: '/saks-dj-dx-mixing-water-mill-hamptons.jpg', w: 900, h: 1200, title: 'Mixing at golden hour', alt: 'DJ DX mixing behind a white booth with a soft purple glow and red roses, speakers on stands and a garden behind the tent, Water Mill, New York' },
  '/saks-dj-dx-water-mill-hamptons': { ...SAKS, full: '/saks-dj-dx-water-mill-hamptons.jpg', w: 900, h: 1200, title: 'The booth on the tent floor', alt: 'DJ DX at a laptop on a lit white booth between two speakers, flowers at its foot, under a sailcloth tent at a Water Mill estate' },
  '/saks-dj-booth-tent-water-mill-nyc': { ...SAKS, full: '/saks-dj-booth-tent-water-mill-nyc.jpg', w: 900, h: 1200, title: 'The booth before guests', alt: 'An empty white DJ booth with red flowers between two speakers on tripods, under a sailcloth tent on a lawn in Water Mill, New York' },
  '/saks-estate-poolside-water-mill-hamptons': { ...SAKS, full: '/saks-estate-poolside-water-mill-hamptons.jpg', w: 1400, h: 933, title: 'Poolside lounge', alt: 'Pastel pink and mint lounge sofas on the lawn beside the pool, guests in white under a peaked sailcloth tent, at a Hamptons estate in Water Mill' },
  '/saks-golden-hour-tent-water-mill-hamptons': { ...SAKS, full: '/saks-golden-hour-tent-water-mill-hamptons.jpg', w: 1400, h: 933, title: 'Golden hour on the lawn', alt: 'A peaked sailcloth tent glowing at dusk on a striped lawn, pastel lounge seating beside it and dark trees against a violet sky, Water Mill, New York' },
  '/saks-tent-night-water-mill-hamptons': { ...SAKS, full: '/saks-tent-night-water-mill-hamptons.jpg', w: 1400, h: 934, title: 'The tent after dark', alt: 'A sailcloth tent lit warm against a deep blue night sky, a modern glass house and striped lawn beside it, at a Hamptons estate event in Water Mill' },
  '/saks-jared-lehr-showcase-water-mill-hamptons': { ...SAKS, full: '/saks-jared-lehr-showcase-water-mill-hamptons.jpg', w: 1400, h: 934, title: 'The Jared Lehr showcase', alt: 'Guests browse jewelry on white pedestals beneath a sailcloth tent, tall floral arrangements and string lights overhead, Water Mill, New York' },
  '/saks-jared-lehr-place-card-water-mill-hamptons': { ...SAKS, full: '/saks-jared-lehr-place-card-water-mill-hamptons.jpg', w: 1400, h: 2099, title: 'The place card', alt: 'Close-up of a cream place card printed with Saks Fifth Avenue and Jared Lehr, orange roses and red blooms spilling across the table' },
  '/saks-tent-bar-lounge-water-mill-nyc': { ...SAKS, full: '/saks-tent-bar-lounge-water-mill-nyc.jpg', w: 900, h: 1200, title: 'Cocktail hour', alt: 'The bar and lounge under a sailcloth tent, white pedestals and florals, a speaker in the foreground, at a Water Mill estate event' },
  '/hero-saks-estate-poolside-hamptons': { ...SAKS, full: '/hero-saks-estate-poolside-hamptons.jpg', w: 1920, h: 1279, title: 'Poolside lounge', alt: 'Pastel lounge sofas on the lawn beside a peaked sailcloth tent, guests in white, at a Hamptons estate in Water Mill' },
  '/hero-saks-tent-night-hamptons': { ...SAKS, full: '/hero-saks-tent-night-hamptons.jpg', w: 1920, h: 1279, title: 'The tent after dark', alt: 'A sailcloth tent lit warm against a deep blue night sky beside a modern glass house, Water Mill, New York' },
  '/hero-hamptons': { ...SAKS, full: '/hero-hamptons-2560.jpg', w: 2560, h: 1440, title: 'DJ DX under the tent in Water Mill', alt: 'DJ DX in headphones at a laptop on a white booth lined with red roses, speakers either side, a green lawn and trees beyond the tent, Water Mill, New York' },

  // NautaDutilh, 620 Loft & Garden, June 2, 2026
  '/nautadutilh-dj-dx-620-loft-garden-nyc': { ...NAUTA, full: '/nautadutilh-dj-dx-620-loft-garden-nyc.jpg', w: 1600, h: 2133, title: 'DJ DX on the 620 Loft & Garden rooftop', alt: "DJ DX in a cream shirt and sunglasses beside a white booth with a keyboard on a rooftop garden, St. Patrick's Cathedral spires and Midtown towers behind" },
  '/home/book-corporate': { ...NAUTA, full: '/nautadutilh-dj-dx-620-loft-garden-nyc.jpg', w: 1600, h: 2133, title: 'DJ DX on the 620 Loft & Garden rooftop', alt: "DJ DX beside a white booth and keyboard at a law firm reception on a Rockefeller Center rooftop garden, St. Patrick's spires behind" },
  '/nautadutilh-dj-booth-cathedral-nyc': { ...NAUTA, full: '/nautadutilh-dj-booth-cathedral-nyc.jpg', w: 1920, h: 720, title: 'At the booth beside the tent', alt: 'DJ DX, headphones pressed to one ear, at a laptop on the booth while suited guests gather on the rooftop steps beside a white tent, Rockefeller Center' },
  '/nautadutilh-group-photo-cathedral-nyc': { ...NAUTA, full: '/nautadutilh-group-photo-cathedral-nyc.jpg', w: 1920, h: 720, title: "St. Patrick's from the rooftop", alt: "St. Patrick's Cathedral's white Gothic spires seen from the 620 Loft & Garden rooftop, the edge of a reception tent and Midtown towers in frame" },
  '/nautadutilh-julie-violin-cathedral-nyc': { ...NAUTA, full: '/nautadutilh-julie-violin-cathedral-nyc.jpg', w: 1920, h: 720, title: 'Julie Schatz on live violin', alt: "Julie Schatz smiles mid-performance on violin beside the DJ booth, guests in the rooftop garden and St. Patrick's Cathedral behind" },
  '/nautadutilh-soul-shades-violin-nyc': { ...NAUTA, full: '/nautadutilh-soul-shades-violin-nyc.jpg', w: 1600, h: 2133, title: 'Soul Shades in the garden', alt: "Full-length view of Julie Schatz playing violin on the rooftop garden's stone path beside the DJ booth, cathedral spires and Midtown towers above" },
  '/nautadutilh-violin-skyline-nyc': { ...NAUTA, full: '/nautadutilh-violin-skyline-nyc.jpg', w: 1600, h: 2133, title: 'Live violin over the DJ set', alt: "Julie Schatz in a black-and-white zebra-print dress plays violin beside a white DJ booth and keyboard, St. Patrick's Gothic spires rising behind" },

  // Hutong, November 21, 2026 (card crop of the venue photo)
  '/home/book-private': { ctx: 'show:hutong', full: '/venues/hutong-nyc-dj-dx-booth-private-event.jpg', w: 1800, h: 2400, event: 'Private event at Hutong NYC', place: 'Hutong, Bloomberg Tower, 731 Lexington Avenue, New York', date: '2026-11-21', title: 'The booth by the windows', alt: 'DJ DX behind a booth glowing violet, speakers on stands either side, tall windows of Midtown city lights behind, at a private event at Hutong NYC' },

  // TEDxYouth@RVA (photos by TEDxYouth@RVA; year not confirmed)
  '/show-1': { ...TEDX, full: '/show-1.jpg', w: 1920, h: 1279, title: 'On the TEDxYouth@RVA stage', alt: 'DJ DX and a live band on the TEDxYouth@RVA stage, the audience in silhouette in front' },
  '/show-2': { ...TEDX, full: '/show-2.jpg', w: 1920, h: 1279, title: 'With the band at TEDxYouth@RVA', alt: 'DJ DX on the TEDxYouth@RVA stage beside guitar, bass and drums under blue light, the red TEDx letters across the front' },
  '/show-3': { ...TEDX, full: '/show-3.jpg', w: 1920, h: 1279, title: 'On the red circle', alt: 'DJ DX on the mic on the red circle in front of giant TEDxYouth letters' },
  '/show-4': { ...TEDX, full: '/show-4.jpg', w: 1920, h: 1279, title: 'The full house', alt: 'A full theatre watching the TEDxYouth@RVA stage, a PAUSE slide on the big screen' },
  '/show-5': { ...TEDX, full: '/show-5.jpg', w: 1920, h: 1279, title: 'From the back of the house', alt: 'The TEDxYouth@RVA stage seen from the back of a dark, full auditorium' },
  '/show-6': { ...TEDX, full: '/show-6.jpg', w: 1440, h: 958, title: 'With the bassist', alt: 'DJ DX on stage in a dark shirt with a bassist behind him under blue stage light' },
  '/show-7': { ...TEDX, full: '/show-7.jpg', w: 1920, h: 1279, title: 'Soundcheck', alt: 'DJ DX at soundcheck on the red circle of an empty auditorium stage, a technician adjusting gear beside him' },
  '/show-19': { ...TEDX, full: '/show-19.jpg', w: 1279, h: 1920, title: 'Mid-talk', alt: 'DJ DX on the mic on the red circle in front of the RVA letters' },
  '/show-20': { ...TEDX, full: '/show-20.jpg', w: 1440, h: 958, title: 'In front of the TEDx letters', alt: 'DJ DX on the mic in front of the red TEDx letters at TEDxYouth@RVA' },

  // Older live photos (event, date and photographer not confirmed)
  '/show-8': { credit: null, full: '/show-8.jpg', w: 1920, h: 1282, title: 'Portrait', alt: 'Close portrait of DJ DX in a red patterned cap' },
  '/show-9': { credit: null, full: '/show-9.jpg', w: 1920, h: 1370, title: 'On the mic', alt: 'DJ DX in a red patterned cap performing on the mic' },
  '/show-10': { credit: null, full: '/show-10.jpg', w: 1920, h: 1282, title: 'Live, in black and white', alt: 'Black-and-white photo of DJ DX performing on the mic' },
  '/show-11': { credit: null, full: '/show-11.jpg', w: 1920, h: 1282, title: 'Live, in black and white', alt: 'Black-and-white photo of DJ DX on the mic, one hand raised' },
  '/show-12': { credit: null, full: '/show-12.jpg', w: 1920, h: 1280, title: 'On the mic', alt: 'DJ DX in profile on the mic in a red cap' },
  '/show-13': { credit: null, full: '/show-13.jpg', w: 1280, h: 1920, title: 'Number 7', alt: 'DJ DX seen from behind in a pinstriped number 7 jersey under stage lights' },
  '/show-15': { credit: null, full: '/show-15.jpg', w: 1280, h: 1920, title: 'At the decks', alt: 'DJ DX in a pinstriped jersey and headphones at the decks' },
  '/show-16': { credit: null, full: '/show-16.jpg', w: 853, h: 1280, title: 'On the mic', alt: 'DJ DX on the mic in a pinstriped jersey under warm stage light' },
  '/show-18': { credit: null, full: '/show-18.jpg', w: 1152, h: 766, title: 'On the mic', alt: 'DJ DX in glasses performing on the mic against a pale backdrop' },

  // Hourglass Sessions studio set (DJ DX's own phone photos)
  '/epk-hero': { ...STUDIO, full: '/epk-hero.jpg', w: 1920, h: 1440, title: 'DJ DX live in the studio', alt: 'DJ DX smiling at the mic behind the decks, lit in violet with a white geometric light wall behind him' },
  '/show-21': { ...STUDIO, full: '/show-21.jpg', w: 1920, h: 1280, title: 'At the controller', alt: 'DJ DX at a DJ controller on a violet-lit table, a mic on a boom arm and a geometric light wall behind him' },
  '/show-22': { ...STUDIO, full: '/show-22.jpg', w: 1920, h: 1280, title: 'At the mic', alt: 'DJ DX smiling at the mic, lit in violet with a white geometric light wall behind him' },
  '/dj-dx-portrait': { ...STUDIO, full: '/dj-dx-portrait.jpg', w: 320, h: 320, title: 'DJ DX', alt: 'Close portrait of DJ DX smiling under violet light' },
  '/dj-dx-metaverse-hourglass-sessions-poster': { credit: null, event: 'Live set in the Metaverse with Hourglass Sessions', full: '/dj-dx-metaverse-hourglass-sessions-poster.jpg', w: 1920, h: 1080, title: 'Live in the Metaverse', alt: 'DJ DX at the mic and decks in a violet-lit set for Hourglass Sessions' },

  // DJ DX and Julie Schatz (Soul Shades); event and photographer not confirmed
  '/violin-dj-hero': { ...VIOLIN, full: '/violin-dj-hero.jpg', w: 1920, h: 1080, title: 'DJ DX and Julie Schatz', alt: 'Julie Schatz plays violin beside a keyboard while DJ DX mixes at a white booth in a bright room with tall white windows and a fireplace' },
  '/hero-1': { ...VIOLIN, full: '/hero-1.jpg', w: 1920, h: 1080, title: 'DJ DX and Julie Schatz', alt: 'Julie Schatz plays violin beside a keyboard while DJ DX mixes at a white booth in a bright room with tall white windows' },
  '/latest-corporate-hero': { ...VIOLIN, full: '/latest-corporate-hero.jpg', w: 1024, h: 576, title: 'DJ DX and Julie Schatz', alt: 'Julie Schatz, in white, plays violin beside DJ DX at a white booth and keyboard, flowers on the mantel behind them' },
  '/corporate-hero-alt': { ...VIOLIN, full: '/corporate-hero-alt.jpg', w: 1920, h: 1080, title: 'DJ DX and Julie Schatz', alt: 'Julie Schatz plays violin beside a keyboard while DJ DX mixes at a white booth in a bright room with tall white windows' },
  '/home/book-weddings': { ...VIOLIN, full: '/violin-dj-hero.jpg', w: 1920, h: 1080, title: 'DJ DX and Julie Schatz', alt: 'Julie Schatz plays violin beside a keyboard in a bright room with tall white windows, DJ DX at the booth beside her' },

  // Groove on Grove, Jersey City, 2014 (news post; photographer not confirmed)
  '/venues/groove-on-grove-dj-dx-stage-jersey-city-2014': { ...GROOVE, full: '/venues/groove-on-grove-dj-dx-stage-jersey-city-2014.jpg', w: 1642, h: 923, title: 'Headlining Groove on Grove', alt: 'DJ DX performing on the Groove on Grove stage at the Grove Street PATH Plaza, Jersey City, August 2014' },
  '/venues/groove-on-grove-grove-street-plaza-jersey-city-2014': { ...GROOVE, full: '/venues/groove-on-grove-grove-street-plaza-jersey-city-2014.jpg', w: 1518, h: 854, title: 'The Groove on Grove stage', alt: 'DJ DX on stage at Groove on Grove, Grove Street PATH Plaza, Jersey City, August 2014' },

  // Soul Shades portraits
  '/ss-hero': { credit: 'Soul Shades', ctx: 'soul-shades', full: '/ss-hero.jpg', w: 1792, h: 2390, title: 'Soul Shades', alt: 'Soul Shades portrait: DJ DX and Julie Schatz in dark coats and sunglasses against a warm brown backdrop' },
  '/destination-hero': { credit: 'Soul Shades', ctx: 'soul-shades', full: '/destination-hero.jpg', w: 1536, h: 2048, title: 'Soul Shades', alt: 'DJ DX and Julie Schatz in dark coats and sunglasses against a warm brown backdrop' },

  // Archive: Rebel NYC (Midtown)
  '/venues/rebel-nyc-dj-dx-cdjs-midtown': { credit: null, event: 'Club night', place: 'Rebel NYC (Club Rebel), Midtown Manhattan', full: '/venues/rebel-nyc-dj-dx-cdjs-midtown.jpg', w: 1280, h: 853, title: 'On the CDJs at Rebel NYC', alt: 'DJ DX in a pinstriped jersey on the CDJs at Rebel NYC (Club Rebel), Midtown Manhattan, under blue light' },
  '/venues/rebel-nyc-dj-dx-mic-midtown': { credit: null, event: 'Club night', place: 'Rebel NYC (Club Rebel), Midtown Manhattan', full: '/venues/rebel-nyc-dj-dx-mic-midtown.jpg', w: 853, h: 1280, title: 'On the mic at Rebel NYC', alt: 'DJ DX on the mic in a pinstriped jersey at Rebel NYC, West 30th Street, Manhattan' },
  '/venues/rebel-nyc-dj-dx-decks-midtown': { credit: null, event: 'Club night', place: 'Rebel NYC (Club Rebel), Midtown Manhattan', full: '/venues/rebel-nyc-dj-dx-decks-midtown.jpg', w: 1280, h: 853, title: 'Mixing at Rebel NYC', alt: 'DJ DX in headphones mixing on lit decks at Rebel NYC, Midtown Manhattan' },
};

// Venue gallery photos (src/data/venues.ts) become records automatically.
// Archive photos from before 2016 have no confirmed photographer.
const fromVenues: Record<string, PhotoRecord> = {};
for (const v of VENUES) {
  const place = v.address ? `${v.name}, ${v.address.street}, ${v.address.locality}, ${v.address.region}` : `${v.name}, ${v.area}`;
  const archive = !!v.event && Number(v.event.startDate.slice(0, 4)) < 2016;
  for (const ph of v.photos ?? []) {
    fromVenues[ph.src] = {
      full: `${ph.src}.jpg`, w: ph.w, h: ph.h,
      title: ph.cap ? ph.cap : (ph.caption ?? ph.alt).split(/[.,]/)[0],
      alt: ph.alt,
      event: v.event?.name,
      place,
      date: v.event?.startDate,
      credit: ph.credit !== undefined ? ph.credit : archive ? null : undefined,
      ctx: `venue:${v.slug}`,
    };
  }
}

// Album photos (src/data/albums.ts): the album photo shoot and music video shoots.
const fromAlbums: Record<string, PhotoRecord> = {};
for (const a of ALBUMS) {
  for (const ph of a.photos) {
    const shoot = ph.set === 'shoot';
    const s = shoot ? a.shoot : a.videoShoot;
    fromAlbums[ph.src] = {
      full: `${ph.src}.jpg`, w: ph.w, h: ph.h, title: ph.title, alt: ph.alt,
      event: s.event, place: s.place, date: shoot ? a.shoot.date : undefined,
      credit: s.credit, ctx: `album:${a.slug}`,
    };
  }
}

const RECORDS: Record<string, PhotoRecord> = { ...fromVenues, ...fromAlbums, ...MANUAL };

/** Every record, keyed by photoKey (photo pages are built from this in photoPages.ts). */
export const allPhotoRecords = (): [string, PhotoRecord][] => Object.entries(RECORDS);
/** Points another file (an archive resize) at an existing record. Aliases are not listed by allPhotoRecords. */
const ALIASES: Record<string, PhotoRecord> = {};
export const aliasPhoto = (src: string, rec: PhotoRecord) => { ALIASES[photoKey(src)] = rec; };

/** "/epk-hero-900.webp", "https://djdxmusic.com/epk-hero.jpg" -> "/epk-hero" */
export function photoKey(src: string): string {
  return src
    .replace(/^https?:\/\/[^/]+/, '')
    .split(/[?#]/)[0]
    .replace(/\.(jpe?g|png|webp|avif)$/i, '')
    .replace(/-(320|480|640|800|900|1200|1600|1920|2560)$/, '');
}

export const photoFor = (src: string): PhotoRecord | undefined => { const k = photoKey(src); return RECORDS[k] ?? ALIASES[k]; };

/** Alt text for a photo, from the record (falls back to the given text). */
export const photoAlt = (src: string, fallback = '') => photoFor(src)?.alt ?? fallback;

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
export function humanDate(d?: string): string | undefined {
  if (!d) return undefined;
  const m = d.match(/^(\d{4})(?:-(\d{2}))?(?:-(\d{2}))?$/);
  if (!m) return d;
  if (!m[2]) return m[1];
  return m[3] ? `${MONTHS[+m[2] - 1]} ${+m[3]}, ${m[1]}` : `${MONTHS[+m[2] - 1]} ${m[1]}`;
}
