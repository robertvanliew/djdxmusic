import type { ReactNode } from 'react';
import { Helmet } from 'react-helmet-async';
import { humanDate, photoFor, photoKey } from '../data/photos';
import { imageSchema, rightsFor } from '../lib/mediaRights';

/* One photo laid out as an archive record: the picture on the left, its
   info panel on the right (stacked on phones), the same label the
   full-screen viewer shows. A click on the photo opens that viewer
   (GlobalPhotoViewer). Facts come only from src/data/photos.ts; `note` is the
   page's own line on why this photo matters to the reader. Emits the photo's
   ImageObject (credit, licence, place) for Google Images and AI search.

   Use it only with photos whose credit is confirmed. */

export default function PhotoRecord({ src, webp, eyebrow = 'From a recent event', note, pageUrl }: {
  src: string;
  webp?: string;
  eyebrow?: string;
  note?: ReactNode;
  pageUrl: string;
}) {
  const rec = photoFor(src);
  if (!rec) return null;
  const r = rightsFor(rec.credit ?? undefined, rec.date);
  const rows: [string, string][] = [];
  if (rec.event) rows.push(['Event', rec.event]);
  if (rec.place) rows.push(['Place', rec.place]);
  if (rec.date) rows.push(['Date', humanDate(rec.date)!]);
  if (rec.credit !== null) rows.push(['Credit', r.holder]);
  const schema = imageSchema({
    src: rec.full, alt: rec.alt, caption: rec.title, credit: rec.credit ?? undefined,
    date: rec.date, place: rec.place ? { name: rec.place } : undefined,
    w: rec.w, h: rec.h, pageUrl,
  });
  const id = `prec-${photoKey(src).replace(/[^a-z0-9]+/gi, '-').replace(/^-/, '')}`;
  return (
    <figure className="prec" aria-labelledby={id}>
      <Helmet>
        <script type="application/ld+json">{JSON.stringify(schema)}</script>
      </Helmet>
      <div className={`prec-photo${rec.w && rec.h && rec.w > rec.h ? ' is-wide' : ''}`}>
        <picture>
          {webp && <source type="image/webp" srcSet={webp} />}
          <img src={src} alt={rec.alt} width={rec.w} height={rec.h} loading="lazy" decoding="async" />
        </picture>
        <span className="prec-hint" aria-hidden="true">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7" /></svg>
          View full size
        </span>
      </div>
      <figcaption className="prec-panel">
        <span className="prec-eyebrow">{eyebrow}</span>
        <h3 className="prec-title" id={id}>{rec.title}</h3>
        <p className="prec-desc">{rec.alt}.</p>
        <dl className="phv-facts prec-facts">
          {rows.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}
          <div><dt>Copyright</dt><dd>{r.notice}</dd></div>
        </dl>
        {note && <p className="prec-note">{note}</p>}
      </figcaption>
    </figure>
  );
}
