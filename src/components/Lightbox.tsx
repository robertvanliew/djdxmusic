import { useCallback, useEffect, useRef, useState, type MouseEvent, type ReactNode } from 'react';
import { ViewerDialog, hashSlug, itemFromElement, slugOf, type ViewerItem } from './PhotoViewer';

/* Click-to-expand viewer for an event's photos and videos. Wrap a gallery in
   <Lightbox>; every tile holding an <img>/<video> with data-lb and a
   <button className="lb-hit"> becomes clickable. A tile can also be a link
   (className="lb-link") around the image: a plain click opens the viewer, while
   search engines, new-tab clicks and no-JS visitors follow it. The viewer steps through
   that group only and shows the museum-label info panel (PhotoViewer.tsx):
   facts come from src/data/photos.ts, else from the tile's data-title,
   data-caption, data-event, data-place, data-date and data-credit. */

export default function Lightbox({ children, label }: { children: ReactNode; label: string }) {
  const root = useRef<HTMLDivElement>(null);
  const opener = useRef<HTMLElement | null>(null);
  const tiles = useRef<Element[]>([]);
  const [items, setItems] = useState<ViewerItem[]>([]);
  const [index, setIndex] = useState<number | null>(null);

  const collect = useCallback(() => {
    const els = Array.from(root.current?.querySelectorAll('[data-lb]') ?? []);
    return { list: els.map(itemFromElement), els };
  }, []);

  // A shared #photo= link opens that photo. Waits for the page's own scroll-to-top on load.
  useEffect(() => {
    const slug = hashSlug();
    if (!slug) return;
    const t = window.setTimeout(() => {
      const { list, els } = collect();
      const i = list.findIndex((it, k) => slugOf(it.src) === slug || slugOf(els[k].getAttribute('src') || '') === slug);
      if (i < 0 || document.querySelector('.phv-root')) return;
      els[i].scrollIntoView({ block: 'center' });
      requestAnimationFrame(() => { tiles.current = els; setItems(list); setIndex(i); });
    }, 350);
    return () => clearTimeout(t);
  }, [collect]);

  const onClick = (e: MouseEvent<HTMLDivElement>) => {
    const hit = (e.target as HTMLElement).closest('.lb-hit, .lb-link');
    if (!hit) return;
    const isLink = hit.classList.contains('lb-link');
    if (isLink && (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey)) return;
    const media = (isLink ? hit : hit.parentElement)?.querySelector('[data-lb]');
    if (!media) return;
    const { list, els } = collect();
    const i = els.indexOf(media);
    if (i < 0) return;
    if (isLink) e.preventDefault(); // runs before the router's own click handler (capture phase)
    opener.current = hit as HTMLElement;
    tiles.current = els;
    setItems(list);
    setIndex(i);
  };

  return (
    <div ref={root} onClickCapture={onClick}>
      {children}
      <ViewerDialog items={items} index={index} onIndex={setIndex} label={label} returnFocus={opener.current} originOf={i => tiles.current[i]} />
    </div>
  );
}
