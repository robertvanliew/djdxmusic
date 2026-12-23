import { aliasPhoto, allPhotoRecords, photoKey, type PhotoRecord } from './photos';
import { contextFor } from './photoContext';

/* The photo archive: one page per event photo at /photos/<slug>, grouped by
   event on /photos. Built from the photo records (src/data/photos.ts), so a
   photo added there with an event gets its page automatically.

   Which photos get a page: those tied to a confirmed event or venue, plus
   the Soul Shades photos. Studio shots, unplaced live photos and alternate
   crops of the same picture (hero and card versions) do not, so the archive
   holds no near-duplicate pages.

   Images: /photos/t/<slug>.webp (480 px wide, grids) and /photos/l/<slug>.webp
   (1600 px wide, the page itself) are made by scripts/photo-images.mjs. */

export type PhotoPage = { slug: string; key: string; rec: PhotoRecord; group: string };
export type PhotoGroup = {
  id: string;
  title: string;
  meta: string;
  text?: string;
  href?: string;
  cta?: string;
  date?: string;
  photos: PhotoPage[];
};

// Alternate crops and duplicate files of pictures that already have a page.
// latest-corporate-hero is an AI-altered copy of violin-dj-hero: never give it a page.
// The 320 px portrait is too small for a page of its own.
const SKIP_KEYS = new Set(['/latest-corporate-hero', '/hero-1', '/corporate-hero-alt', '/destination-hero', '/dj-dx-metaverse-hourglass-sessions-poster', '/dj-dx-portrait']);
const SKIP_EVENTS = new Set<string>();
// Readable page addresses for photos whose file names say nothing.
const SLUGS: Record<string, string> = {
  '/show-1': 'tedxyouth-rva-dj-dx-with-live-band',
  '/show-2': 'tedxyouth-rva-band-under-blue-light',
  '/show-3': 'tedxyouth-rva-dj-dx-on-the-red-circle',
  '/show-4': 'tedxyouth-rva-full-house',
  '/show-5': 'tedxyouth-rva-stage-from-the-back',
  '/show-6': 'tedxyouth-rva-dj-dx-with-bassist',
  '/show-7': 'tedxyouth-rva-soundcheck',
  '/show-19': 'tedxyouth-rva-dj-dx-mid-talk',
  '/show-20': 'tedxyouth-rva-dj-dx-tedx-letters',
  '/violin-dj-hero': 'dj-dx-julie-schatz-violin-and-keys',
  '/ss-hero': 'soul-shades-dj-dx-julie-schatz-portrait',
  '/epk-hero': 'dj-dx-hourglass-sessions-violet-studio',
  '/show-21': 'dj-dx-hourglass-sessions-at-the-controller',
  '/show-22': 'dj-dx-hourglass-sessions-at-the-mic',
};

export const photoSlug = (src: string) => photoKey(src).split('/').pop() || '';
export const thumbOf = (slug: string) => `/photos/t/${slug}.webp`;
export const largeOf = (slug: string) => `/photos/l/${slug}.webp`;

const PAGES: PhotoPage[] = [];
const BY_SLUG = new Map<string, PhotoPage>();
{
  const seenFull = new Set<string>();
  for (const [key, rec] of allPhotoRecords()) {
    if (key.startsWith('/home/') || key.startsWith('/hero-') || SKIP_KEYS.has(key)) continue;
    if (!(rec.event || rec.ctx === 'soul-shades') || (rec.event && SKIP_EVENTS.has(rec.event))) continue;
    if (seenFull.has(rec.full)) continue;
    seenFull.add(rec.full);
    const base = SLUGS[key] ?? photoSlug(rec.full);
    let slug = base;
    for (let n = 2; BY_SLUG.has(slug); n++) slug = `${base}-${n}`;
    const group = rec.ctx ?? `event:${rec.event}|${rec.place ?? ''}`;
    const page = { slug, key, rec, group };
    PAGES.push(page);
    BY_SLUG.set(slug, page);
    aliasPhoto(`/photos/l/${slug}.webp`, rec);
    aliasPhoto(`/photos/t/${slug}.webp`, rec);
  }
}

const GROUPS: PhotoGroup[] = [];
{
  const map = new Map<string, PhotoGroup>();
  for (const p of PAGES) {
    let g = map.get(p.group);
    if (!g) {
      const ctx = p.rec.ctx ? contextFor(p.rec.ctx) : undefined;
      g = ctx
        ? { id: p.group, title: ctx.title, meta: ctx.meta, text: ctx.text, href: ctx.href, cta: ctx.cta, date: p.rec.date, photos: [] }
        : { id: p.group, title: p.rec.event ?? p.rec.title, meta: p.rec.place ?? '', date: p.rec.date, photos: [] };
      map.set(p.group, g);
      GROUPS.push(g);
    }
    g.photos.push(p);
  }
  // Newest event first; undated groups last.
  GROUPS.sort((a, b) => (b.date ?? '').localeCompare(a.date ?? ''));
}

export const photoPages = () => PAGES;
export const photoGroups = () => GROUPS;
export const photoPage = (slug: string) => BY_SLUG.get(slug);
export const groupOf = (p: PhotoPage) => GROUPS.find(g => g.id === p.group)!;
/** The archive page for any image src that has one (used by the viewer's share link). */
export const pageForSrc = (src: string) => {
  const key = photoKey(src);
  return PAGES.find(p => p.key === key || photoKey(p.rec.full) === key);
};
