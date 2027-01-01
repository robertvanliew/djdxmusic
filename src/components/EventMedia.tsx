import { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { Link } from 'react-router-dom';
import Lightbox from './Lightbox';
import { WaveStrip } from './Wave';
import { pageForSrc, thumbOf } from '../data/photoPages';
import { videoPageForSrc } from '../data/videoPages';
import { isCourtesy } from '../lib/mediaRights';

// Rights data the viewer reads to print its credit line (see Lightbox.tsx).
const rightsAttrs = (m: Media) => ({
  'data-caption': m.caption || m.alt,
  'data-title': m.cap,
  ...(m.event ? { 'data-event': m.event } : {}),
  ...(m.ctx ? { 'data-ctx': m.ctx } : {}),
  ...(m.credit ? { 'data-credit': m.credit } : {}),
  ...(m.place ? { 'data-place': m.place } : {}),
  ...(m.date ? { 'data-date': m.date } : {}),
});

/* Photo and video tiles for past events: a bento grid where the first tile is
   the hero, every tile carries a caption and an expand badge, and a click
   opens the full-screen viewer (Lightbox). Videos are muted loops that only
   play while on screen and never download until they are near the viewport,
   so a page with a dozen clips stays light. Used on the homepage ("Where I've
   Played") and every /venues/<slug> page. A photo with a page in the photo
   archive (/photos/<slug>) gets a crawlable "Record" link on its tile; a clip's
   "Video" badge links to its watch page (/videos/<slug>). */

export type Media = {
  kind: 'img' | 'video';
  src: string;           // image: full path incl. extension; video: mp4 path
  webp?: string;         // optional WebP copy of an image
  poster?: string;       // video poster
  preview?: string;      // light, silent loop for the tile; src (HD) plays in the viewer
  alt: string;           // screen-reader text: what is in the frame
  cap: string;           // short label printed on the tile
  caption?: string;      // editorial caption in the full-screen viewer (falls back to alt)
  credit?: string | null; // photographer, when not DJ DX (e.g. Linsey Kromer); null: not confirmed
  place?: string;        // where it was taken, shown in the viewer's credit line
  event?: string;        // the event, shown in the viewer's info panel
  ctx?: string;          // the viewer's side panel: 'show:<id>' or 'venue:<slug>' (photoContext.ts)
  date?: string;         // "2026-12-16" or "December 16, 2026"
  w?: number;
  h?: number;
};

const EASE = [0.23, 1, 0.32, 1] as const;

const PlayGlyph = () => (
  <svg width="9" height="9" viewBox="0 0 10 10" fill="currentColor" aria-hidden="true"><path d="M2 1l7 4-7 4z" /></svg>
);

function InViewVideo({ m }: { m: Media }) {
  const ref = useRef<HTMLVideoElement>(null);
  const reduce = useReducedMotion();
  // A poster downloads as soon as the <video> exists, even far down the page.
  // Attach it only when the tile comes within about 600 px of view, so
  // off-screen posters never compete with the top of the page on a phone.
  const [near, setNear] = useState(false);
  useEffect(() => {
    const v = ref.current;
    if (!v || typeof IntersectionObserver === 'undefined') return;
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { setNear(true); io.disconnect(); }
    }, { rootMargin: '600px 0px' });
    io.observe(v);
    return () => io.disconnect();
  }, []);
  useEffect(() => {
    const v = ref.current;
    if (!v || reduce || typeof IntersectionObserver === 'undefined') return;
    const io = new IntersectionObserver(([e]) => {
      // Muted is re-asserted here: browsers only autoplay muted video, and a
      // hydrated page can arrive without the property set.
      if (e.isIntersecting) { v.muted = true; v.preload = 'auto'; v.play().catch(() => {}); }
      else v.pause();
    }, { rootMargin: '200px 0px', threshold: 0.25 });
    io.observe(v);
    return () => io.disconnect();
  }, [reduce]);
  return (
    <>
    <video
      ref={ref}
      data-lb
      data-full={m.src}
      src={m.preview || m.src}
      poster={near ? m.poster : undefined}
      muted
      loop
      playsInline
      preload="none"
      controlsList="nodownload"
      disablePictureInPicture
      draggable={false}
      aria-label={m.credit ? `${m.alt}. Video: ${m.credit}` : m.alt}
      {...rightsAttrs(m)}
    />
    <WaveStrip src={m.src} video={ref} />
    </>
  );
}

