import { pageTitle } from '../lib/pageTitle';
import { useEffect } from 'react';
import { Helmet } from 'react-helmet-async';
import { Link, useParams } from 'react-router-dom';
import SiteNav from '../components/SiteNav';
import SiteFooter from '../components/SiteFooter';
import { humanDate } from '../data/photos';
import { contextFor } from '../data/photoContext';
import { groupOf, largeOf, photoGroups, photoPage, thumbOf, type PhotoPage as Page } from '../data/photoPages';
import { ACQUIRE_URL, LICENSE_PATH, SITE, imageSchema, isCourtesy, rightsFor } from '../lib/mediaRights';
import '../photos.css';

/* /photos/<slug>: one photo and its record, like a museum or archive file
   page. The photo, then the record (event, place, date, credit, copyright,
   licence, size) on one aligned grid, the performers, the event it belongs
   to and the rest of that event's photos. Data: src/data/photoPages.ts. */

const DJDX_ID = `${SITE}/#djdx`;
const JULIE_ID = 'https://julieschatzmusic.com/#julie';
const ARCHIVE = `${SITE}/photos`;

export const photoUrl = (slug: string) => `${ARCHIVE}/${slug}`;

/** ImageObject for an archive photo; unconfirmed photographers get no creator or copyright claim. */
export function archiveImageSchema(p: Page, url: string) {
  const { rec } = p;
  const base = imageSchema({
    src: rec.full, alt: rec.alt, caption: rec.title, credit: rec.credit, date: rec.date,
    place: rec.place ? { name: rec.place } : undefined, w: rec.w, h: rec.h, pageUrl: url,
  }) as Record<string, unknown>;
  const mentions = [
    ...(/DJ DX/.test(rec.alt) ? [{ '@id': DJDX_ID }] : []),
    ...(/Julie Schatz/.test(rec.alt) ? [{ '@id': JULIE_ID }] : []),
  ];
  const venue = rec.ctx?.startsWith('venue:') ? rec.ctx.slice(6) : undefined;
  return {
    ...base,
    '@id': `${url}#image`,
    thumbnailUrl: `${SITE}${thumbOf(p.slug)}`,
    representativeOfPage: true,
    ...(mentions.length ? { mentions } : {}),
    ...(venue && rec.event ? { about: { '@id': `${SITE}/venues/${venue}#event` } } : {}),
  };
}

