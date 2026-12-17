import { useCallback, useEffect, useRef, useState, type MouseEvent, type ReactNode, type SyntheticEvent, type TouchEvent } from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import { LICENSE_PATH, rightsFor } from '../lib/mediaRights';
import { recordMediaOpen, recordVideoHalf, recordVideoPlay } from '../lib/proofTracking';

/* Click-to-expand viewer for an event's photos and videos (ported from the
   Soul Shades site's LightboxGroup). Wrap a gallery in <Lightbox>; every tile
   holding an <img>/<video> with data-lb and a <button className="lb-hit">
   becomes clickable. The viewer steps through that group only, reads captions
   from data-caption (else alt / aria-label), and supports arrow keys and swipe.
   Under each item sits a Wikipedia-style credit block: author, place, date,
   copyright notice and a link to the licensing terms. Saving is discouraged
   (no context menu, no drag, no download button); the files stay public so
   search engines can index them. */

type Item = { type: 'img' | 'video'; src: string; poster?: string; caption: string; credit?: string; place?: string; date?: string };

const humanDate = (d?: string) => {
  if (!d) return undefined;
  const m = d.match(/^(\d{4})-(\d{2})(?:-(\d{2}))?$/);
  if (!m) return d;
  const dt = new Date(Date.UTC(+m[1], +m[2] - 1, m[3] ? +m[3] : 1));
  return dt.toLocaleDateString('en-US', { timeZone: 'UTC', year: 'numeric', month: 'long', ...(m[3] ? { day: 'numeric' } : {}) });
};
const noSave = (e: { preventDefault: () => void }) => e.preventDefault();

const Chevron = ({ dir }: { dir: 'left' | 'right' }) => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {dir === 'left' ? <polyline points="15 18 9 12 15 6" /> : <polyline points="9 18 15 12 9 6" />}
  </svg>
);

export default function Lightbox({ children, label }: { children: ReactNode; label: string }) {
  const root = useRef<HTMLDivElement>(null);
  const opener = useRef<HTMLElement | null>(null);
  const touchX = useRef<number | null>(null);
  const [items, setItems] = useState<Item[]>([]);
  const [index, setIndex] = useState<number | null>(null);

  const collect = useCallback(() => {
    const els = Array.from(root.current?.querySelectorAll('[data-lb]') ?? []);
    const list: Item[] = els.map(el => {
      const d = (el as HTMLElement).dataset;
      const meta = { credit: d.credit, place: d.place, date: d.date };
      if (el instanceof HTMLVideoElement) {
        return { type: 'video', src: d.full || el.getAttribute('src') || el.currentSrc, poster: el.poster, caption: d.caption || el.getAttribute('aria-label') || '', ...meta };
      }
      const img = el as HTMLImageElement;
      return { type: 'img', src: img.dataset.full || img.currentSrc || img.src, caption: d.caption || img.alt, ...meta };
    });
    return { list, els };
  }, []);

  const onClick = (e: MouseEvent<HTMLDivElement>) => {
    const hit = (e.target as HTMLElement).closest('.lb-hit');
    if (!hit) return;
    const media = hit.parentElement?.querySelector('[data-lb]');
    if (!media) return;
    const { list, els } = collect();
    const i = els.indexOf(media);
    if (i < 0) return;
    opener.current = hit as HTMLElement;
    setItems(list);
    setIndex(i);
  };

  const step = (d: number) => setIndex(i => (i === null ? i : (i + d + items.length) % items.length));
  const item = index === null ? null : items[index];
  // Proof tracking (src/lib/proofTracking.ts): each item shown full screen,
  // each video play, and each video watched past halfway (once per item shown;
  // resuming after a pause is not a new play).
  const halfDone = useRef(false);
  const played = useRef(false);
  useEffect(() => {
    if (!item) return;
    halfDone.current = false;
    played.current = false;
    recordMediaOpen(item.type === 'img' ? 'photo' : 'video', item.place, item.caption);
  }, [item]);
  const onTime = (e: SyntheticEvent<HTMLVideoElement>) => {
    const v = e.currentTarget;
    if (!halfDone.current && v.duration && v.currentTime / v.duration >= 0.5) {
      halfDone.current = true;
      recordVideoHalf(item?.place, item?.caption);
    }
  };
  const onTouchStart = (e: TouchEvent) => { touchX.current = e.touches[0].clientX; };
  const onTouchEnd = (e: TouchEvent) => {
    if (touchX.current === null) return;
    const dx = e.changedTouches[0].clientX - touchX.current;
    touchX.current = null;
    if (Math.abs(dx) > 50 && items.length > 1) step(dx < 0 ? 1 : -1);
  };

  return (
    <div ref={root} onClick={onClick}>
      {children}
      <Dialog.Root open={index !== null} onOpenChange={o => { if (!o) setIndex(null); }}>
        <Dialog.Portal>
          <Dialog.Overlay className="lb-overlay" />
          <Dialog.Content
            className="lb-panel"
            aria-describedby={undefined}
            onTouchStart={onTouchStart}
            onTouchEnd={onTouchEnd}
            onKeyDown={e => {
              if (e.key === 'ArrowRight') { e.preventDefault(); step(1); }
              if (e.key === 'ArrowLeft') { e.preventDefault(); step(-1); }
            }}
            onCloseAutoFocus={e => { if (opener.current?.isConnected) { e.preventDefault(); opener.current.focus(); } }}
          >
            <Dialog.Title className="lb-sr">{label}</Dialog.Title>
            {item && (
              <>
                <figure className="lb-figure">
                  {item.type === 'img'
                    ? <img key={item.src} className="lb-media" src={item.src} alt={item.caption} draggable={false} onContextMenu={noSave} onDragStart={noSave} />
                    : <video key={item.src} className="lb-media" src={item.src} poster={item.poster} controls autoPlay playsInline controlsList="nodownload" disablePictureInPicture draggable={false} onContextMenu={noSave} onPlay={() => { if (!played.current) { played.current = true; recordVideoPlay(item.place, item.caption); } }} onTimeUpdate={onTime} />}
                  <figcaption className="lb-caption">
                    <div className="lb-text">
                      <p className="lb-title">{item.caption}</p>
                      <dl className="lb-meta">
                        <div><dt>{item.type === 'video' ? 'Video' : 'Photo'}</dt><dd>{rightsFor(item.credit).holder}</dd></div>
                        {item.place && <div><dt>Place</dt><dd>{item.place}</dd></div>}
                        {item.date && <div><dt>Date</dt><dd>{humanDate(item.date)}</dd></div>}
                        <div><dt>Rights</dt><dd>{rightsFor(item.credit, item.date).notice} <a href={LICENSE_PATH} className="lb-license">Licensing and use</a></dd></div>
                      </dl>
                    </div>
                    <span className="lb-count">{(index ?? 0) + 1} / {items.length}</span>
                  </figcaption>
                </figure>
                {items.length > 1 && (
                  <>
                    <button type="button" className="lb-nav lb-nav--prev" onClick={() => step(-1)} aria-label="Previous"><Chevron dir="left" /></button>
                    <button type="button" className="lb-nav lb-nav--next" onClick={() => step(1)} aria-label="Next"><Chevron dir="right" /></button>
                  </>
                )}
              </>
            )}
            <Dialog.Close className="lb-close" aria-label="Close">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
                <line x1="5" y1="5" x2="19" y2="19" /><line x1="19" y1="5" x2="5" y2="19" />
              </svg>
            </Dialog.Close>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </div>
  );
}
