import { useEffect, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { Link, useParams } from 'react-router-dom';
import { CLIENTS, VENUE_ENTITY, VENUE_ORGANIZER, VENUE_ROOM, orgNode, placeNode } from '../lib/entities';
import SiteNav from '../components/SiteNav';
import SiteFooter from '../components/SiteFooter';
import BookingForm from '../components/BookingForm';
import AuthorBio from '../components/AuthorBio';
import StickyMobileCTA from '../components/StickyMobileCTA';
import RichText from '../components/RichText';
import EventMedia, { type Media } from '../components/EventMedia';
import { groupOf, pageForSrc } from '../data/photoPages';
import { venueBySlug, VENUES } from '../data/venues';
import { hasOwnForm } from '../lib/ownForm';
import { imageSchema, videoRights } from '../lib/mediaRights';

// One template for every /venues/<slug> page. Content lives in
// src/data/venues.ts.
export default function Venue() {
  const { slug = '' } = useParams();
  const v = venueBySlug(slug);
  useEffect(() => { window.scrollTo(0, 0); }, [slug]);
  const [confirmed, setConfirmed] = useState<{ event: string; date: string; displayName?: string; quote?: string; confirmedAt: string }[]>([]);
  useEffect(() => {
    if (!slug) return;
    fetch(`/api/attest?slug=${encodeURIComponent(slug)}`).then(r => (r.ok ? r.json() : { attestations: [] })).then(d => setConfirmed(d.attestations || [])).catch(() => {});
  }, [slug]);

  if (!v) {
    return (
      <>
        <Helmet><title>Venue not found | DJ DX</title><meta name="robots" content="noindex" /></Helmet>
        <SiteNav />
        <main className="vn-main"><div className="vn-inner"><h1 className="sec-title">Venue not found</h1>
          <p className="vn-p">See <Link to="/venues">all venues DJ DX has played</Link>.</p></div></main>
        <SiteFooter />
      </>
    );
  }

  const url = `https://djdxmusic.com/venues/${v.slug}`;
  // One venue entity per page (stable @id), tied to Wikidata/Wikipedia and to
  // the building and neighborhood it sits in (src/lib/entities.ts).
  const placeId = `${url}#place`;
  const place = {
    ...placeNode({ name: v.name, ...(VENUE_ENTITY[v.slug] ?? {}) }),
    '@id': placeId,
    ...(v.address ? { address: { '@type': 'PostalAddress', streetAddress: v.address.street, addressLocality: v.address.locality, addressRegion: v.address.region, postalCode: v.address.postalCode, addressCountry: 'US' } } : {}),
  };
  const placeRef = { '@id': placeId, name: v.name };
  const room = VENUE_ROOM[v.slug];
  const organizer = VENUE_ORGANIZER[v.slug] ? CLIENTS[VENUE_ORGANIZER[v.slug]] : undefined;
  const schema: object[] = [
    { '@context': 'https://schema.org', '@type': 'WebPage', name: v.h1, url, description: v.description, about: place, mentions: v.soulShades ? [{ '@id': 'https://djdxmusic.com/#djdx' }, { '@id': 'https://soulshadesmusic.com/#soulshades' }] : { '@id': 'https://djdxmusic.com/#djdx' } },
    {
      '@context': 'https://schema.org', '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://djdxmusic.com/' },
        { '@type': 'ListItem', position: 2, name: 'Venues', item: 'https://djdxmusic.com/venues' },
        { '@type': 'ListItem', position: 3, name: v.name, item: url },
      ],
    },
  ];
  if (v.photos?.length) {
    schema.push(...v.photos.map(ph => imageSchema({
      src: `${ph.src}.jpg`, alt: ph.alt, caption: ph.caption, credit: ph.credit, date: v.event?.startDate,
      place: placeRef, w: ph.w, h: ph.h, pageUrl: url,
    })));
  }
  const allVideos = [...(v.video ? [v.video] : []), ...(v.videos ?? [])];
  for (const vid of allVideos) {
    schema.push({
      '@context': 'https://schema.org', '@type': 'VideoObject', name: vid.name, description: vid.description,
      thumbnailUrl: `https://djdxmusic.com${vid.poster}`, contentUrl: `https://djdxmusic.com${vid.src}`,
      uploadDate: vid.uploadDate, duration: vid.duration, contentLocation: placeRef,
      ...videoRights(undefined, v.event?.startDate ?? vid.uploadDate),
    });
  }
  // Gallery order: the lead clip, the first photo, then clips and photos alternating.
  const firstClause = (s: string) => s.split(/,| with /)[0];
  const where = `${v.name}, ${v.area}`;
  const when = v.event?.startDate;
  const photoTiles: Media[] = (v.photos ?? []).map(ph => ({ kind: 'img', src: `${ph.src}.jpg`, webp: `${ph.src}.webp`, alt: ph.alt, caption: ph.caption, credit: ph.credit, ctx: `venue:${v.slug}`, event: v.event?.name, place: where, date: when, cap: ph.cap || firstClause(ph.alt), w: ph.w, h: ph.h }));
  const firstPage = photoTiles.map(t => pageForSrc(t.src)).find(Boolean);
  const archiveSet = firstPage ? `${groupOf(firstPage).photos[0].slug}-set` : undefined;
  const videoTiles: Media[] = allVideos.map(vid => ({ kind: 'video', src: vid.src, preview: vid.preview, poster: vid.poster, alt: vid.name, caption: vid.description, ctx: `venue:${v.slug}`, event: v.event?.name, place: where, date: when ?? vid.uploadDate.slice(0, 10), cap: vid.cap || firstClause(vid.name) }));
  const own = hasOwnForm(`/venues/${v.slug}`);
  const gallery: Media[] = [];
  if (videoTiles[0]) gallery.push(videoTiles[0]);
  const restV = videoTiles.slice(1), restP = [...photoTiles];
  if (restP[0]) gallery.push(restP.shift()!);
  while (restV.length || restP.length) {
    if (restV.length) gallery.push(restV.shift()!);
    if (restP.length) gallery.push(restP.shift()!);
  }
  // Six bigger tiles there: the full-size photo leads, a clip's small loop would look soft.
  if (own && gallery[1]) gallery.splice(0, 2, gallery[1], gallery[0]);
  if (v.event) {
    schema.push({
      '@context': 'https://schema.org', '@type': 'MusicEvent', '@id': `${url}#event`, url, name: v.event.name, startDate: v.event.startDate,
      eventStatus: 'https://schema.org/EventScheduled', eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
      location: room ? { '@type': 'Place', name: room, containedInPlace: place } : place,
      ...(organizer ? { organizer: orgNode(organizer) } : {}),
      ...(v.photos?.[0] ? { image: `https://djdxmusic.com${v.photos[0].src}.jpg` } : {}),
      performer: v.soulShades
        ? [{ '@id': 'https://djdxmusic.com/#djdx' }, { '@type': 'MusicGroup', '@id': 'https://soulshadesmusic.com/#soulshades', name: 'Soul Shades', url: 'https://soulshadesmusic.com/' }]
        : { '@id': 'https://djdxmusic.com/#djdx' },
    });
  }
  const others = VENUES.filter(o => o.slug !== v.slug);

  // The blocks of the page. A page with its own form (src/lib/ownForm.ts) puts the
  // booking button, the client's words and the form first, and the history after.
  const head = (
    <>
      <nav className="vn-crumbs" aria-label="Breadcrumb"><Link to="/venues">Venues</Link> <span aria-hidden="true">/</span> {v.name}</nav>
      <div className="sec-overline"><span className="sec-label">{v.overline}</span></div>
      <h1 className="sec-title vn-h1">{v.h1}</h1>
    </>
  );
  const intro = (
    <>
      {v.intro.map((p, i) => <p className="vn-p vn-lead" key={i}><RichText text={p} /></p>)}
      {v.image && <img className="vn-img" src={v.image.src} alt={v.image.alt} width="1200" height="800" loading="eager" decoding="async" />}
    </>
  );
  const media = (
    <>
      {gallery.length > 0 && (
        <div className="vn-media">
          <EventMedia items={gallery} label={`${v.name}: photos and video`} first={own ? 6 : undefined} />
          <p className="vn-media-hint">Tap any photo or clip to see it full screen{allVideos.length ? ', with sound' : ''}.{archiveSet && <> Every photo also has its own record, with credit and licence, in the <Link to={`/photos#${archiveSet}`}>photo archive</Link>{allVideos.length ? <>, and every clip its own page in the <Link to="/videos">video archive</Link></> : null}.</>}</p>
        </div>
      )}
    </>
  );
  const review = (
    <>
      {v.review && (
        <blockquote className="wp-quote vn-review">
          <p>&ldquo;{v.review.text}&rdquo;</p>
          <cite>{v.review.by}</cite>
        </blockquote>
      )}
      {confirmed.length > 0 && (
        <div className="vf-confirmed" role="region" aria-label="Confirmed by the client">
          {confirmed.map((a, i) => (
            <div key={i}>
              <strong>✓ Confirmed by the client</strong>: {a.event}, {a.date}{a.displayName ? `, ${a.displayName}` : ''}
              {a.quote && <blockquote>“{a.quote}”</blockquote>}
            </div>
          ))}
          <a href="/verified">What this means</a>
        </div>
      )}
    </>
  );
  const history = (
    <>
      {v.sections.map(s => (
        <div className="vn-sec" key={s.h2}>
          <h2 className="vn-h2">{s.h2}</h2>
          {s.paras?.map((p, i) => <p className="vn-p" key={i}><RichText text={p} /></p>)}
          {s.bullets && <ul className="vn-list">{s.bullets.map(b => <li key={b}><RichText text={b} /></li>)}</ul>}
        </div>
      ))}

      <div className="vn-sec">
        <h2 className="vn-h2">Other venues DJ&nbsp;DX has played</h2>
        <ul className="vn-others">
          {others.map(o => <li key={o.slug}><Link to={`/venues/${o.slug}`}>{o.name}</Link><span>{o.area}</span></li>)}
          <li><Link to="/venues">All venues</Link><span>NYC, Long Island and New Jersey</span></li>
        </ul>
      </div>
    </>
  );
  const booking = (
    <section id="booking" className="booking" style={{ padding: '80px 40px' }}>
      <div className="section-inner">
        <div className="booking-layout">
          <div className="booking-left">
            <div className="sec-overline"><span className="sec-label">Book DJ DX</span></div>
            <h2 className="sec-title">Check Your <span>Date</span></h2>
            <p style={{ color: 'color-mix(in srgb, var(--white) 60%, transparent)', lineHeight: 1.8, marginTop: '16px' }}>{v.cta}</p>
          </div>
          <div className="booking-right"><BookingForm initial={own ? undefined : { eventType: v.bookingEventType }} short={own} /></div>
        </div>
      </div>
    </section>
  );

  return (
    <>
      <Helmet>
        <title>{v.title}</title>
        <meta name="description" content={v.description} />
        <link rel="canonical" href={url} />
        <meta property="og:title" content={v.title} />
        <meta property="og:description" content={v.description} />
        <meta property="og:url" content={url} />
        <meta property="og:type" content="website" />
        <meta property="og:image" content={`https://djdxmusic.com${v.image?.src || (v.photos?.[0] ? `${v.photos[0].src}.jpg` : '/epk-hero.jpg')}`} />
        <meta name="twitter:card" content="summary_large_image" />
        <script type="application/ld+json">{JSON.stringify(schema)}</script>
      </Helmet>
      <SiteNav />

      {own ? (
        <main>
          <div className="vn-main">
            <div className="vn-inner">
              {head}
              <p className="vn-p vn-lead vn-offer">{v.offer}</p>
              <div className="vn-go">
                <a href="#booking" className="btn-gold">Check Your Date</a>
                <span>Reply within 24 hours</span>
              </div>
              {review}
              {media}
            </div>
          </div>
          {booking}
          <div className="vn-main vn-main--after">
            <div className="vn-inner">
              {intro}
              {history}
            </div>
          </div>
        </main>
      ) : (
        <main className="vn-main">
          <div className="vn-inner">
            {head}
            {intro}
            {media}
            {review}
            {history}
          </div>
        </main>
      )}

      <AuthorBio />

      {!own && booking}

      <StickyMobileCTA formName={`venue_${v.slug.replace(/-/g, '_')}_sticky`} label={own ? 'Check Your Date' : 'Check My Date'} hideOver={own ? '#booking' : undefined} />
      <SiteFooter bookHref={own ? '#booking' : undefined} />
    </>
  );
}
