import { WaveBar } from './Wave';
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type PointerEvent as RPointerEvent } from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import { Link } from 'react-router-dom';
import { ACQUIRE_URL, LICENSE_PATH, SITE, rightsFor } from '../lib/mediaRights';
import { humanDate, photoFor, photoKey } from '../data/photos';
import { contextFor, type PhotoContext } from '../data/photoContext';
import { videoFor } from '../data/videos';
import { pageForSrc } from '../data/photoPages';
import { videoPageForSrc } from '../data/videoPages';
import { openBooking } from './BookingHost';
import { recordMediaOpen, recordVideoHalf, recordVideoPlay } from '../lib/proofTracking';
import { trackEvent } from '../lib/analytics';

/* Full-screen photo and video viewer (modelled on the Holland Tunnel Gallery
   viewer, taken further).

   - Motion: the photo grows out of its own tile into place (transform and
     clip-path only, so the tile's crop opens out into the whole frame) and
     shrinks back into it on close. Paging slides in the direction of travel.
     Touch: the photo follows the finger; a flick pages, a pull down closes.
     Reduced motion: plain fades.
   - Under the photo: title, description and the rights line, centred.
   - Right panel (wide screens): the event the photo belongs to, who played
     it, a way to that event's page and to "Check your date", then the
     photo's record (Event, Place, Date, Credit, Copyright, License) on one
     aligned grid. Phones get a compact row under the caption that opens the
     same panel as a sheet.

   Facts come from src/data/photos.ts and photoContext.ts, else from the
   tile's data-* attributes. A row whose fact is unknown is left out.

   Two ways in: <Lightbox> (event galleries) and <GlobalPhotoViewer> (every
   other photo listed in photos.ts; mounted once in main.tsx). */

export type ViewerItem = {
  type: 'img' | 'video';
  src: string;
  /** What the tile already shows (shown at once, then swapped for src). */
  thumb?: string;
  poster?: string;
  w: number;
  h: number;
  title: string;
  desc: string;
  event?: string;
  place?: string;
  date?: string;
  /** Photographer; undefined = DJ DX; null = not yet confirmed. */
  credit?: string | null;
  /** Side panel key (photoContext.ts). */
  ctx?: string;
};

const EASE_DRAWER = 'cubic-bezier(.32,.72,0,1)';
const EASE_OUT = 'cubic-bezier(.23,1,.32,1)';
const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const isWide = () => window.innerWidth >= 1024;
const noSave = (e: { preventDefault: () => void }) => e.preventDefault();
const pad2 = (n: number) => String(n).padStart(2, '0');
const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

/* Every photo has its own link: the page URL plus #photo=<file name>. Opening
   the viewer adds a history entry, so Back (and the phone's back gesture)
   closes the viewer instead of leaving the page, and a shared link opens the
   page with that photo already up. */
const HASH = '#photo=';
export const slugOf = (src: string) => (photoKey(src).split('/').pop() || '').replace(/\.[a-z0-9]+$/i, '');
export const hashSlug = () => (location.hash.startsWith(HASH) ? decodeURIComponent(location.hash.slice(HASH.length)) : null);
const pageUrl = () => location.pathname + location.search;
let leaving = false;
let backDone: Promise<void> = Promise.resolve();
// While the viewer owns a history entry the browser must not restore scroll on Back
// (it would put back the position saved when a shared link first loaded: the top).
let savedRestore: ScrollRestoration | null = null;
const holdScroll = () => { if (savedRestore === null) { savedRestore = history.scrollRestoration; history.scrollRestoration = 'manual'; } };
const releaseScroll = () => setTimeout(() => { if (savedRestore !== null) { history.scrollRestoration = savedRestore; savedRestore = null; } }, 600);

/** Builds a viewer item from a gallery tile's media element, preferring the photo record. */
export function itemFromElement(el: Element): ViewerItem {
  const d = (el as HTMLElement).dataset;
  if (el instanceof HTMLVideoElement) {
    const src = d.full || el.getAttribute('src') || el.currentSrc;
    const rec = videoFor(src);
    const label = el.getAttribute('aria-label') || '';
    return {
      type: 'video', src: rec?.full || src, poster: el.poster || rec?.poster, thumb: el.poster || rec?.poster,
      w: Number(d.w) || rec?.w || el.videoWidth || 720, h: Number(d.h) || rec?.h || el.videoHeight || 1280,
      title: d.title || rec?.title || d.caption || label,
      desc: d.caption || rec?.alt || label,
      event: d.event ?? rec?.event, place: d.place ?? rec?.place, date: d.date ?? rec?.date,
      credit: d.credit ?? (rec && rec.credit !== undefined ? rec.credit : undefined), ctx: d.ctx ?? rec?.ctx,
    };
  }
  const img = el as HTMLImageElement;
  const src = d.full || img.currentSrc || img.src;
  const rec = photoFor(img.getAttribute('src') || src);
  return {
    type: 'img',
    src: rec?.full || src,
    thumb: img.currentSrc || img.src,
    w: rec?.w || img.naturalWidth || Number(img.getAttribute('width')) || 1200,
    h: rec?.h || img.naturalHeight || Number(img.getAttribute('height')) || 1600,
    title: rec?.title || d.title || d.caption || img.alt,
    desc: d.caption || rec?.alt || img.alt,
    event: rec?.event ?? d.event,
    place: rec?.place ?? d.place,
    date: rec?.date ?? d.date,
    credit: rec && rec.credit !== undefined ? rec.credit : d.credit,
    ctx: rec?.ctx ?? d.ctx,
  };
}

