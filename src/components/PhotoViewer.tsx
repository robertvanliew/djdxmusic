import { useCallback, useEffect, useLayoutEffect, useRef, useState, type PointerEvent as RPointerEvent } from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import { Link } from 'react-router-dom';
import { ACQUIRE_URL, LICENSE_PATH, SITE, rightsFor } from '../lib/mediaRights';
import { humanDate, photoFor } from '../data/photos';
import { contextFor, type PhotoContext } from '../data/photoContext';
import { openBooking } from './BookingHost';
import { recordMediaOpen, recordVideoHalf, recordVideoPlay } from '../lib/proofTracking';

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

/** Builds a viewer item from a gallery tile's media element, preferring the photo record. */
export function itemFromElement(el: Element): ViewerItem {
  const d = (el as HTMLElement).dataset;
  if (el instanceof HTMLVideoElement) {
    return {
      type: 'video', src: d.full || el.getAttribute('src') || el.currentSrc, poster: el.poster, thumb: el.poster,
      w: Number(d.w) || 720, h: Number(d.h) || 1280,
      title: d.title || d.caption || el.getAttribute('aria-label') || '',
      desc: d.caption || el.getAttribute('aria-label') || '',
      event: d.event, place: d.place, date: d.date, credit: d.credit, ctx: d.ctx,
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
};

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
          <a href={ACQUIRE_URL.replace(SITE, '')}>Request a license</a>
          <span aria-hidden="true"> · </span>
          <button type="button" onClick={copyCredit} className={copied ? 'is-copied' : undefined}>{copied ? 'Credit line copied' : 'Copy credit line'}</button>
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
  registerClose: (fn: () => void) => void;
};

function ViewerBody({ items, index, onIndex, originOf, returnFocus, registerClose }: BodyProps) {
  const item = items[index];
  const ctx = contextFor(item.ctx);
  const many = items.length > 1;
  const stage = useRef<HTMLDivElement>(null);
  const cap = useRef<HTMLElement>(null);
  const media = useRef<HTMLImageElement & HTMLVideoElement>(null);
  const busy = useRef(false);
  const dir = useRef(0); // 0 = opening, ±1 = paging
  const hidden = useRef<HTMLElement | null>(null);
  const [entered, setEntered] = useState(false);
  const [sheet, setSheet] = useState(false);
  const [shown, setShown] = useState(item.thumb || item.src);
  const halfDone = useRef(false);
  const played = useRef(false);

  const tileOf = (i: number) => (originOf?.(i) as HTMLElement | null | undefined) ?? null;
  const hideTile = (el: HTMLElement | null) => { if (hidden.current) hidden.current.style.visibility = ''; hidden.current = el; if (el) el.style.visibility = 'hidden'; };

  /** Sizes the photo to fit above its caption: as large as fits, at most 1.6x its own pixels. */
  const layout = useCallback(() => {
    const s = stage.current, c = cap.current, m = media.current;
    if (!s || !c || !m) return;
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
    if (many) { const n = items[(index + 1) % items.length]; if (n.type === 'img') new Image().src = n.src; }
    return () => { live = false; };
  }, [item]); // eslint-disable-line react-hooks/exhaustive-deps

  // Place the photo, then bring it in: out of its tile on open, sideways when paging.
  useLayoutEffect(() => {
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

  useEffect(() => {
    const onResize = () => layout();
    window.addEventListener('resize', onResize);
    const ro = new ResizeObserver(onResize);
    if (cap.current) ro.observe(cap.current);
    return () => { window.removeEventListener('resize', onResize); ro.disconnect(); };
  }, [layout]);

  const go = useCallback(async (step: number) => {
    if (busy.current || !many) return;
    busy.current = true;
    const m = media.current;
    if (m) await m.animate([{ opacity: 1, transform: 'translateX(0px)' }, { opacity: 0, transform: `translateX(${reduced() ? 0 : -48 * step}px)` }], { duration: 140, easing: 'ease-in', fill: 'forwards' }).finished.catch(() => {});
    dir.current = step;
    onIndex((index + step + items.length) % items.length);
  }, [many, index, items.length, onIndex]);

  const close = useCallback(async () => {
    if (busy.current) return;
    busy.current = true;
    setEntered(false);
    setSheet(false);
    const m = media.current;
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

  useEffect(() => { registerClose(close); }, [close, registerClose]);
  useEffect(() => () => hideTile(null), []); // eslint-disable-line react-hooks/exhaustive-deps

  // Arrow keys from anywhere while open (focus may sit on a panel link); "i" opens the sheet on phones.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') { e.preventDefault(); go(1); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); go(-1); }
      else if ((e.key === 'i' || e.key === 'I') && !isWide()) setSheet(v => !v);
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [go]);

  // Touch: the photo follows the finger; a flick or a long drag pages, a pull down closes.
  const drag = useRef<{ x: number; y: number; t: number } | null>(null);
  const onDown = (e: RPointerEvent) => { if (e.pointerType !== 'mouse') drag.current = { x: e.clientX, y: e.clientY, t: performance.now() }; };
  const onMove = (e: RPointerEvent) => {
    const g = drag.current, m = media.current;
    if (!g || !m || busy.current) return;
    const dx = e.clientX - g.x, dy = e.clientY - g.y;
    m.style.translate = Math.abs(dx) > Math.abs(dy) ? `${dx * 0.6}px 0` : dy > 0 ? `0 ${dy * 0.5}px` : '';
  };
  const onUp = (e: RPointerEvent) => {
    const g = drag.current, m = media.current;
    drag.current = null;
    if (!g) return;
    if (m) m.style.translate = '';
    const dx = e.clientX - g.x, dy = e.clientY - g.y;
    const v = Math.abs(dx) / Math.max(1, performance.now() - g.t);
    if (Math.abs(dx) > Math.abs(dy) && (Math.abs(dx) > 70 || v > 0.4)) go(dx < 0 ? 1 : -1);
    else if (dy > 90 && dy > Math.abs(dx)) close();
  };

  const leave = () => { hideTile(null); onIndex(null); };
  const book = async () => { await close(); openBooking({ source: 'photo_viewer' }); };
  const r = rightsFor(item.credit ?? undefined, item.date);

  return (
    <div className={`phv${entered ? ' is-in' : ''}${sheet ? ' has-sheet' : ''}${many ? '' : ' is-single'}`}>
      <div className="phv-bg" aria-hidden="true" />
      {item.type === 'img' && <img className="phv-glow" src={item.thumb || item.src} alt="" aria-hidden="true" />}
      <div
        className="phv-stage" ref={stage}
        onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={() => { drag.current = null; if (media.current) media.current.style.translate = ''; }}
        onClick={e => { const t = e.target as HTMLElement; if (t === stage.current || t.classList.contains('phv-fig')) close(); }}
      >
        <figure className="phv-fig">
          {item.type === 'img'
            ? <img key={item.src} ref={media} className="phv-media" src={shown} alt={item.desc} draggable={false} onContextMenu={noSave} onDragStart={noSave} />
            : <video key={item.src} ref={media} className="phv-media" src={item.src} poster={item.poster} controls autoPlay playsInline controlsList="nodownload" disablePictureInPicture draggable={false} onContextMenu={noSave}
                onPlay={() => { if (!played.current) { played.current = true; recordVideoPlay(item.place, item.title); } }}
                onTimeUpdate={e => { const v = e.currentTarget; if (!halfDone.current && v.duration && v.currentTime / v.duration >= 0.5) { halfDone.current = true; recordVideoHalf(item.place, item.title); } }} />}
          <figcaption className="phv-cap" ref={cap} aria-live="polite">
            <strong>{item.title}</strong>
            {item.desc && item.desc !== item.title && <span className="phv-desc">{item.desc}</span>}
            <span className="phv-rights">{item.credit === null ? 'All rights reserved.' : r.notice} · <a href={LICENSE_PATH}>Image use</a></span>
            <button type="button" className="phv-row" onClick={() => setSheet(true)} aria-expanded={sheet} aria-controls="phv-panel">
              {ctx.thumb && <img src={ctx.thumb} alt="" width="44" height="44" />}
              <span><b>{ctx.title}</b><span>Photo info and the event</span></span>
            </button>
          </figcaption>
        </figure>
      </div>

      {many && (
        <div className="phv-count" aria-hidden="true">
          <span>{pad2(index + 1)} / {pad2(items.length)}</span>
          <i style={{ '--p': (index + 1) / items.length } as React.CSSProperties} />
        </div>
      )}
      <button type="button" className="phv-btn phv-close" onClick={close} aria-label="Close">{Icon.close}</button>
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
  const closeFn = useRef<(() => void) | null>(null);
  const register = useCallback((fn: () => void) => { closeFn.current = fn; }, []);
  return (
    <Dialog.Root open={index !== null} onOpenChange={o => { if (!o) (closeFn.current ?? (() => onIndex(null)))(); }}>
      <Dialog.Portal>
        <Dialog.Content
          className="phv-root" aria-describedby={undefined}
          onOpenAutoFocus={e => { e.preventDefault(); requestAnimationFrame(() => document.querySelector<HTMLElement>('.phv-close')?.focus({ preventScroll: true })); }}
          onCloseAutoFocus={e => e.preventDefault()}
        >
          <Dialog.Title className="lb-sr">{label}</Dialog.Title>
          {index !== null && items[index] && (
            <ViewerBody items={items} index={index} onIndex={onIndex} originOf={originOf} returnFocus={returnFocus} registerClose={register} />
          )}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

/* Every photo in photos.ts that is not already part of a gallery, a link, a
   button or a hero opens the viewer. Photos are grouped by their nearest
   section, so the arrows page through what the visitor was looking at.
   Skipped while the prerenderer (headless Chrome) snapshots the page, so the
   static HTML stays plain <img> tags with their alt text. */
const SKIP = 'a, button, [data-lb], [data-pv-skip], .phv-root, [aria-hidden="true"], [class*="hero"]';

export default function GlobalPhotoViewer() {
  const [items, setItems] = useState<ViewerItem[]>([]);
  const [index, setIndex] = useState<number | null>(null);
  const group = useRef<HTMLImageElement[]>([]);
  const opener = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (navigator.webdriver) return;
    const mark = () => {
      document.querySelectorAll<HTMLImageElement>('img:not([data-pv])').forEach(img => {
        const src = img.getAttribute('src') || '';
        if (!photoFor(src) || img.closest(SKIP)) { img.dataset.pv = '0'; return; }
        const r = img.getBoundingClientRect();
        if (r.width && r.width < 120) { img.dataset.pv = '0'; return; }
        img.dataset.pv = '1';
        img.tabIndex = 0;
        img.setAttribute('role', 'button');
        img.setAttribute('aria-haspopup', 'dialog');
        img.draggable = false;
      });
    };
    let raf = 0;
    const mo = new MutationObserver(() => { cancelAnimationFrame(raf); raf = requestAnimationFrame(mark); });
    mark();
    mo.observe(document.body, { childList: true, subtree: true });

    const open = (img: HTMLImageElement) => {
      const scope = img.closest('section, article, main') ?? document.body;
      group.current = Array.from(scope.querySelectorAll<HTMLImageElement>('img[data-pv="1"]'));
      opener.current = img;
      setItems(group.current.map(itemFromElement));
      setIndex(Math.max(0, group.current.indexOf(img)));
    };
    const onClick = (e: MouseEvent) => {
      const img = (e.target as HTMLElement).closest?.('img[data-pv="1"]') as HTMLImageElement | null;
      if (img) { e.preventDefault(); open(img); }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Enter' && e.key !== ' ') return;
      const img = e.target as HTMLElement;
      if (img instanceof HTMLImageElement && img.dataset.pv === '1') { e.preventDefault(); open(img); }
    };
    const onContext = (e: MouseEvent) => { if ((e.target as HTMLElement).closest?.('img[data-pv="1"]')) e.preventDefault(); };
    document.addEventListener('click', onClick);
    document.addEventListener('keydown', onKey);
    document.addEventListener('contextmenu', onContext);
    return () => {
      mo.disconnect(); cancelAnimationFrame(raf);
      document.removeEventListener('click', onClick);
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('contextmenu', onContext);
    };
  }, []);

  return <ViewerDialog items={items} index={index} onIndex={setIndex} label="Photo viewer" returnFocus={opener.current} originOf={i => group.current[i]} />;
}
