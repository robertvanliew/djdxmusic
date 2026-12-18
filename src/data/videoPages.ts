import { allVideoRecords, videoKey, type VideoRecord } from './videos';
import { VIDEO_META } from './videoMeta';
import { contextFor } from './photoContext';
import { photoGroups } from './photoPages';

/* The video archive: one watch page per clip at /videos/<slug>, grouped by
   event on /videos. Built from the video records (src/data/videos.ts), so a
   clip added there gets its page automatically. The page's main content is
   the clip itself, which is what Google needs to show a video result.

   Length and first-published date come from the files themselves
   (scripts/video-meta.mjs -> videoMeta.ts). Grid thumbnails,
   /photos/v/<slug>.webp, are made from each poster by scripts/video-images.mjs.
   (The page lives at /videos/<slug>; the clip file stays /videos/<slug>.mp4.) */

export type VideoPage = {
  slug: string;
  key: string;
  rec: VideoRecord;
  group: string;
  /** ISO 8601, e.g. PT21S. */
  duration?: string;
  seconds?: number;
  uploadDate?: string;
};
export type VideoGroup = {
  id: string;
  title: string;
  meta: string;
  text?: string;
  href?: string;
  cta?: string;
  date?: string;
  videos: VideoPage[];
  /** First photo page of the same event, when the photo archive has one. */
  photoSet?: { slug: string; count: number };
};

export const videoSlug = (src: string) => videoKey(src).split('/').pop() || '';
export const videoThumbOf = (slug: string) => `/photos/v/${slug}.webp`;
/** "0:21", "1:24" */
export const clock = (s?: number) => (s == null ? '' : `${Math.floor(Math.round(s) / 60)}:${String(Math.round(s) % 60).padStart(2, '0')}`);

const PAGES: VideoPage[] = [];
const BY_SLUG = new Map<string, VideoPage>();
for (const [key, rec] of allVideoRecords()) {
  const m = VIDEO_META[key];
  const slug = videoSlug(rec.full);
  if (BY_SLUG.has(slug)) continue;
  const page: VideoPage = {
    slug, key, rec,
    group: rec.ctx ?? `event:${rec.event ?? 'DJ DX'}`,
    duration: m?.duration ?? undefined,
    seconds: m?.seconds ?? undefined,
    uploadDate: rec.uploadDate ?? m?.added ?? undefined,
  };
  PAGES.push(page);
  BY_SLUG.set(slug, page);
}

const GROUPS: VideoGroup[] = [];
{
  const map = new Map<string, VideoGroup>();
  const photoSets = photoGroups();
  for (const p of PAGES) {
    let g = map.get(p.group);
    if (!g) {
      const ctx = p.rec.ctx ? contextFor(p.rec.ctx) : undefined;
      const ps = photoSets.find(s => s.id === p.group);
      g = {
        id: p.group,
        title: ctx && p.rec.ctx ? ctx.title : p.rec.event ?? p.rec.title,
        meta: ctx && p.rec.ctx ? ctx.meta : p.rec.place ?? '',
        text: p.rec.ctx ? ctx?.text : undefined,
        href: p.rec.ctx ? ctx?.href : undefined,
        cta: p.rec.ctx ? ctx?.cta : undefined,
        date: p.rec.date,
        videos: [],
        ...(ps ? { photoSet: { slug: ps.photos[0].slug, count: ps.photos.length } } : {}),
      };
      map.set(p.group, g);
      GROUPS.push(g);
    }
    g.videos.push(p);
  }
  // Newest event first; undated groups last.
  GROUPS.sort((a, b) => (b.date ?? '').localeCompare(a.date ?? ''));
  // Pages follow group order, so prev/next and the archive read the same way.
  PAGES.sort((a, b) => GROUPS.findIndex(g => g.id === a.group) - GROUPS.findIndex(g => g.id === b.group));
}

export const videoPages = () => PAGES;
export const videoGroups = () => GROUPS;
export const videoPage = (slug: string) => BY_SLUG.get(slug);
export const videoGroupOf = (p: VideoPage) => GROUPS.find(g => g.id === p.group)!;
/** The watch page for any clip src (HD, preview or full URL). */
export const videoPageForSrc = (src: string) => BY_SLUG.get(videoSlug(src));
