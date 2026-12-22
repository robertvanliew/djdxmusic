import { VENUES } from './venues';
import { SHOWCASE, type Showcase } from './showcase';
import { humanDate } from './photos';
import { ALBUMS } from './albums';

// The side panel of the photo viewer: the event (or venue) a photo belongs
// to, who played it, and where to go next. Built from showcase.ts and
// venues.ts, so the same confirmed facts as the rest of the site. A photo
// names its context with `ctx` in photos.ts ("show:<id>" or "venue:<slug>");
// photos with none get the About DJ DX card.

export type Person = { name: string; meta: string; href: string; thumb: string; external?: boolean };
export type PhotoContext = {
  kicker: string;
  title: string;
  meta: string;
  text: string;
  href: string;
  cta: string;
  thumb?: string;
  people: Person[];
};

const DJDX: Person = { name: 'DJ DX', meta: 'DJ and host', href: '/epk', thumb: '/people/dj-dx.webp' };
const JULIE: Person = { name: 'Julie Schatz', meta: 'Violinist, Soul Shades', href: 'https://julieschatzmusic.com/', thumb: '/people/julie-schatz.webp', external: true };

const strip = (t: string) => t.replace(/\[([^\]]+)\]\([^)]+\)/g, '$1');
/** Up to ~260 characters, cut at a sentence end. */
const clip = (t: string) => {
  if (t.length <= 260) return t;
  const cut = t.slice(0, 260);
  const end = Math.max(cut.lastIndexOf('. '), cut.lastIndexOf('! '));
  return end > 80 ? cut.slice(0, end + 1) : cut.replace(/\s+\S*$/, '') + '…';
};
const ctaFor = (href: string) =>
  href.startsWith('/work/') ? 'Read the case study' : href.startsWith('/venues/') ? 'See the event' : 'Corporate event DJ';

const withViolin = (s: Showcase) =>
  /violin|Soul Shades|Julie Schatz/i.test([s.sub, ...s.specs.map(x => x[1]), ...s.media.map(m => m.alt)].join(' '));

function fromShow(s: Showcase): PhotoContext {
  return {
    kicker: 'The event',
    title: s.title,
    meta: `${s.venue} · ${s.date}`,
    text: s.sub,
    href: s.href,
    cta: ctaFor(s.href),
    thumb: s.thumb,
    people: withViolin(s) ? [DJDX, JULIE] : [DJDX],
  };
}

const CONTEXTS: Record<string, PhotoContext> = {};
for (const s of SHOWCASE) CONTEXTS[`show:${s.id}`] = fromShow(s);
for (const v of VENUES) {
  const show = SHOWCASE.find(s => s.href === `/venues/${v.slug}`);
  CONTEXTS[`venue:${v.slug}`] = show ? fromShow(show) : {
    kicker: v.event ? 'The event' : 'The venue',
    title: v.name,
    meta: [v.area, v.event ? humanDate(v.event.startDate) : null].filter(Boolean).join(' · '),
    text: clip(strip(v.intro[0] ?? v.summary)),
    href: `/venues/${v.slug}`,
    cta: 'See the event',
    thumb: v.photos?.[0] ? `${v.photos[0].src}.webp` : undefined,
    people: v.soulShades ? [DJDX, JULIE] : [DJDX],
  };
}

const ABOUT: PhotoContext = {
  kicker: 'About the DJ',
  title: 'DJ DX',
  meta: 'New York City event DJ',
  text: 'Weddings, corporate events and private parties across New York, New Jersey and Connecticut, with live violin through Soul Shades.',
  href: '/epk',
  cta: 'About DJ DX',
  thumb: '/people/dj-dx.webp',
  people: [],
};

// DJ DX's live-violin duo. Julie Schatz is the only violinist DJ DX performs with.
CONTEXTS['soul-shades'] = {
  kicker: 'The duo',
  title: 'Soul Shades',
  meta: 'DJ DX + Julie Schatz · DJ and live violin',
  text: 'Soul Shades is DJ DX on the decks with Julie Schatz on live violin, playing over the mix through cocktail hour, dinner and the dance floor, at weddings, corporate events and private parties.',
  href: '/violin-dj-duo-nyc-nj',
  cta: 'DJ with live violin',
  thumb: '/violin-dj-hero-900.webp',
  people: [DJDX, JULIE],
};

// Press: the 2014 Jersey Journal cover story (src/news.ts).
CONTEXTS['news:groove-on-grove-jersey-journal'] = {
  kicker: 'In the press',
  title: 'Groove on Grove, 2014',
  meta: 'Jersey City · August 6, 2014',
  text: "DJ DX headlined Groove on Grove, the free summer concert series at the Grove Street PATH Plaza in Jersey City, and made the cover of the Jersey Journal's Weekend Urge section the week before.",
  href: '/news/groove-on-grove-jersey-journal',
  cta: 'Read the story',
  thumb: '/venues/groove-on-grove-dj-dx-stage-jersey-city-2014.webp',
  people: [DJDX],
};

// Albums (src/data/albums.ts): photos from the album and music video shoots.
for (const a of ALBUMS) {
  CONTEXTS[`album:${a.slug}`] = {
    kicker: 'Album',
    title: a.title,
    meta: `${a.artist} · ${humanDate(a.released)}`,
    text: a.intro,
    href: `/music/${a.slug}`,
    cta: 'See the album',
    thumb: `${a.cover}.webp`,
    people: [DJDX, { name: 'DJ Madden', meta: 'Co-producer', href: `/music/${a.slug}`, thumb: `${a.cover}.webp` }],
  };
}

export const contextFor = (key?: string): PhotoContext => (key && CONTEXTS[key]) || ABOUT;