/** Transform and clip that make the full photo look exactly like its cropped (object-fit: cover) tile. */
function fromTile(tile: DOMRect, f: DOMRect) {
  const s = Math.max(tile.width / f.width, tile.height / f.height);
  const ix = (f.width - tile.width / s) / 2, iy = (f.height - tile.height / s) / 2;
  const tx = tile.left - (f.left + ix * s), ty = tile.top - (f.top + iy * s);
  return { transform: `translate(${tx}px, ${ty}px) scale(${s})`, clipPath: `inset(${iy}px ${ix}px ${iy}px ${ix}px)` };
}
const AT_REST = { transform: 'translate(0px, 0px) scale(1)', clipPath: 'inset(0px 0px 0px 0px)' };
const onScreen = (r?: DOMRect) => !!r && r.width > 0 && r.bottom > 0 && r.top < window.innerHeight;

const Arrow = () => <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M4 12h15M13 6l6 6-6 6" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="square" /></svg>;
const Icon = {
  close: <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="square" /></svg>,
  prev: <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path d="M15 4l-8 8 8 8" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="square" /></svg>,
  next: <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path d="M9 4l8 8-8 8" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="square" /></svg>,
  share: <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M12 3v12M7 8l5-5 5 5M5 13v8h14v-8" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="square" /></svg>,
};

/** The photo's archive page path, when it has one (src/data/photoPages.ts). */
const pagePathFor = (src: string) => {
  if (/\.mp4($|\?)/i.test(src)) { const v = videoPageForSrc(src); return v ? `/videos/${v.slug}` : undefined; }
  const p = pageForSrc(src); return p ? `/photos/${p.slug}` : undefined;
};

/** Shares the photo's own link (its archive page, else this page with #photo=): the phone's share sheet where there is one, else copies it. */
async function sharePhoto(title: string, src: string): Promise<'shared' | 'copied' | 'none'> {
  const path = pagePathFor(src);
  const url = path ? `${SITE}${path}` : location.href;
  trackEvent('photo_share', { photo_title: title });
  if (navigator.share && !isWide()) {
    try { await navigator.share({ title: `${title} | DJ DX`, url }); return 'shared'; } catch { return 'none'; }
  }
  try { await navigator.clipboard.writeText(url); return 'copied'; } catch { return 'none'; }
}

