import { useCallback, useRef, useState, type MouseEvent, type ReactNode } from 'react';
import { ViewerDialog, itemFromElement, type ViewerItem } from './PhotoViewer';

/* Click-to-expand viewer for an event's photos and videos. Wrap a gallery in
   <Lightbox>; every tile holding an <img>/<video> with data-lb and a
   <button className="lb-hit"> becomes clickable. The viewer steps through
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

  const onClick = (e: MouseEvent<HTMLDivElement>) => {
    const hit = (e.target as HTMLElement).closest('.lb-hit');
    if (!hit) return;
    const media = hit.parentElement?.querySelector('[data-lb]');
    if (!media) return;
    const { list, els } = collect();
    const i = els.indexOf(media);
    if (i < 0) return;
    opener.current = hit as HTMLElement;
    tiles.current = els;
    setItems(list);
    setIndex(i);
  };

  return (
    <div ref={root} onClick={onClick}>
      {children}
      <ViewerDialog items={items} index={index} onIndex={setIndex} label={label} returnFocus={opener.current} originOf={i => tiles.current[i]} />
    </div>
  );
}
