import { useEffect, useState } from 'react';
import { heroSrcSet, phoneHero } from '../lib/heroSrcSet';

export interface HeroPhoto {
  src: string;
  alt: string;
  /** Which height of the photo to show on a wide screen, when the middle would cut a head off */
  position?: string;
}

interface Props {
  photos: HeroPhoto[];
  intervalMs?: number;
}

// Reusable full-bleed rotating background — same crossfade mechanic as the
// homepage marquee slideshow, but as a standalone component so any landing
// page's hero can drop in a growing set of real event photos instead of one
// static image. Add more photos to the array passed in; no other changes needed.
// Every photo needs /name-900.webp, /name.webp and /name-phone.webp beside its JPG (heroSrcSet).
export default function HeroPhotoSlideshow({ photos, intervalMs = 6000 }: Props) {
  const [index, setIndex] = useState(0);
  // Later slides get no src until the page has finished loading, so on a phone
  // the first photo (the LCP) has the connection to itself. The prerendered
  // snapshot leaves them empty too, which keeps hydration matched.
  const [rest, setRest] = useState(false);

  useEffect(() => {
    if (photos.length <= 1 || (window as Window & { __PRERENDER?: boolean }).__PRERENDER) return;
    const go = () => setRest(true);
    if (document.readyState === 'complete') go();
    else window.addEventListener('load', go, { once: true });
    return () => window.removeEventListener('load', go);
  }, [photos.length]);

  useEffect(() => {
    if (photos.length <= 1 || !rest) return;
    const id = setInterval(() => setIndex(i => (i + 1) % photos.length), intervalMs);
    return () => clearInterval(id);
  }, [photos.length, intervalMs, rest]);

  return (
    <>
      {photos.map((photo, i) => (
        <picture key={photo.src} style={{ display: 'contents' }}>
          {(i === 0 || rest) && <source media="(max-width: 700px) and (orientation: portrait)" type="image/webp" srcSet={phoneHero(photo.src)} />}
          <img
            src={i === 0 || rest ? photo.src : undefined}
            srcSet={i === 0 || rest ? heroSrcSet(photo.src) : undefined}
            sizes="100vw"
            alt={i === index ? photo.alt : ''}
            width="1920"
            height="720"
            loading={i === 0 ? 'eager' : 'lazy'}
            fetchPriority={i === 0 ? 'high' : 'auto'}
            decoding="async"
            style={{
              position: 'absolute',
              inset: 0,
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              objectPosition: photo.position ?? 'center',
              filter: 'contrast(1.05) saturate(1.1)',
              opacity: i === index ? 1 : 0,
              transition: 'opacity 1.2s ease-in-out',
            }}
          />
        </picture>
      ))}
    </>
  );
}