function Facts({ item }: { item: ViewerItem }) {
  const confirmed = item.credit !== null;
  const r = rightsFor(item.credit ?? undefined, item.date);
  const rows: [string, React.ReactNode][] = [];
  if (item.event) rows.push(['Event', item.event]);
  if (item.place) rows.push(['Place', item.place]);
  if (item.date) rows.push(['Date', humanDate(item.date)]);
  if (confirmed) rows.push(['Credit', r.holder]);
  rows.push(['Copyright', confirmed ? r.notice : 'All rights reserved.']);
  rows.push(['License', <a key="l" href={LICENSE_PATH}>Rights managed, permission required</a>]);
  return <dl className="phv-facts">{rows.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>;
}

function Panel({ item, ctx, onLeave, onBook }: { item: ViewerItem; ctx: PhotoContext; onLeave: () => void; onBook: () => void }) {
  const [copied, setCopied] = useState(false);
  const [linked, setLinked] = useState(false);
  const share = () => sharePhoto(item.title, item.src).then(r => { if (r === 'copied') { setLinked(true); setTimeout(() => setLinked(false), 2200); } });
  const copyCredit = () => {
    const page = `${SITE}${location.pathname}`;
    const kind = item.type === 'video' ? 'Video' : 'Photo';
    const line = item.credit === null
      ? `"${item.title}". Courtesy of DJ DX. ${page}`
      : `"${item.title}". ${kind}: ${rightsFor(item.credit ?? undefined).holder}. ${rightsFor(item.credit ?? undefined, item.date).notice} ${page}`;
    navigator.clipboard?.writeText(line).then(() => { setCopied(true); setTimeout(() => setCopied(false), 2200); }, () => {});
  };
  let i = 0;
  const st = () => ({ '--i': i++ } as React.CSSProperties);
  return (
    <>
      <p className="phv-kicker" style={st()}>{ctx.kicker}</p>
      {ctx.thumb && <img className="phv-thumb" style={st()} src={ctx.thumb} alt="" width="88" height="88" />}
      <h2 className="phv-name" style={st()}>{ctx.title}</h2>
      <p className="phv-meta" style={st()}>{ctx.meta}</p>
      <p className="phv-text" style={st()}>{ctx.text}</p>
      {ctx.people.length > 0 && (
        <ul className="phv-people" style={st()} aria-label="Who played">
          {ctx.people.map(p => {
            const inner = <><img src={p.thumb} alt="" width="44" height="44" /><span><b>{p.name}</b><span>{p.meta}</span></span></>;
            return <li key={p.name}>{p.external ? <a href={p.href} target="_blank" rel="noopener">{inner}</a> : <Link to={p.href} onClick={onLeave}>{inner}</Link>}</li>;
          })}
        </ul>
      )}
      <div className="phv-ctas" style={st()}>
        <Link className="phv-cta" to={ctx.href} onClick={onLeave}>{ctx.cta}<Arrow /></Link>
        <button type="button" className="phv-cta phv-cta--line" onClick={onBook}>Check your date</button>
      </div>
      <div className="phv-record" role="group" style={st()} aria-label={item.type === 'video' ? 'Video record' : 'Photo record'}>
        <p className="phv-kicker">{item.type === 'video' ? 'Video record' : 'Photo record'}</p>
        <Facts item={item} />
        <p className="phv-record-links">
          {pagePathFor(item.src) && pagePathFor(item.src) !== location.pathname && <><Link to={pagePathFor(item.src)!} onClick={onLeave}>Open the {item.type === 'video' ? 'video' : 'photo'} page</Link><span aria-hidden="true"> · </span></>}
          <a href={ACQUIRE_URL.replace(SITE, '')}>Request a license</a>
          <span aria-hidden="true"> · </span>
          <button type="button" onClick={copyCredit} className={copied ? 'is-copied' : undefined}>{copied ? 'Credit line copied' : 'Copy credit line'}</button>
          <span aria-hidden="true"> · </span>
          <button type="button" onClick={share} className={linked ? 'is-copied' : undefined}>{linked ? 'Link copied' : `Share this ${item.type === 'video' ? 'video' : 'photo'}`}</button>
        </p>
      </div>
    </>
  );
}

type BodyProps = {
  items: ViewerItem[];
  index: number;
  onIndex: (i: number | null) => void;
  originOf?: (i: number) => Element | null | undefined;
  returnFocus?: HTMLElement | null;
  register: (h: { close: () => void; esc: () => boolean }) => void;
};

type Zoom = { base: DOMRect; z: number; tx: number; ty: number };

function ViewerBody({ items, index, onIndex, originOf, returnFocus, register }: BodyProps) {
  const item = items[index];
  const ctx = contextFor(item.ctx);
  const many = items.length > 1;
  const strip = many && items.length <= 60;
  const stage = useRef<HTMLDivElement>(null);
  const cap = useRef<HTMLElement>(null);
  const media = useRef<HTMLImageElement & HTMLDivElement>(null); // the photo, or the box around the clip
  const film = useRef<HTMLVideoElement>(null);
  const stripEl = useRef<HTMLDivElement>(null);
  const busy = useRef(false);
  const dir = useRef(0); // 0 = opening, ±1 = paging
  const hidden = useRef<HTMLElement | null>(null);
  const [entered, setEntered] = useState(false);
  const [sheet, setSheet] = useState(false);
  const [zoomed, setZoomed] = useState(false);
  const [tip, setTip] = useState('');
  const [shown, setShown] = useState(item.thumb || item.src);
  const halfDone = useRef(false);
  const played = useRef(false);
  const zoom = useRef<Zoom | null>(null);
  const zoomTimer = useRef(0);
  const zoomAt = useRef(0);
  const ptr = useRef('mouse');
  const lastTap = useRef<{ t: number; x: number; y: number } | null>(null);

  const tileOf = (i: number) => (originOf?.(i) as HTMLElement | null | undefined) ?? null;
  const hideTile = (el: HTMLElement | null) => { if (hidden.current) hidden.current.style.visibility = ''; hidden.current = el; if (el) el.style.visibility = 'hidden'; };

  /** Sizes the photo to fit above its caption: as large as fits, at most 1.6x its own pixels. */
  const layout = useCallback(() => {
    const s = stage.current, c = cap.current, m = media.current;
    if (!s || !c || !m || zoom.current) return;
    const cs = getComputedStyle(s);
    const aw = s.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
    const ah = s.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom) - c.offsetHeight - 20;
    const k = Math.max(0.05, Math.min(aw / item.w, ah / item.h, 1.6));
    m.style.width = `${Math.round(item.w * k)}px`;
    m.style.height = `${Math.round(item.h * k)}px`;
  }, [item.w, item.h]);

  // Show the tile's already-loaded image at once, then the full file when it has decoded.
  useEffect(() => {
    setShown(item.thumb || item.src);
    halfDone.current = false; played.current = false;
    recordMediaOpen(item.type === 'img' ? 'photo' : 'video', item.place, item.title);
    if (item.type !== 'img') return;
    let live = true;
    const full = new Image();
    full.decoding = 'async';
    full.src = item.src;
    full.decode().then(() => { if (live) setShown(item.src); }, () => { if (live) setShown(item.src); });
    // Warm both neighbours so paging either way is instant.
    if (many) for (const k of [1, -1]) { const n = items[(index + k + items.length) % items.length]; if (n.type === 'img') new Image().src = n.src; }
    return () => { live = false; };
  }, [item]); // eslint-disable-line react-hooks/exhaustive-deps

  // Place the photo, then bring it in: out of its tile on open, sideways when paging.
  useLayoutEffect(() => {
    zoom.current = null;
    clearTimeout(zoomTimer.current);
    setZoomed(false);
    layout();
    const m = media.current;
    if (!m) return;
    const tile = tileOf(index);
    const d = dir.current;
    if (d === 0) {
      const tr = tile?.getBoundingClientRect();
      if (!reduced() && tile && onScreen(tr)) {
        hideTile(tile);
        m.animate([fromTile(tr!, m.getBoundingClientRect()), AT_REST], { duration: 480, easing: EASE_DRAWER });
      } else {
        m.animate([{ opacity: 0, transform: 'scale(.97)' }, { opacity: 1, transform: 'scale(1)' }], { duration: 220, easing: EASE_OUT });
      }
      requestAnimationFrame(() => setEntered(true));
    } else {
      hideTile(tile && onScreen(tile.getBoundingClientRect()) ? tile : null);
      const dx = reduced() ? 0 : 48 * d;
      m.animate([{ opacity: 0, transform: `translateX(${dx}px)` }, { opacity: 1, transform: 'translateX(0px)' }], { duration: 260, easing: EASE_OUT })
        .finished.catch(() => {}).finally(() => { busy.current = false; });
    }
  }, [index]); // eslint-disable-line react-hooks/exhaustive-deps

  // Keep the current thumbnail centred in the filmstrip.
  useEffect(() => {
    const st = stripEl.current, b = st?.children[index] as HTMLElement | undefined;
    if (!st || !b) return;
    st.scrollTo({ left: b.offsetLeft - (st.clientWidth - b.offsetWidth) / 2, behavior: entered && !reduced() ? 'smooth' : 'auto' });
  }, [index, entered]);

  useEffect(() => {
    const onResize = () => layout();
    window.addEventListener('resize', onResize);
    const ro = new ResizeObserver(onResize);
    if (cap.current) ro.observe(cap.current);
    return () => { window.removeEventListener('resize', onResize); ro.disconnect(); };
  }, [layout]);

  /* Zoom: the photo scales up to its own pixels (2x to 3x) and pans with the
     cursor, or with a finger after a double tap. Only scale and translate
     change, so the morph transform underneath is untouched. */
  const place = (zb: Zoom, tx: number, ty: number, transition: string) => {
    const m = media.current, s = stage.current;
    if (!m || !s) return;
    const sr = s.getBoundingClientRect();
    const W = zb.base.width * zb.z, H = zb.base.height * zb.z;
    const L = W > sr.width ? clamp(zb.base.left + tx, sr.right - W, sr.left) : sr.left + (sr.width - W) / 2;
    const T = H > sr.height ? clamp(zb.base.top + ty, sr.bottom - H, sr.top) : sr.top + (sr.height - H) / 2;
    zb.tx = L - zb.base.left; zb.ty = T - zb.base.top;
    m.style.transition = reduced() ? 'none' : transition;
    m.style.translate = `${zb.tx}px ${zb.ty}px`;
  };
  /** Pans so the point under (x, y) in the stage lines up with the same point of the enlarged photo. */
  const aim = (zb: Zoom, x: number, y: number, transition: string) => {
    const s = stage.current;
    if (!s) return;
    const sr = s.getBoundingClientRect();
    const fx = clamp((x - sr.left) / sr.width, 0, 1), fy = clamp((y - sr.top) / sr.height, 0, 1);
    const W = zb.base.width * zb.z, H = zb.base.height * zb.z;
    place(zb, sr.left - fx * (W - sr.width) - zb.base.left, sr.top - fy * (H - sr.height) - zb.base.top, transition);
  };
  const zoomIn = (x: number, y: number) => {
    const m = media.current;
    if (!m || item.type !== 'img' || busy.current || zoom.current) return;
    m.getAnimations().forEach(a => a.finish());
    const base = m.getBoundingClientRect();
    const z = clamp((m.naturalWidth || base.width * 2) / base.width, 2, 3);
    const zb: Zoom = { base, z, tx: 0, ty: 0 };
    zoom.current = zb;
    zoomAt.current = ptr.current === 'mouse' ? 0 : performance.now();
    clearTimeout(zoomTimer.current);
    setZoomed(true);
    m.style.scale = String(z);
    aim(zb, x, y, `scale .5s ${EASE_DRAWER}, translate .5s ${EASE_DRAWER}`);
    trackEvent('photo_zoom', { photo_title: item.title });
  };
  const zoomOut = () => {
    const m = media.current;
    if (!zoom.current) return;
    zoom.current = null;
    zoomAt.current = ptr.current === 'mouse' ? 0 : performance.now();
    if (m) {
      m.style.transition = reduced() ? 'none' : `scale .42s ${EASE_DRAWER}, translate .42s ${EASE_DRAWER}`;
      m.style.scale = '';
      m.style.translate = '';
    }
    zoomTimer.current = window.setTimeout(() => { setZoomed(false); if (m) m.style.transition = ''; layout(); }, reduced() ? 0 : 420);
  };

  const jump = useCallback(async (to: number, step?: number) => {
    if (busy.current || !many || to === index) return;
    busy.current = true;
    const d = step ?? (to > index ? 1 : -1);
    const m = media.current;
    if (m) await m.animate([{ opacity: 1, transform: 'translateX(0px)' }, { opacity: 0, transform: `translateX(${reduced() ? 0 : -48 * d}px)` }], { duration: 140, easing: 'ease-in', fill: 'forwards' }).finished.catch(() => {});
    dir.current = d;
    onIndex(to);
  }, [many, index, onIndex]);
  const go = useCallback((step: number) => jump((index + step + items.length) % items.length, step), [jump, index, items.length]);

  const close = useCallback(async () => {
    if (busy.current) return;
    busy.current = true;
    setEntered(false);
    setSheet(false);
    const m = media.current;
    if (m && zoom.current) { zoom.current = null; m.style.transition = 'none'; m.style.scale = ''; m.style.translate = ''; }
    const tile = tileOf(index);
    tile?.closest('figure, .em-tile, .event-shelf-item')?.scrollIntoView({ block: 'nearest' });
    const tr = tile?.getBoundingClientRect();
    if (m) {
      m.getAnimations().forEach(a => a.cancel());
      if (!reduced() && tile && onScreen(tr)) {
        hideTile(tile);
        await m.animate([AT_REST, fromTile(tr!, m.getBoundingClientRect())], { duration: 360, easing: EASE_DRAWER, fill: 'forwards' }).finished.catch(() => {});
      } else {
        await m.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 160, easing: 'ease-in', fill: 'forwards' }).finished.catch(() => {});
      }
    }
    hideTile(null);
    onIndex(null);
    returnFocus?.focus({ preventScroll: true });
  }, [index, onIndex, returnFocus]); // eslint-disable-line react-hooks/exhaustive-deps

  // Esc steps out of zoom first, then closes.
  useEffect(() => { register({ close, esc: () => { if (!zoom.current) return false; zoomOut(); return true; } }); }); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => () => { hideTile(null); clearTimeout(zoomTimer.current); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // Arrow keys from anywhere while open (focus may sit on a panel link); "z" zooms; "i" opens the sheet on phones.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.key === 'ArrowRight') { e.preventDefault(); go(1); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); go(-1); }
      else if (e.key === 'z' || e.key === 'Z') {
        const r = media.current?.getBoundingClientRect();
        if (zoom.current) zoomOut(); else if (r) zoomIn(r.left + r.width / 2, r.top + r.height / 2);
      }
      else if ((e.key === 'i' || e.key === 'I') && !isWide()) setSheet(v => !v);
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }); // eslint-disable-line react-hooks/exhaustive-deps

  // Touch: the photo follows the finger; a flick or a long drag pages, a pull down closes,
  // a double tap zooms (then one finger pans).
  const drag = useRef<{ x: number; y: number; t: number; tx: number; ty: number } | null>(null);
  const onDown = (e: RPointerEvent) => {
    ptr.current = e.pointerType;
    if (e.pointerType === 'mouse') return;
    const zb = zoom.current;
    drag.current = { x: e.clientX, y: e.clientY, t: performance.now(), tx: zb?.tx ?? 0, ty: zb?.ty ?? 0 };
  };
  const onMove = (e: RPointerEvent) => {
    const zb = zoom.current;
    if (e.pointerType === 'mouse') { if (zb) aim(zb, e.clientX, e.clientY, 'translate .45s cubic-bezier(.23,1,.32,1)'); return; }
    const g = drag.current, m = media.current;
    if (!g || !m || busy.current) return;
    const dx = e.clientX - g.x, dy = e.clientY - g.y;
    if (zb) { place(zb, g.tx + dx, g.ty + dy, 'none'); return; }
    m.style.translate = Math.abs(dx) > Math.abs(dy) ? `${dx * 0.6}px 0` : dy > 0 ? `0 ${dy * 0.5}px` : '';
  };
  const onUp = (e: RPointerEvent) => {
    const g = drag.current, m = media.current;
    drag.current = null;
    if (!g) return;
    const dx = e.clientX - g.x, dy = e.clientY - g.y, dt = performance.now() - g.t;
    if (Math.abs(dx) < 10 && Math.abs(dy) < 10 && dt < 300) {
      const lt = lastTap.current, now = performance.now();
      if (lt && now - lt.t < 320 && Math.hypot(e.clientX - lt.x, e.clientY - lt.y) < 40) {
        lastTap.current = null;
        if (zoom.current) zoomOut(); else if (e.target === media.current) zoomIn(e.clientX, e.clientY);
      } else lastTap.current = { t: now, x: e.clientX, y: e.clientY };
      return;
    }
    if (zoom.current) return;
    if (m) m.style.translate = '';
    const v = Math.abs(dx) / Math.max(1, dt);
    if (Math.abs(dx) > Math.abs(dy) && (Math.abs(dx) > 70 || v > 0.4)) go(dx < 0 ? 1 : -1);
    else if (dy > 90 && dy > Math.abs(dx)) close();
  };
  const onStageClick = (e: React.MouseEvent) => {
    const t = e.target as HTMLElement;
    if (performance.now() - zoomAt.current < 400) return; // the click that ends a double tap
    if (ptr.current === 'mouse') {
      if (zoom.current) { zoomOut(); return; }
      if (t === media.current && item.type === 'img') { zoomIn(e.clientX, e.clientY); return; }
    } else if (zoom.current) return;
    if (t === stage.current || t.classList.contains('phv-fig')) close();
  };

  const leave = () => { leaving = true; hideTile(null); onIndex(null); };
  const book = async () => { await close(); await backDone; openBooking({ source: 'photo_viewer' }); };
  const shareTop = () => sharePhoto(item.title, item.src).then(r => { if (r === 'copied') { setTip('Link copied'); setTimeout(() => setTip(''), 1800); } });
  const r = rightsFor(item.credit ?? undefined, item.date);

  return (
    <div className={`phv${entered ? ' is-in' : ''}${sheet ? ' has-sheet' : ''}${many ? '' : ' is-single'}${strip ? ' has-strip' : ''}${zoomed ? ' is-zoom' : ''}${item.type === 'video' ? ' is-video' : ''}`}>
      <div className="phv-bg" aria-hidden="true" />
      {item.type === 'img' && <img className="phv-glow" src={item.thumb || item.src} alt="" aria-hidden="true" />}
      <div
        className="phv-stage" ref={stage}
        onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={() => { drag.current = null; if (media.current && !zoom.current) media.current.style.translate = ''; }}
        onClick={onStageClick}
      >
        <figure className="phv-fig">
          {item.type === 'img'
            ? <img key={item.src} ref={media} className="phv-media" src={shown} alt={item.desc} draggable={false} onContextMenu={noSave} onDragStart={noSave} />
            : <div key={item.src} ref={media} className="phv-media wv">
                <video ref={film} src={item.src} poster={item.poster} autoPlay playsInline controlsList="nodownload" disablePictureInPicture draggable={false} onContextMenu={noSave}
                onPlay={() => { if (!played.current) { played.current = true; recordVideoPlay(item.place, item.title); } }}
                onTimeUpdate={e => { const v = e.currentTarget; if (!halfDone.current && v.duration && v.currentTime / v.duration >= 0.5) { halfDone.current = true; recordVideoHalf(item.place, item.title); } }} />
                <WaveBar video={film} src={item.src} box={media} title={item.title} />
              </div>}
          <figcaption className="phv-cap" ref={cap} aria-live="polite">
            <strong>{item.title}</strong>
            {item.desc && item.desc !== item.title && <span className="phv-desc">{item.desc}</span>}
            <span className="phv-rights">{item.credit === null ? 'All rights reserved.' : r.notice} · <a href={LICENSE_PATH}>Image use</a></span>
            <button type="button" className="phv-row" onClick={() => setSheet(true)} aria-expanded={sheet} aria-controls="phv-panel">
              {ctx.thumb && <img src={ctx.thumb} alt="" width="44" height="44" />}
              <span><b>{ctx.title}</b><span>{item.type === 'video' ? 'Video' : 'Photo'} info and the event</span></span>
            </button>
          </figcaption>
        </figure>
      </div>

      {strip && (
        <div className="phv-strip" ref={stripEl} role="group" aria-label="All photos in this set">
          {items.map((it, i) => (
            <button key={i} type="button" className={i === index ? 'is-on' : undefined} aria-current={i === index ? 'true' : undefined}
              aria-label={`${it.type === 'video' ? 'Video' : 'Photo'} ${i + 1}: ${it.title}`} onClick={() => jump(i)}>
              {it.thumb || it.poster ? <img src={it.thumb || it.poster} alt="" loading="lazy" draggable={false} /> : null}
              {it.type === 'video' && <i aria-hidden="true" />}
            </button>
          ))}
        </div>
      )}

      {many && (
        <div className="phv-count" aria-hidden="true">
          <span>{pad2(index + 1)} / {pad2(items.length)}</span>
          <i style={{ '--p': (index + 1) / items.length } as React.CSSProperties} />
        </div>
      )}
      <button type="button" className="phv-btn phv-close" onClick={close} aria-label="Close">{Icon.close}</button>
      <button type="button" className="phv-btn phv-share" onClick={shareTop} aria-label={`Share this ${item.type === 'video' ? 'video' : 'photo'}`}>{Icon.share}</button>
      {tip && <span className="phv-tip" role="status">{tip}</span>}
      {many && <button type="button" className="phv-btn phv-prev" onClick={() => go(-1)} aria-label="Previous">{Icon.prev}</button>}
      {many && <button type="button" className="phv-btn phv-next" onClick={() => go(1)} aria-label="Next">{Icon.next}</button>}

      <aside className="phv-panel" id="phv-panel" aria-label="About this photo">
        <button type="button" className="phv-sheet-close" onClick={() => setSheet(false)} aria-label="Hide photo info" />
        <Panel key={item.src} item={item} ctx={ctx} onLeave={leave} onBook={book} />
      </aside>
    </div>
  );
}

