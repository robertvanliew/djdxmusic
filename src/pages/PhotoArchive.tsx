import { useEffect } from 'react';
import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';
import SiteNav from '../components/SiteNav';
import SiteFooter from '../components/SiteFooter';
import { photoGroups, photoPages, thumbOf } from '../data/photoPages';
import { SITE } from '../lib/mediaRights';
import '../photos.css';

/* /photos: every event photo on the site, grouped by event, newest first.
   Each tile opens that photo's own page (/photos/<slug>). */

const URL = `${SITE}/photos`;

export default function PhotoArchive() {
  useEffect(() => { window.scrollTo(0, 0); }, []);
  const groups = photoGroups();
  const pages = photoPages();
  const title = 'Photo Archive: Events by DJ DX | NYC Event DJ';
  const desc = `${pages.length} photos from ${groups.length} events DJ DX has played, from The Met's Engelhard Court to Hamptons estates, each with its event, venue, date and photographer.`;
  const schema = [
    {
      '@context': 'https://schema.org', '@type': 'CollectionPage', '@id': URL, url: URL, name: 'DJ DX photo archive', description: desc,
      about: { '@id': `${SITE}/#djdx` },
      mainEntity: {
        '@type': 'ItemList', numberOfItems: pages.length,
        itemListElement: pages.map((p, i) => ({ '@type': 'ListItem', position: i + 1, url: `${URL}/${p.slug}`, name: p.rec.title })),
      },
    },
    {
      '@context': 'https://schema.org', '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE}/` },
        { '@type': 'ListItem', position: 2, name: 'Photo archive', item: URL },
      ],
    },
  ];

  return (
    <>
      <Helmet>
        <title>{title}</title>
        <meta name="description" content={desc} />
        <link rel="canonical" href={URL} />
        <meta property="og:title" content="DJ DX photo archive" />
        <meta property="og:description" content={desc} />
        <meta property="og:url" content={URL} />
        <meta property="og:type" content="website" />
        <meta property="og:image" content={`${SITE}/venues/met-engelhard-court-dj-booth-stained-glass.jpg`} />
        <meta name="twitter:card" content="summary_large_image" />
        <script type="application/ld+json">{JSON.stringify(schema)}</script>
      </Helmet>
      <SiteNav />

      <main className="phr-main">
        <div className="phr-inner">
          <header className="pa-head">
            <p className="phr-kicker">DJ DX · Photo archive</p>
            <h1 className="pa-title">Every event, on the record</h1>
            <p className="pa-intro">
              Photos from the events DJ DX has played, each with its record: the event, the venue, the date and who took it.
              Photos by other photographers carry their name. Select any photo for its own page.
            </p>
            <dl className="pa-stats">
              <div><dt>Photos</dt><dd>{pages.length}</dd></div>
              <div><dt>Events</dt><dd>{groups.length}</dd></div>
              <div><dt>Rights</dt><dd><Link to="/media-license">Media license</Link></dd></div>
            </dl>
          </header>

          <nav className="pa-index" aria-label="Events in the archive">
            <ul>{groups.map(g => <li key={g.id}><a href={`#${g.photos[0].slug}-set`}>{g.title}</a></li>)}</ul>
          </nav>

          {groups.map(g => (
            <div className="phr-sec pa-set" key={g.id} id={`${g.photos[0].slug}-set`}>
              <div className="phr-sec-head">
                <h2 className="phr-h2" id={`${g.photos[0].slug}-h`}>{g.title}</h2>
                <p className="phr-meta">{g.meta}{g.meta ? ' · ' : ''}{g.photos.length} {g.photos.length === 1 ? 'photo' : 'photos'}</p>
                {g.href && <Link className="pa-event-link" to={g.href}>{g.cta ?? 'See the event'} <span aria-hidden="true">→</span></Link>}
              </div>
              <ul className="pa-grid">
                {g.photos.map(p => (
                  <li key={p.slug}>
                    <Link to={`/photos/${p.slug}`} className="pa-tile">
                      <img src={thumbOf(p.slug)} alt={p.rec.alt} width="480" height={p.rec.w && p.rec.h ? Math.round(480 * p.rec.h / p.rec.w) : 480} loading="lazy" decoding="async" />
                      <span>{p.rec.title}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}

          <div className="pa-cta">
            <h2 className="phr-h2">Planning an event like these?</h2>
            <p className="phr-text">Send the date and venue. You hear back within 24 hours.</p>
            <a className="phr-cta" href="/#booking" data-book="photo_archive">Check your date <span aria-hidden="true">→</span></a>
          </div>
        </div>
      </main>

      <SiteFooter />
    </>
  );
}