function Facts({ p }: { p: Page }) {
  const { rec } = p;
  const confirmed = rec.credit !== null;
  const r = rightsFor(rec.credit ?? undefined, rec.date);
  const g = groupOf(p);
  const rows: [string, React.ReactNode][] = [];
  if (rec.event) rows.push(['Event', g.href ? <Link to={g.href}>{rec.event}</Link> : rec.event]);
  if (rec.place) rows.push(['Place', rec.place]);
  if (rec.date) rows.push(['Date', <time dateTime={rec.date}>{humanDate(rec.date)}</time>]);
  rows.push(isCourtesy(rec.credit) ? ['Credit', r.creditText] : ['Photographer', confirmed ? r.holder : 'Not yet confirmed']);
  rows.push(['Copyright', confirmed ? r.notice : 'All rights reserved.']);
  rows.push(['License', <><Link to={LICENSE_PATH}>Rights managed, permission required</Link>. <a href={ACQUIRE_URL.replace(SITE, '')}>Request a license</a></>]);
  if (rec.w && rec.h) rows.push(['Size', `${rec.w} × ${rec.h} px`]);
  return <dl className="phr-facts">{rows.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>;
}

/** Search titles for photos whose own title runs past 60 characters. */
const SHORT: Record<string, string> = {
  'argyle-crystal-waters-live-chelsea': 'Crystal Waters live at The Argyle, Chelsea | DJ DX',
  'glasshouse-dj-booth-setup-12th-avenue-nyc': 'DJ booth for CX Circle at The Glasshouse | DJ DX',
};

export default function PhotoPage() {
  const { slug = '' } = useParams();
  const p = photoPage(slug);
  useEffect(() => { if (!location.hash) window.scrollTo(0, 0); }, [slug]);

  if (!p) {
    return (
      <>
        <Helmet><title>Photo not found | DJ DX</title><meta name="robots" content="noindex" /></Helmet>
        <SiteNav />
        <main className="phr-main"><div className="phr-inner"><h1 className="phr-title">Photo not found</h1>
          <p className="phr-lead">See the <Link to="/photos">photo archive</Link>.</p></div></main>
        <SiteFooter />
      </>
    );
  }

  const { rec } = p;
  const g = groupOf(p);
  const ctx = rec.ctx ? contextFor(rec.ctx) : undefined;
  const url = photoUrl(p.slug);
  const i = g.photos.indexOf(p);
  const prev = g.photos[(i - 1 + g.photos.length) % g.photos.length];
  const next = g.photos[(i + 1) % g.photos.length];
  const others = photoGroups().filter(o => o.id !== g.id);
  const when = humanDate(rec.date);
  const event = rec.title.toLowerCase().includes(g.title.toLowerCase()) ? '' : ` | ${g.title}`;
  const title = pageTitle(`${rec.title}${event} | DJ DX Photo Archive`, `${rec.title}${event} | DJ DX`, `${rec.title}${event}`, `${rec.title} | DJ DX`, SHORT[p.slug] ?? rec.title);
  const desc = `${rec.alt}.${when ? ` ${when}.` : ''} Photo record with event, place, date and credit.`.slice(0, 300);
  const schema = [
    {
      '@context': 'https://schema.org', '@type': 'ItemPage', '@id': url, url, name: `${rec.title}: ${g.title}`, description: rec.alt,
      primaryImageOfPage: { '@id': `${url}#image` }, isPartOf: { '@type': 'CollectionPage', '@id': ARCHIVE, name: 'DJ DX photo archive', url: ARCHIVE },
      breadcrumb: { '@id': `${url}#breadcrumb` },
    },
    archiveImageSchema(p, url),
    {
      '@context': 'https://schema.org', '@type': 'BreadcrumbList', '@id': `${url}#breadcrumb`,
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE}/` },
        { '@type': 'ListItem', position: 2, name: 'Photo archive', item: ARCHIVE },
        { '@type': 'ListItem', position: 3, name: rec.title, item: url },
      ],
    },
  ];

  return (
    <>
      <Helmet>
        <title>{title}</title>
        <meta name="description" content={desc.length > 160 ? `${desc.slice(0, 157).replace(/\s+\S*$/, '')}…` : desc} />
        <link rel="canonical" href={url} />
        <meta property="og:title" content={`${rec.title}: ${g.title}`} />
        <meta property="og:description" content={rec.alt} />
        <meta property="og:url" content={url} />
        <meta property="og:type" content="website" />
        <meta property="og:image" content={`${SITE}${rec.full}`} />
        {rec.w && rec.h && <meta property="og:image:width" content={String(rec.w)} />}
        {rec.w && rec.h && <meta property="og:image:height" content={String(rec.h)} />}
        <meta property="og:image:alt" content={rec.alt} />
        <meta name="twitter:card" content="summary_large_image" />
        <script type="application/ld+json">{JSON.stringify(schema)}</script>
      </Helmet>
      <SiteNav />

      <main className="phr-main">
        <div className="phr-inner">
          <nav className="phr-crumbs" aria-label="Breadcrumb">
            <Link to="/photos">Photo archive</Link>
            <span aria-hidden="true">/</span>
            {g.href ? <Link to={g.href}>{g.title}</Link> : <span>{g.title}</span>}
          </nav>

          <article className="phr-sheet">
            <figure className="phr-figure">
              <div className="phr-frame">
                <img
                  src={largeOf(p.slug)} alt={rec.alt} width={rec.w} height={rec.h}
                  loading="eager" fetchPriority="high" decoding="async"
                  style={{ aspectRatio: rec.w && rec.h ? `${rec.w} / ${rec.h}` : undefined }}
                />
              </div>
              <figcaption className="phr-hint">Select the photo to see it full screen and zoom in.</figcaption>
            </figure>

            <div className="phr-record">
              <p className="phr-kicker">Photo record · {String(i + 1).padStart(2, '0')} of {String(g.photos.length).padStart(2, '0')}</p>
              <h1 className="phr-title">{rec.title}</h1>
              <p className="phr-lead">{rec.alt}.</p>
              <Facts p={p} />

              {ctx && ctx.people.length > 0 && (
                <div className="phr-people">
                  <p className="phr-label">Performers at this event</p>
                  <ul>
                    {ctx.people.map(person => {
                      const inner = <><img src={person.thumb} alt="" width="44" height="44" loading="lazy" /><span><b>{person.name}</b><span>{person.meta}</span></span></>;
                      return <li key={person.name}>{person.external ? <a href={person.href}>{inner}</a> : <Link to={person.href}>{inner}</Link>}</li>;
                    })}
                  </ul>
                </div>
              )}

              <div className="phr-ctas">
                {g.href && <Link className="phr-cta" to={g.href}>{g.cta ?? 'See the event'}<span aria-hidden="true">→</span></Link>}
                <a className="phr-cta phr-cta--line" href="/#booking" data-book="photo_page">Check your date</a>
              </div>

              <nav className="phr-step" aria-label="More photos from this event">
                <Link to={`/photos/${prev.slug}`} rel="prev"><span aria-hidden="true">←</span> Previous</Link>
                <Link to={`/photos/${next.slug}`} rel="next">Next <span aria-hidden="true">→</span></Link>
              </nav>
            </div>
          </article>

          {g.photos.length > 1 && (
            <div className="phr-sec">
              <div className="phr-sec-head">
                <h2 id="phr-set" className="phr-h2">{g.title}</h2>
                <p className="phr-meta">{g.meta}</p>
              </div>
              {g.text && <p className="phr-text">{g.text}</p>}
              <ul className="pa-grid pa-grid--tight">
                {g.photos.map(o => (
                  <li key={o.slug}>
                    <Link to={`/photos/${o.slug}`} className="pa-tile" aria-current={o === p ? 'page' : undefined}>
                      <img src={thumbOf(o.slug)} alt={o.rec.alt} width="480" height={o.rec.w && o.rec.h ? Math.round(480 * o.rec.h / o.rec.w) : 480} loading="lazy" decoding="async" />
                      <span>{o.rec.title}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="phr-sec">
            <h2 id="phr-more" className="phr-h2">More from the archive</h2>
            <ul className="pa-events">
              {others.map(o => (
                <li key={o.id}>
                  <Link to={`/photos/${o.photos[0].slug}`}>
                    <img src={thumbOf(o.photos[0].slug)} alt="" width="88" height="88" loading="lazy" decoding="async" />
                    <span><b>{o.title}</b><span>{o.photos.length} {o.photos.length === 1 ? 'photo' : 'photos'}{o.meta ? ` · ${o.meta}` : ''}</span></span>
                  </Link>
                </li>
              ))}
            </ul>
            <p className="phr-text"><Link to="/photos">See the whole archive</Link></p>
          </div>
        </div>
      </main>

      <SiteFooter />
    </>
  );
}