export function ViewerDialog({ items, index, onIndex, label, returnFocus, originOf }: {
  items: ViewerItem[];
  index: number | null;
  onIndex: (i: number | null) => void;
  label: string;
  returnFocus?: HTMLElement | null;
  originOf?: (i: number) => Element | null | undefined;
}) {
  const handlers = useRef<{ close: () => void; esc: () => boolean } | null>(null);
  const register = useCallback((h: { close: () => void; esc: () => boolean }) => { handlers.current = h; }, []);
  const pushed = useRef(false);
  const cur = index !== null ? items[index] : undefined;

  // One history entry per open; paging only rewrites its #photo= link.
  useEffect(() => {
    if (!cur) return;
    const url = `${pageUrl()}${HASH}${encodeURIComponent(slugOf(cur.src))}`;
    if (pushed.current) { history.replaceState(history.state, '', url); return; }
    // Arrived on a shared link: take the hash off this entry so Back closes the viewer and stays on the page.
    if (location.hash.startsWith(HASH)) history.replaceState(history.state, '', pageUrl());
    holdScroll();
    history.pushState({ ...(history.state ?? {}), phv: 1 }, '', url);
    pushed.current = true;
  }, [cur]);

  // Back button / back gesture closes the viewer.
  useEffect(() => {
    if (index === null) return;
    const onPop = () => {
      if (!pushed.current || history.state?.phv) return;
      pushed.current = false;
      releaseScroll();
      (handlers.current?.close ?? (() => onIndex(null)))();
    };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, [index === null]); // eslint-disable-line react-hooks/exhaustive-deps

  const setIndex = useCallback((i: number | null) => {
    if (i === null && pushed.current) {
      pushed.current = false;
      releaseScroll();
      if (leaving) {
        // Following a link out: drop the photo from this entry; the router pushes the next page.
        const { phv: _drop, ...rest } = (history.state ?? {}) as Record<string, unknown>; void _drop;
        history.replaceState(rest, '', pageUrl());
      } else {
        backDone = new Promise<void>(res => { const done = () => res(); window.addEventListener('popstate', done, { once: true }); setTimeout(done, 400); });
        history.back();
      }
    }
    leaving = false;
    onIndex(i);
  }, [onIndex]);

  return (
    <Dialog.Root open={index !== null} onOpenChange={o => { if (!o) (handlers.current?.close ?? (() => setIndex(null)))(); }}>
      <Dialog.Portal>
        <Dialog.Content
          className="phv-root" aria-describedby={undefined}
          onOpenAutoFocus={e => { e.preventDefault(); requestAnimationFrame(() => document.querySelector<HTMLElement>('.phv-close')?.focus({ preventScroll: true })); }}
          onCloseAutoFocus={e => e.preventDefault()}
          onEscapeKeyDown={e => { if (handlers.current?.esc()) e.preventDefault(); }}
        >
          <Dialog.Title className="lb-sr">{label}</Dialog.Title>
          {index !== null && items[index] && (
            <ViewerBody items={items} index={index} onIndex={setIndex} originOf={originOf} returnFocus={returnFocus} register={register} />
          )}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

/* Every photo in photos.ts and every clip in videos.ts that is not already
   part of a gallery, a link, a button or a hero opens the viewer, wherever it
   sits (pages, case studies, news posts). Media are grouped by their nearest
   section, so the arrows page through what the visitor was looking at.
   A clip with its own play controls opens the viewer the moment it is played
   (it plays there, with the record beside it); a silent looping clip opens it
   on click, like a photo. data-pv-open lets a hero photo opt in.
   Skipped while the prerenderer (headless Chrome) snapshots the page, so the
   static HTML stays plain <img> tags with their alt text. */
const SKIP = 'a, button, [data-lb], [data-pv-skip], .phv-root, [aria-hidden="true"], [class*="hero"]';
const MEDIA = 'img[data-pv="1"], video[data-pv="1"]';
const asButton = (el: HTMLElement) => { el.tabIndex = 0; el.setAttribute('role', 'button'); el.setAttribute('aria-haspopup', 'dialog'); };

export default function GlobalPhotoViewer() {
  const [items, setItems] = useState<ViewerItem[]>([]);
  const [index, setIndex] = useState<number | null>(null);
  const group = useRef<HTMLElement[]>([]);
  const opener = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (navigator.webdriver) return;
    const markVideo = (v: HTMLVideoElement) => {
      if (!videoFor(v.getAttribute('src') || v.currentSrc) || v.closest(SKIP)) { v.dataset.pv = '0'; return; }
      v.dataset.pv = '1';
      if (!v.controls) asButton(v);
    };
    const mark = () => {
      document.querySelectorAll<HTMLImageElement>('img:not([data-pv])').forEach(img => {
        const src = img.getAttribute('src') || '';
        if (!photoFor(src) || (img.closest(SKIP) && !img.hasAttribute('data-pv-open'))) { img.dataset.pv = '0'; return; }
        const r = img.getBoundingClientRect();
        if (r.width && r.width < 120) { img.dataset.pv = '0'; return; }
        img.dataset.pv = '1';
        asButton(img);
        img.draggable = false;
      });
      document.querySelectorAll<HTMLVideoElement>('video:not([data-pv])').forEach(markVideo);
    };
    let raf = 0;
    const mo = new MutationObserver(() => { cancelAnimationFrame(raf); raf = requestAnimationFrame(mark); });
    mark();
    mo.observe(document.body, { childList: true, subtree: true });

    const open = (el: HTMLElement) => {
      const scope = el.closest('section, article, main') ?? document.body;
      group.current = Array.from(scope.querySelectorAll<HTMLElement>(MEDIA));
      opener.current = el;
      setItems(group.current.map(itemFromElement));
      setIndex(Math.max(0, group.current.indexOf(el)));
    };
    // Photos and silent loops open on click; clips with controls keep them (see onPlay).
    const clickable = (t: EventTarget | null) => (t as HTMLElement)?.closest?.('img[data-pv="1"], video[data-pv="1"]:not([controls])') as HTMLElement | null;
    const onClick = (e: MouseEvent) => {
      const el = clickable(e.target);
      if (el) { e.preventDefault(); open(el); }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Enter' && e.key !== ' ') return;
      const el = e.target as HTMLElement;
      if (el instanceof HTMLElement && el.dataset.pv === '1' && clickable(el) === el) { e.preventDefault(); open(el); }
    };
    // Pressing play on a page clip plays it in the viewer instead (media events
    // do not bubble, so this listens in the capture phase).
    const onPlay = (e: Event) => {
      const v = e.target;
      if (v instanceof HTMLVideoElement && !v.dataset.pv) markVideo(v);
      if (!(v instanceof HTMLVideoElement) || v.dataset.pv !== '1' || !v.controls || document.querySelector('.phv-root')) return;
      v.pause();
      open(v);
    };
    const onContext = (e: MouseEvent) => { if ((e.target as HTMLElement).closest?.(MEDIA)) e.preventDefault(); };
    document.addEventListener('click', onClick);
    document.addEventListener('keydown', onKey);
    document.addEventListener('play', onPlay, true);
    document.addEventListener('contextmenu', onContext);

    // A shared #photo= link opens that photo (unless a gallery viewer already took it).
    const slug = hashSlug();
    const deep = slug ? window.setTimeout(() => {
      if (document.querySelector('.phv-root')) return;
      const el = Array.from(document.querySelectorAll<HTMLElement>(MEDIA)).find(i => slugOf(i.getAttribute('src') || '') === slug);
      if (!el) return;
      el.scrollIntoView({ block: 'center' });
      requestAnimationFrame(() => open(el));
    }, 200) : 0;

    return () => {
      clearTimeout(deep);
      mo.disconnect(); cancelAnimationFrame(raf);
      document.removeEventListener('click', onClick);
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('play', onPlay, true);
      document.removeEventListener('contextmenu', onContext);
    };
  }, []);

  return <ViewerDialog items={items} index={index} onIndex={setIndex} label="Photo viewer" returnFocus={opener.current} originOf={i => group.current[i]} />;
}
