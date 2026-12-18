import { useCallback, useEffect, useRef, useState, type SyntheticEvent, type TouchEvent } from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import { ACQUIRE_URL, LICENSE_PATH, SITE, rightsFor } from '../lib/mediaRights';
import { humanDate, photoFor } from '../data/photos';
import { recordMediaOpen, recordVideoHalf, recordVideoPlay } from '../lib/proofTracking';

/* Full-screen photo and video viewer with a museum-label info panel on the
   right (a bottom sheet on phones): title, description, then Event, Place,
   Date, Credit, Copyright and License rows, "Request a license" and "Copy
   credit line". Facts come from src/data/photos.ts, else from the data-*
   attributes on the gallery tile. A row whose fact is unknown is left out.

   Two ways in:
   - <Lightbox> (event galleries with video) renders <ViewerDialog> itself.
   - <GlobalPhotoViewer> (mounted once in main.tsx) makes every other photo
     listed in photos.ts open the same viewer: click, Enter or Space.

   Saving is discouraged (no context menu, no drag); the files stay public so
   search engines can index them. */

export type ViewerItem = {
  type: 'img' | 'video';
  src: string;
  poster?: string;
  title: string;
  desc: string;
  event?: string;
  place?: string;
  date?: string;
  /** Photographer; undefined = DJ DX; null = not yet confirmed. */
  credit?: string | null;
};

const noSave = (e: { preventDefault: () => void }) => e.preventDefault();

const Icon = {
  prev: <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7" /></svg>,
  next: <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M9 5l7 7-7 7" /></svg>,
  close: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>,
  info: <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true"><circle cx="12" cy="12" r="9" /><path d="M12 11v6M12 7.5v.01" /></svg>,
};

/** Builds a viewer item from a media element, preferring the photo record. */
export function itemFromElement(el: Element): ViewerItem {
  const d = (el as HTMLElement).dataset;
  if (el instanceof HTMLVideoElement) {
    return {
      type: 'video', src: d.full || el.getAttribute('src') || el.currentSrc, poster: el.poster,
      title: d.title || d.caption || el.getAttribute('aria-label') || '',
      desc: d.caption || el.getAttribute('aria-label') || '',
      event: d.event, place: d.place, date: d.date, credit: d.credit,
    };
  }
  const img = el as HTMLImageElement;
  const src = d.full || img.currentSrc || img.src;
  const rec = photoFor(img.getAttribute('src') || src);
  return {
    type: 'img',
    src: rec?.full || src,
    title: rec?.title || d.title || d.caption || img.alt,
    desc: d.caption || rec?.alt || img.alt,
    event: rec?.event ?? d.event,
    place: rec?.place ?? d.place,
    date: rec?.date ?? d.date,
    credit: rec && rec.credit !== undefined ? rec.credit : d.credit,
  };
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
  return (
    <dl className="phv-facts">
      {rows.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}
    </dl>
  );
}