function Tile({ m, i, lead, wide, off }: { m: Media; i: number; lead: boolean; wide: boolean; off: boolean }) {
  const reduce = useReducedMotion();
  const by = m.credit && (isCourtesy(m.credit) ? `Courtesy of ${m.credit}` : `Photo: ${m.credit}`);
  const caption = by ? `${m.alt}. ${by}` : m.alt;
  const page = m.kind === 'img' ? pageForSrc(m.src) : undefined;
  const watch = m.kind === 'video' ? videoPageForSrc(m.src) : undefined;
  // Archive photos also exist as a 480 px copy. Offering both lets a small or
  // low-density screen take the light one; sharp phone screens still pick the
  // full-size file, so nothing looks softer.
  const webpSet = m.webp && page && m.w ? `${thumbOf(page.slug)} 480w, ${m.webp} ${m.w}w` : m.webp;
  const sizes = lead || wide ? '(max-width: 700px) 100vw, 740px' : '(max-width: 700px) 50vw, 320px';
  return (
    <motion.figure
      hidden={off}
      className={`em-tile${lead ? ' em-tile--lead' : ''}${m.kind === 'video' ? ' em-tile--wave' : ''}`}
      initial={reduce ? { opacity: 0 } : { opacity: 0, y: 24 }}
      whileInView={reduce ? { opacity: 1 } : { opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '0px 0px -8% 0px' }}
      transition={{ duration: 0.6, delay: Math.min(i, 6) * 0.06, ease: EASE }}
    >
      <button type="button" className="lb-hit" aria-label={`View full screen: ${m.cap}`} />
      {m.kind === 'video' ? (
        <InViewVideo m={m} />
      ) : (
        <picture>
          {webpSet && <source type="image/webp" srcSet={webpSet} sizes={webpSet !== m.webp ? sizes : undefined} />}
          <img data-lb data-full={m.src} src={m.src} alt={caption} width={m.w} height={m.h} loading="lazy" decoding="async" draggable={false} {...rightsAttrs(m)} />
        </picture>
      )}
      {m.kind === 'video' && (watch
        ? <Link className="em-badge em-badge--link" to={`/videos/${watch.slug}`} aria-label={`Watch page: ${watch.rec.title}`}><PlayGlyph /> Video</Link>
        : <span className="em-badge"><PlayGlyph /> Video</span>)}
      {page && <Link className="em-rec" to={`/photos/${page.slug}`} aria-label={`Photo record: ${page.rec.title}`}>Record</Link>}
      <figcaption className="em-cap" aria-hidden="true">
        {m.cap}{by && <span className="em-credit">{by}</span>}
      </figcaption>
    </motion.figure>
  );
}

// `first`: show only that many tiles, with a "See all" button for the rest. The rest stay in
// the page, hidden, so nothing downloads early but their captions and links can be read.
export default function EventMedia({ items, label, variant = 'bento', first }: { items: Media[]; label: string; variant?: 'bento' | 'grid'; first?: number }) {
  const [all, setAll] = useState(false);
  const grid = useRef<HTMLDivElement>(null);
  const cut = first && !all && items.length > first ? first : 0;
  const showAll = () => {
    setAll(true);
    // Keyboard and screen reader users carry on from the first new tile
    requestAnimationFrame(() => grid.current?.children[cut]?.querySelector<HTMLElement>('.lb-hit')?.focus({ preventScroll: true }));
  };
  return (
    <Lightbox label={label}>
      <div ref={grid} className={`em-grid em-grid--${variant}${cut ? ' em-grid--cut' : ''}`} data-count={items.length}>
        {items.map((m, i) => <Tile key={m.src} m={m} i={cut || !first ? i : Math.max(0, i - first)} lead={variant === 'bento' && i === 0} wide={variant === 'bento' && (i === items.length - 1 || i === cut - 1)} off={!!cut && i >= cut} />)}
      </div>
      {cut > 0 && <button type="button" className="btn-ghost em-more" onClick={showAll}>See all {items.length}</button>}
    </Lightbox>
  );
}