export function ViewerDialog({ items, index, onIndex, label, returnFocus }: {
  items: ViewerItem[];
  index: number | null;
  onIndex: (i: number | null) => void;
  label: string;
  returnFocus?: HTMLElement | null;
}) {
  const [info, setInfo] = useState(true);
  const [loaded, setLoaded] = useState(false);
  const [copied, setCopied] = useState(false);
  const touch = useRef<{ x: number; y: number } | null>(null);
  const halfDone = useRef(false);
  const played = useRef(false);
  const item = index === null ? null : items[index];
  const many = items.length > 1;

  // Panel open by default on wide screens, closed on phones (the photo first).
  useEffect(() => { if (index !== null) setInfo(!window.matchMedia('(max-width: 900px)').matches); }, [index === null]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!item) return;
    setLoaded(false);
    setCopied(false);
    halfDone.current = false;
    played.current = false;
    recordMediaOpen(item.type === 'img' ? 'photo' : 'video', item.place, item.title);
    // Warm the next photo so paging feels instant.
    if (many && index !== null) {
      const n = items[(index + 1) % items.length];
      if (n.type === 'img') { const im = new Image(); im.decoding = 'async'; im.src = n.src; }
    }
  }, [item]); // eslint-disable-line react-hooks/exhaustive-deps

  const step = useCallback((d: number) => {
    if (index === null || !many) return;
    onIndex((index + d + items.length) % items.length);
  }, [index, many, items.length, onIndex]);

  const onTouchStart = (e: TouchEvent) => { if (e.touches.length === 1) touch.current = { x: e.touches[0].clientX, y: e.touches[0].clientY }; };
  const onTouchEnd = (e: TouchEvent) => {
    const t = touch.current; touch.current = null;
    if (!t) return;
    const dx = e.changedTouches[0].clientX - t.x, dy = e.changedTouches[0].clientY - t.y;
    if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.4) step(dx < 0 ? 1 : -1);
  };
  const onTime = (e: SyntheticEvent<HTMLVideoElement>) => {
    const v = e.currentTarget;
    if (!halfDone.current && v.duration && v.currentTime / v.duration >= 0.5) { halfDone.current = true; recordVideoHalf(item?.place, item?.title); }
  };

  const copyCredit = () => {
    if (!item) return;
    const page = typeof location !== 'undefined' ? `${SITE}${location.pathname}` : SITE;
    const kind = item.type === 'video' ? 'Video' : 'Photo';
    const line = item.credit === null
      ? `"${item.title}". Courtesy of DJ DX. ${page}`
      : `"${item.title}". ${kind}: ${rightsFor(item.credit ?? undefined).holder}. ${rightsFor(item.credit ?? undefined, item.date).notice} ${page}`;
    navigator.clipboard?.writeText(line).then(() => { setCopied(true); setTimeout(() => setCopied(false), 2200); }, () => {});
  };

  return (
    <Dialog.Root open={index !== null} onOpenChange={o => { if (!o) onIndex(null); }}>
      <Dialog.Portal>
        <Dialog.Overlay className="phv-overlay" />
        <Dialog.Content
          className={`phv-dialog${info ? '' : ' phv-info-closed'}`}
          aria-describedby={undefined}
          onKeyDown={e => {
            if (e.key === 'ArrowRight') { e.preventDefault(); step(1); }
            else if (e.key === 'ArrowLeft') { e.preventDefault(); step(-1); }
            else if ((e.key === 'i' || e.key === 'I') && !(e.target instanceof HTMLInputElement)) setInfo(v => !v);
          }}
          onCloseAutoFocus={e => { if (returnFocus?.isConnected) { e.preventDefault(); returnFocus.focus({ preventScroll: true }); } }}
        >
          <Dialog.Title className="lb-sr">{label}</Dialog.Title>
          <div className="phv-bar">
            <span className="phv-count" aria-live="polite">{many && index !== null ? `${index + 1} of ${items.length}` : ''}</span>
            <button type="button" className="phv-btn phv-btn--info" aria-pressed={info} aria-controls="phv-info" onClick={() => setInfo(v => !v)}>
              {Icon.info}<span>{item?.type === 'video' ? 'Video info' : 'Photo info'}</span>
            </button>
            <Dialog.Close className="phv-btn phv-btn--round" aria-label="Close">{Icon.close}</Dialog.Close>
          </div>

          {item && (
            <>
              <div className="phv-stage" onTouchStart={onTouchStart} onTouchEnd={onTouchEnd} onClick={e => { if (e.target === e.currentTarget) onIndex(null); }}>
                {item.type === 'img' && <img className="phv-ambient" src={item.src} alt="" aria-hidden="true" draggable={false} />}
                {item.type === 'img'
                  ? <img key={item.src} className={`phv-media${loaded ? ' is-loaded' : ''}`} src={item.src} alt={item.desc} decoding="async" draggable={false} onLoad={() => setLoaded(true)} onContextMenu={noSave} onDragStart={noSave} />
                  : <video key={item.src} className="phv-media is-loaded" src={item.src} poster={item.poster} controls autoPlay playsInline controlsList="nodownload" disablePictureInPicture draggable={false} onContextMenu={noSave} onPlay={() => { if (!played.current) { played.current = true; recordVideoPlay(item.place, item.title); } }} onTimeUpdate={onTime} />}
                {many && (
                  <>
                    <button type="button" className="phv-btn phv-btn--round phv-nav phv-nav--prev" onClick={() => step(-1)} aria-label="Previous">{Icon.prev}</button>
                    <button type="button" className="phv-btn phv-btn--round phv-nav phv-nav--next" onClick={() => step(1)} aria-label="Next">{Icon.next}</button>
                  </>
                )}
              </div>

              <aside className="phv-info" id="phv-info" aria-label={item.type === 'video' ? 'Video information' : 'Photo information'}>
                <h2 className="phv-title">{item.title}</h2>
                {item.desc && item.desc !== item.title && <p className="phv-desc">{item.desc}</p>}
                <Facts item={item} />
                <div className="phv-actions">
                  <a className="phv-license" href={ACQUIRE_URL.replace(SITE, '')}>Request a license</a>
                  <button type="button" className={`phv-btn phv-btn--ghost${copied ? ' is-copied' : ''}`} onClick={copyCredit}>{copied ? 'Credit line copied' : 'Copy credit line'}</button>
                </div>
                <p className="phv-note">Press and editorial use needs written permission and this credit line.</p>
              </aside>
            </>
          )}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

/* Every photo in photos.ts that is not already part of a gallery, a link or a
   button opens the viewer. Photos are grouped by their nearest section, so
   the arrows page through the photos the visitor was looking at. Skipped
   while the prerenderer (headless Chrome) snapshots the page, so the static
   HTML stays plain <img> tags with their alt text. */
// Hero photos sit under headline overlays, so they stay plain images.
const SKIP = 'a, button, [data-lb], [data-pv-skip], .phv-dialog, [aria-hidden="true"], [class*="hero"]';

export default function GlobalPhotoViewer() {
  const [items, setItems] = useState<ViewerItem[]>([]);
  const [index, setIndex] = useState<number | null>(null);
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
      const group = Array.from(scope.querySelectorAll<HTMLImageElement>('img[data-pv="1"]'));
      opener.current = img;
      setItems(group.map(itemFromElement));
      setIndex(Math.max(0, group.indexOf(img)));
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

  return <ViewerDialog items={items} index={index} onIndex={setIndex} label="Photo viewer" returnFocus={opener.current} />;
}
